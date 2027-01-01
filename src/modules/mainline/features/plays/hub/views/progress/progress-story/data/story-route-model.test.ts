import { describe, expect, it } from "vitest";

import type {
  StoryChapterKind,
  StoryMilestone,
  StoryScope,
  StorySection,
} from "../types";
import {
  buildStoryRoute,
  getStoryRouteMilestones,
  getStoryRouteRoll,
  getStoryStepsForGame,
  isStoryRouteEntryDone,
} from "./story-route-model";

const milestone = (
  id: number,
  overrides: Partial<StoryMilestone> = {},
): StoryMilestone =>
  ({
    id,
    isCompleted: false,
    name: `Milestone ${id}`,
    opensAfter: null,
    place: null,
    prerequisites: [],
    sequence: id,
    ...overrides,
  }) as StoryMilestone;

const optional = (id: number, overrides: Partial<StoryMilestone> = {}) =>
  milestone(id, { sequence: null, ...overrides });

const opensAfter = (id: number) => ({
  opensAfter: { id, name: `Milestone ${id}` },
});

const section = (
  id: number,
  slug: string,
  milestones: StoryMilestone[],
  {
    chapterKind = slug === "side-content" ? "side-content" : "main-story",
    playsInAnyOrder = false,
  }: { chapterKind?: StoryChapterKind; playsInAnyOrder?: boolean } = {},
): StorySection => ({
  chapterKind,
  completedCount: milestones.filter(
    (item) => item.isCompleted && item.sequence !== null,
  ).length,
  id,
  milestones,
  name: slug,
  playsInAnyOrder,
  slug,
  totalCount: milestones.filter((item) => item.sequence !== null).length,
});

const scope = (sections: StorySection[]) =>
  ({ sections, steps: [] }) as unknown as StoryScope;

/*
 * Each block as what it draws: a sign's name, a stop's id, `?` for
 * optional, `@` and its id for a place on the way.
 */
const read = (blocks: ReturnType<typeof buildStoryRoute>) =>
  blocks.map((block) =>
    (block.kind === "route" ? [block.entries] : block.routes).map((entries) =>
      entries.map((entry) =>
        entry.kind === "sign"
          ? `${entry.name}${entry.optional ? "?" : ""}`
          : entry.kind === "place"
            ? `@${entry.place.id}`
            : `${entry.milestone.id}${entry.optional ? "?" : ""}`,
      ),
    ),
  );

describe("buildStoryRoute", () => {
  it("runs one route through every chapter, the Post Game included", () => {
    expect(
      read(
        buildStoryRoute(
          scope([
            section(1, "main-story", [milestone(11), milestone(12)]),
            section(2, "pokemon-league", [milestone(21)]),
            section(3, "post-game", [milestone(31)], {
              chapterKind: "post-game",
            }),
          ]),
        ),
      ),
    ).toEqual([
      [["main-story", "11", "12", "pokemon-league", "21", "post-game", "31"]],
    ]);
  });

  it("places side content right after the beat that opens it", () => {
    expect(
      read(
        buildStoryRoute(
          scope([
            section(1, "main-story", [milestone(11), milestone(12)]),
            section(4, "side-content", [optional(41, opensAfter(11))]),
          ]),
        ),
      ),
    ).toEqual([[["main-story", "11", "41?", "12"]]]);
  });

  it("closes the route with side content open from the start", () => {
    expect(
      read(
        buildStoryRoute(
          scope([
            section(1, "main-story", [milestone(11)]),
            section(4, "side-content", [optional(41), optional(42)]),
          ]),
        ),
      ),
    ).toEqual([[["main-story", "11", "side-content?", "41?", "42?"]]]);
  });

  it("marks an optional milestone inside a chapter as a detour", () => {
    expect(
      read(
        buildStoryRoute(
          scope([
            section(1, "main-story", [
              milestone(11),
              optional(12),
              milestone(13),
            ]),
          ]),
        ),
      ),
    ).toEqual([[["main-story", "11", "12?", "13"]]]);
  });

  it("gives chapters played in any order a short route each, then carries on", () => {
    expect(
      read(
        buildStoryRoute(
          scope([
            section(1, "main-story", [milestone(11)]),
            section(2, "victory-road", [milestone(21)], {
              playsInAnyOrder: true,
            }),
            section(3, "starfall-street", [milestone(31)], {
              playsInAnyOrder: true,
            }),
            section(4, "the-way-home", [milestone(41)]),
            section(5, "side-content", [optional(51, opensAfter(31))]),
          ]),
        ),
      ),
    ).toEqual([
      [["main-story", "11"]],
      [
        ["victory-road", "21"],
        ["starfall-street", "31", "51?"],
      ],
      [["the-way-home", "41"]],
    ]);
  });

  it("knows a sign is reached once everything required before it is recorded", () => {
    const blocks = buildStoryRoute(
      scope([
        section(1, "main-story", [
          milestone(11, { isCompleted: true }),
          optional(12),
        ]),
        section(2, "pokemon-league", [milestone(21)]),
        section(3, "post-game", [milestone(31)], { chapterKind: "post-game" }),
      ]),
    );
    const signs = blocks.flatMap((block) =>
      block.kind === "route"
        ? block.entries.filter((entry) => entry.kind === "sign")
        : [],
    );

    expect(signs.map((sign) => sign.kind === "sign" && sign.reached)).toEqual([
      true,
      true,
      false,
    ]);
  });
});

describe("buildStoryRoute signs", () => {
  it("reaches a chapter once the required milestones before it are, optional ones aside", () => {
    const [block] = buildStoryRoute(
      scope([
        section(1, "main-story", [
          milestone(11, { isCompleted: true }),
          optional(12),
        ]),
        section(2, "pokemon-league", [milestone(21)]),
      ]),
    );
    const signs =
      block?.kind === "route"
        ? block.entries.filter((entry) => entry.kind === "sign")
        : [];

    expect(signs.map((sign) => sign.kind === "sign" && sign.reached)).toEqual([
      true,
      true,
    ]);
  });
});

describe("buildStoryRoute from a roadmap", () => {
  const place = (id: number, passed = false) => ({
    battleId: null,
    id: 100 + id,
    milestoneId: null,
    note: id === 2 ? "Pick up the Parcel." : null,
    passed,
    place: { id, name: `Place ${id}` },
  });
  const at = (milestoneId: number) => ({
    battleId: null,
    id: 200 + milestoneId,
    milestoneId,
    note: null,
    passed: false,
    place: null,
  });
  /* A battle fought on the way, on its own step at a place. */
  const battle = (placeId: number, battleId: number) => ({
    battleId,
    id: 300 + battleId,
    milestoneId: null,
    note: null,
    passed: false,
    place: { id: placeId, name: `Place ${placeId}` },
  });
  const roadmap = (
    sections: StorySection[],
    steps: StoryScope["steps"],
  ): StoryScope => ({ sections, steps }) as StoryScope;

  it("follows the walkthrough, a place coming back as often as the story does", () => {
    expect(
      read(
        buildStoryRoute(
          roadmap(
            [section(1, "main-story", [milestone(11), milestone(12)])],
            [place(1), at(11), place(2), place(3), place(1), at(12), place(3)],
          ),
        ),
      ),
    ).toEqual([[["main-story", "@1", "11", "@2", "@3", "@1", "12"]]]);
  });

  it("puts a chapter's sign before the places on the way to its first milestone", () => {
    expect(
      read(
        buildStoryRoute(
          roadmap(
            [
              section(1, "main-story", [milestone(11)]),
              section(2, "pokemon-league", [milestone(21)]),
            ],
            [at(11), place(4), place(7), at(21)],
          ),
        ),
      ),
    ).toEqual([[["main-story", "11", "pokemon-league", "@4", "@7", "21"]]]);
  });

  it("leads each place to the next required milestone, walked once that one is recorded", () => {
    const [block] = buildStoryRoute(
      roadmap(
        [
          section(1, "main-story", [
            milestone(11, { isCompleted: true }),
            milestone(12),
          ]),
          section(4, "side-content", [optional(41)]),
        ],
        /* Place 1 leads to the recorded 11; 2 and 3 to 12, still ahead. */
        [place(1), at(11), place(2), at(41), place(3), at(12)],
      ),
    );
    const places =
      block.kind === "route"
        ? block.entries.flatMap((entry) =>
            entry.kind === "place"
              ? [[entry.place.id, entry.toward.id, entry.reached, entry.note]]
              : [],
          )
        : [];

    expect(places).toEqual([
      [1, 11, true, null],
      [2, 12, false, "Pick up the Parcel."],
      [3, 12, false, null],
    ]);
  });

  it("walks a place you ticked, whatever the milestone it leads to", () => {
    const places = buildStoryRoute(
      roadmap(
        [section(1, "main-story", [milestone(11)])],
        [place(1, true), place(2), at(11)],
      ),
    ).flatMap((block) =>
      block.kind === "route"
        ? block.entries.filter((entry) => entry.kind === "place")
        : [],
    );

    expect(
      places.map((entry) => [entry.stepId, entry.ticked, entry.reached]),
    ).toEqual([
      [101, true, true],
      [102, false, false],
    ]);
  });

  it("gives a battle's own stop no step to tick", () => {
    const places = buildStoryRoute(
      roadmap(
        [section(1, "main-story", [milestone(11)])],
        [place(1), battle(1, 7), battle(2, 8), at(11)],
      ),
    ).flatMap((block) =>
      block.kind === "route"
        ? block.entries.filter((entry) => entry.kind === "place")
        : [],
    );

    expect(places.map((entry) => entry.stepId)).toEqual([101, null]);
  });

  it("marks only the first pass of a place on the way to a milestone", () => {
    const [block] = buildStoryRoute(
      roadmap(
        [section(1, "main-story", [milestone(11), milestone(12)])],
        /* Place 1 twice before 11 (its battle there shows once), then again toward 12. */
        [place(1), place(2), place(1), at(11), place(1), at(12)],
      ),
    );

    expect(
      block.kind === "route"
        ? block.entries.flatMap((entry) =>
            entry.kind === "place"
              ? [[entry.place.id, entry.toward.id, entry.firstPass]]
              : [],
          )
        : [],
    ).toEqual([
      [1, 11, true],
      [2, 11, true],
      [1, 11, false],
      [1, 12, true],
    ]);
  });

  it("marks only the first visit of a place on the whole route", () => {
    const [block] = buildStoryRoute(
      roadmap(
        [section(1, "main-story", [milestone(11), milestone(12)])],
        [place(1), place(2), place(1), at(11), place(1), at(12)],
      ),
    );

    expect(
      block.kind === "route"
        ? block.entries.flatMap((entry) =>
            entry.kind === "place" ? [[entry.place.id, entry.firstVisit]] : [],
          )
        : [],
    ).toEqual([
      [1, true],
      [2, true],
      [1, false],
      [1, false],
    ]);
  });

  it("keeps side content where the walkthrough meets it", () => {
    expect(
      read(
        buildStoryRoute(
          roadmap(
            [
              section(1, "main-story", [milestone(11), milestone(12)]),
              section(4, "side-content", [optional(41)]),
            ],
            [at(11), place(5), at(41), at(12)],
          ),
        ),
      ),
    ).toEqual([[["main-story", "11", "@5", "41?", "12"]]]);
  });

  it("puts a battle on the way on the visit of its place it follows, and on no other", () => {
    const [block] = buildStoryRoute(
      roadmap(
        [section(1, "main-story", [milestone(11), milestone(12)])],
        /* Place 1 twice before 11, its battle on the second visit only. */
        [
          place(1),
          place(2),
          place(1),
          battle(1, 7),
          battle(1, 8),
          at(11),
          place(1),
          at(12),
        ],
      ),
    );

    expect(
      block.kind === "route"
        ? block.entries.flatMap((entry) =>
            entry.kind === "place" ? [[entry.place.id, entry.battleIds]] : [],
          )
        : [],
    ).toEqual([
      [1, []],
      [2, []],
      [1, [7, 8]],
      [1, []],
    ]);
  });

  it("makes a battle away from the place before it a stop at its own place", () => {
    const [block] = buildStoryRoute(
      roadmap(
        [section(1, "main-story", [milestone(11)])],
        /* Petrel at the Radio Tower, between Goldenrod City and the Underground. */
        [place(1), battle(3, 7), place(2), battle(2, 8), at(11)],
      ),
    );

    expect(
      block.kind === "route"
        ? block.entries.flatMap((entry) =>
            entry.kind === "place"
              ? [[entry.place.id, entry.battleIds, entry.note]]
              : [],
          )
        : [],
    ).toEqual([
      [1, [], null],
      [3, [7], null],
      [2, [8], "Pick up the Parcel."],
    ]);
  });

  it("leads a place past the last required milestone to the next milestone of any kind", () => {
    const [block] = buildStoryRoute(
      roadmap(
        [
          section(1, "main-story", [milestone(11)]),
          section(2, "post-game", [optional(21)]),
        ],
        /* Tapu Koko at the Ruins of Conflict, after the League. */
        [at(11), place(4), battle(4, 9), at(21)],
      ),
    );

    expect(
      block.kind === "route"
        ? block.entries.flatMap((entry) =>
            entry.kind === "place"
              ? [[entry.place.id, entry.toward.id, entry.battleIds]]
              : [],
          )
        : [],
    ).toEqual([[4, 21, [9]]]);
  });

  it("still shows a milestone the roadmap leaves out", () => {
    expect(
      read(
        buildStoryRoute(
          roadmap(
            [
              section(1, "main-story", [milestone(11), milestone(12)]),
              section(4, "side-content", [optional(41)]),
            ],
            [at(11)],
          ),
        ),
      ),
    ).toEqual([
      [["main-story", "11", "main-story", "12", "side-content?", "41?"]],
    ]);
  });
});

describe("getStoryStepsForGame", () => {
  const step = (id: number, gameId: number | null, note: string | null) => ({
    game_id: gameId,
    id,
    note,
    sort_order: id,
    version_group_id: 5,
  });
  const steps = [step(1, null, null), step(2, 7, null), step(3, 8, null)];

  it("keeps the shared steps and the Play's own game's steps", () => {
    expect(getStoryStepsForGame(steps, 7).map((step) => step.id)).toEqual([
      1, 2,
    ]);
  });

  it("keeps only the shared steps when the Play has no game", () => {
    expect(getStoryStepsForGame(steps, null).map((step) => step.id)).toEqual([
      1,
    ]);
  });

  it("gives a shared step its note in the Play's own game", () => {
    const shared = [
      step(1, null, "Maxie in Ruby or Archie in Sapphire takes his submarine."),
      step(2, null, "A port town."),
    ];
    const gameNotes = [
      {
        game_id: 7,
        note: "Maxie takes his submarine.",
        sort_order: 1,
        version_group_id: 5,
      },
      {
        game_id: 8,
        note: "Archie takes his submarine.",
        sort_order: 1,
        version_group_id: 5,
      },
    ];

    expect(
      getStoryStepsForGame(shared, 8, gameNotes).map((each) => each.note),
    ).toEqual(["Archie takes his submarine.", "A port town."]);
  });
});

describe("getStoryRouteMilestones", () => {
  it("gives every milestone once, an optional one after the beat that opens it", () => {
    const milestones = getStoryRouteMilestones(
      scope([
        section(1, "main-story", [milestone(1), milestone(2)]),
        section(2, "side-content", [optional(9, opensAfter(1)), optional(8)]),
      ]),
    );

    expect(milestones.map(({ id }) => id)).toEqual([1, 9, 2, 8]);
  });

  it("keeps the chapters played in any order one after another", () => {
    const milestones = getStoryRouteMilestones(
      scope([
        section(1, "one", [milestone(1), milestone(2)], {
          playsInAnyOrder: true,
        }),
        section(2, "two", [milestone(3)], { playsInAnyOrder: true }),
      ]),
    );

    expect(milestones.map(({ id }) => id)).toEqual([1, 2, 3]);
  });
});

describe("getStoryRouteRoll", () => {
  const entriesOf = (milestones: StoryMilestone[]) => {
    const [block] = buildStoryRoute(
      scope([section(1, "main-story", milestones)]),
    );

    return block?.kind === "route"
      ? block.entries.filter((entry) => entry.kind !== "sign")
      : [];
  };
  const doneKeys = (entries: ReturnType<typeof entriesOf>) =>
    new Set(entries.filter(isStoryRouteEntryDone).map(({ key }) => key));
  const recorded = { isCompleted: true };

  it("rolls up the rows behind you, as far as the first one still to do", () => {
    const entries = entriesOf([
      milestone(1, recorded),
      milestone(2, recorded),
      milestone(3),
      milestone(4),
    ]);

    expect(getStoryRouteRoll(entries, doneKeys(entries))).toEqual({
      rows: 2,
      stops: 2,
    });
  });

  it("stops at one you skipped, so what is left to do never hides", () => {
    const entries = entriesOf([
      milestone(1, recorded),
      optional(9, opensAfter(1)),
      milestone(2, recorded),
      milestone(3),
    ]);

    expect(getStoryRouteRoll(entries, doneKeys(entries))).toEqual({
      rows: 1,
      stops: 1,
    });
  });

  it("leaves what you record on this visit where it is", () => {
    const before = entriesOf([milestone(1, recorded), milestone(2)]);
    const after = entriesOf([milestone(1, recorded), milestone(2, recorded)]);

    expect(
      getStoryRouteRoll(
        [...after, ...entriesOf([milestone(3)])],
        doneKeys(before),
      ),
    ).toEqual({
      rows: 1,
      stops: 1,
    });
  });

  it("rolls nothing up with nothing recorded, or with nothing left", () => {
    const fresh = entriesOf([milestone(1), milestone(2)]);
    const finished = entriesOf([
      milestone(1, recorded),
      milestone(2, recorded),
    ]);

    expect(getStoryRouteRoll(fresh, doneKeys(fresh))).toBeNull();
    expect(getStoryRouteRoll(finished, doneKeys(finished))).toBeNull();
  });
});
