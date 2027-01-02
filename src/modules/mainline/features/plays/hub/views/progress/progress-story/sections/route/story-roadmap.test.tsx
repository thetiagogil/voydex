import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { createStampOrder } from "@/modules/mainline/features/plays/shared/data/play-stamps";

import { buildStoryProgressModel } from "../../data/story-progress-model";
import type { StoryMilestoneSource, StoryRoadmapStepSource } from "../../types";
import { StoryRoadmap } from "./story-roadmap";

const milestone = (
  overrides: Partial<StoryMilestoneSource>,
): StoryMilestoneSource => ({
  badge_refs: [],
  category_id: 1,
  category_name: "Main Story",
  category_slug: "main-story",
  completed_at: "2026-10-19T12:00:00Z",
  completion_event_id: null,
  completion_event_team_snapshot_count: 0,
  decision_options: [],
  description: null,
  is_completed: true,
  is_required_for_completion: true,
  location_id: null,
  location_name: null,
  milestone_id: 1,
  milestone_name: "Boulder Badge",
  milestone_type_name: "Gym",
  milestone_type_slug: "gym",
  pokemon_refs: [],
  prerequisites: [],
  progress_notes: null,
  selected_decision_option_id: null,
  selected_decision_option_label: null,
  snapshot_policy_slug: "none",
  sort_order: 1,
  version_group_id: 6,
  ...overrides,
});

const buildScope = (
  milestones: StoryMilestoneSource[],
  {
    chapters = [[1, "Main Story"]],
    passedStepIds = [],
    steps = [],
  }: {
    /* Each chapter's id and name, in order. */
    chapters?: [number, string][];
    passedStepIds?: number[];
    steps?: StoryRoadmapStepSource[];
  } = {},
) =>
  buildStoryProgressModel({
    badgeTypes: [],
    categories: chapters.map(([id, name], index) => {
      const own = milestones.filter(({ category_id }) => category_id === id);

      return {
        category_id: id,
        category_name: name,
        category_slug: `chapter-${id}`,
        category_sort_order: index + 1,
        completed_required_milestone_count: own.filter(
          ({ is_completed }) => is_completed,
        ).length,
        content_scope_sort_order: 1,
        chapter_kind: "main-story",
        is_open_world: false,
        plays_in_any_order: false,
        milestone_count: own.length,
        required_milestone_count: own.length,
        version_group_id: 6,
        version_group_name: "FireRed / LeafGreen",
      };
    }),
    placePokemon: [],
    placeSlugs: [],
    passedStepIds,
    steps,
    decisionForms: [],
    formTypeSlugs: {},
    milestones,
    snapshotEvents: [],
    subjects: [],
  }).scopes[0]!;

const thunderAhead = milestone({
  completed_at: null,
  is_completed: false,
  milestone_id: 3,
  milestone_name: "Thunder Badge",
  sort_order: 3,
});
const scope = buildScope([
  milestone({}),
  milestone({
    milestone_id: 2,
    milestone_name: "Cascade Badge",
    sort_order: 2,
  }),
  thunderAhead,
]);
/* Three behind you and one ahead: enough to roll up. */
const further = buildScope([
  milestone({}),
  milestone({
    milestone_id: 2,
    milestone_name: "Cascade Badge",
    sort_order: 2,
  }),
  milestone({
    milestone_id: 4,
    milestone_name: "S.S. Anne",
    sort_order: 3,
  }),
  { ...thunderAhead, sort_order: 4 },
]);

const render = (
  waiting: number[],
  selected: number | null = null,
  {
    beside = {},
    showPlaces,
    stamped = [1, 2],
    storyScope = scope,
  }: {
    /* What the list gets beside the map (#702). */
    beside?: Pick<Parameters<typeof StoryRoadmap>[0], "linked" | "nextAction">;
    /* Off on a phone, until its options show every place. */
    showPlaces?: boolean;
    stamped?: number[];
    storyScope?: typeof scope;
  } = {},
) =>
  renderToStaticMarkup(
    <StoryRoadmap
      {...beside}
      fadingMilestoneIds={new Set()}
      getPlaceBattleCount={() => 0}
      onMilestoneSelect={() => {}}
      onMotionEnd={() => {}}
      onPlaceSelect={() => {}}
      onPlaceTick={() => {}}
      opensSheet
      scope={storyScope}
      showPlaces={showPlaces}
      selectedKey={selected === null ? null : `stop-${selected}`}
      stampOrder={createStampOrder(stamped)}
      waitingMilestoneIds={new Set(waiting)}
    />,
  );

/* The list's rows: what comes before the first is its head and the rolled-up stop. */
const rowsOf = (markup: string) => markup.split("<li ").slice(1);

/* The markup of one stop, by the milestone's name. */
const stop = (markup: string, name: string) =>
  rowsOf(markup).find((part) => part.includes(name)) ?? "";

describe("StoryRoadmap cascade", () => {
  it("shows a stop still waiting its turn as it was", () => {
    const cascade = stop(render([2]), "Cascade Badge");

    expect(cascade).toContain("Not recorded");
    /* A stop still ahead sinks back. */
    expect(cascade).toContain("bg-surface-2");
    expect(cascade).not.toContain("animate-stamp-slap");
  });

  it("stamps a stop's medallion down once its turn comes", () => {
    /* A recorded stop open, so what is rolled up shows. */
    const markup = render([], 2);

    expect(stop(markup, "Boulder Badge")).toContain("animate-stamp-slap");
    expect(stop(markup, "Cascade Badge")).toContain("animate-stamp-slap");
  });

  it("leaves stops outside the cascade still", () => {
    expect(stop(render([]), "Thunder Badge")).not.toContain("animate-");
  });
});

describe("StoryRoadmap", () => {
  it("opens the route with its first chapter's sign and count", () => {
    const markup = render([]);

    expect(markup).toContain("Main Story");
    expect(markup).toContain("2 of 3");
  });

  it("is one card, its chapter a sign the line runs on from", () => {
    const markup = render([]);
    const sign = markup.split(/data-route-roll|<ol/)[0];

    expect(markup.match(/data-slot="card"/g)).toHaveLength(1);
    /* The first chapter: nothing above it, and the line goes down to its route. */
    expect(sign.match(/<line /g)).toHaveLength(1);
    expect(sign).toContain("top-1/2 h-1/2");
  });

  it("says where each stop stands in one quiet line", () => {
    /* A recorded stop open, so what is rolled up shows. */
    const markup = render([], 2);

    expect(stop(markup, "Boulder Badge")).toContain("Recorded");
    expect(stop(markup, "Thunder Badge")).toContain("Next objective");
    /* The next one and those recorded stay at full strength. */
    expect(stop(markup, "Thunder Badge")).not.toContain("bg-surface-2");
    expect(stop(markup, "Boulder Badge")).not.toContain("bg-surface-2");
  });

  it("opens a stop's milestone as a dialog and rings the one open", () => {
    const markup = render([], 3);

    expect(stop(markup, "Thunder Badge")).toContain('aria-haspopup="dialog"');
    expect(stop(markup, "Thunder Badge")).toContain("ring-select-ink");
    expect(stop(markup, "Boulder Badge")).not.toContain("ring-select-ink");
  });
});

describe("StoryRoadmap with stops behind you", () => {
  it("rolls up what was recorded when you came, so the list opens on what is next", () => {
    const markup = render([], null, { stamped: [], storyScope: further });
    const rows = rowsOf(markup);

    /* One stop at the head of the line: how many, and from where to where. */
    expect(markup).toContain("data-route-roll");
    expect(markup).toContain("3 recorded");
    expect(markup).toContain("Boulder Badge to ");
    expect(markup).toMatch(
      /aria-expanded="false"[^>]*data-route-roll|data-route-roll[^>]*aria-expanded="false"/,
    );
    /* Only the next one is there to press. */
    expect(rows).toHaveLength(1);
    expect(rows[0]).toContain("Next objective");
    expect(markup).toContain("3 of 4");
  });

  it("steps back what comes after your next objective, until it is opened", () => {
    const ahead = buildScope([
      milestone({}),
      { ...thunderAhead, sort_order: 2 },
      milestone({
        completed_at: null,
        is_completed: false,
        milestone_id: 5,
        milestone_name: "Rainbow Badge",
        sort_order: 3,
      }),
    ]);
    const markup = render([], null, { stamped: [], storyScope: ahead });

    /* The next one stands at full strength; the one after it greys. */
    expect(stop(markup, "Thunder Badge")).not.toContain("grayscale");
    expect(stop(markup, "Rainbow Badge")).toContain("grayscale");
    /* Open, it comes forward. */
    expect(
      stop(render([], 5, { stamped: [], storyScope: ahead }), "Rainbow Badge"),
    ).not.toContain("grayscale");
  });

  it("leaves a chapter with nothing recorded as it is", () => {
    const fresh = buildScope([{ ...thunderAhead, sort_order: 1 }]);
    const markup = render([], null, { stamped: [], storyScope: fresh });

    expect(markup).toContain("Thunder Badge");
    expect(markup).not.toContain("data-route-roll");
    expect(markup).not.toContain("inert");
  });

  it("unrolls them for a stop opened from elsewhere", () => {
    const markup = render([], 2, { stamped: [], storyScope: further });

    expect(markup).toMatch(
      /aria-expanded="true"[^>]*data-route-roll|data-route-roll[^>]*aria-expanded="true"/,
    );
    expect(markup).not.toContain("inert");
    /* Open, it says what pressing it does, never how many. */
    const button = markup.split("data-route-roll")[1].split("</button>")[0];
    const [held, said] = button.split(/(?=<span[^>]*>Hide recorded)/);

    expect(said).toMatch(/^<span aria-hidden="false"/);
    /* What it held has faded out, and the line stops at no mark on it. */
    expect(held).toMatch(/<span aria-hidden="true" class="[^"]*opacity-0/);
    expect(button).not.toContain("data-route-mark");
  });
});

describe("StoryRoadmap chapters", () => {
  const twoChapters = buildScope(
    [
      { ...thunderAhead, sort_order: 1 },
      milestone({
        category_id: 2,
        completed_at: null,
        is_completed: false,
        milestone_id: 9,
        milestone_name: "Champion",
        sort_order: 2,
      }),
    ],
    {
      chapters: [
        [1, "Main Story"],
        [2, "Pokémon League"],
      ],
    },
  );
  /* Each chapter's sign, open or folded, in order. */
  const signs = (markup: string) =>
    [...markup.matchAll(/aria-expanded="(true|false)"/g)].map(
      ([, open]) => open === "true",
    );

  it("starts with only the chapter you are in open", () => {
    expect(
      signs(render([], null, { stamped: [], storyScope: twoChapters })),
    ).toEqual([true, false]);
  });

  it("opens the chapter of a step opened from elsewhere", () => {
    expect(
      signs(render([], 9, { stamped: [], storyScope: twoChapters })),
    ).toEqual([true, true]);
  });
});

describe("StoryRoadmap beside the map", () => {
  it("puts what records your next objective on its row, beside the stop", () => {
    /* A recorded stop open, so what is rolled up shows. */
    const markup = render([], 2, {
      beside: {
        nextAction: ({ name }) => <button type="button">Record {name}</button>,
      },
    });
    const next = stop(markup, "Thunder Badge");

    expect(markup.match(/Record Thunder Badge/g)).toHaveLength(1);
    /* After the stop's own button, never inside it. */
    expect(next.indexOf("</button>")).toBeLessThan(
      next.indexOf("Record Thunder Badge"),
    );
    expect(stop(markup, "Boulder Badge")).not.toContain("Record Boulder");
  });

  it("lights the rows the map points at", () => {
    const cascadePlaceId = 12;
    /* A recorded stop open, so what is rolled up shows. */
    const markup = render([], 1, {
      storyScope: buildScope([
        milestone({}),
        milestone({
          location_id: cascadePlaceId,
          location_name: "Cerulean City",
          milestone_id: 2,
          milestone_name: "Cascade Badge",
          sort_order: 2,
        }),
        thunderAhead,
      ]),
      beside: {
        linked: {
          isLanded: () => false,
          isLit: (placeId) => placeId === cascadePlaceId,
          onPoint: () => {},
        },
      },
    });

    expect(stop(markup, "Cascade Badge")).toContain('data-lit=""');
    expect(stop(markup, "Boulder Badge")).not.toContain("data-lit");
    expect(markup).not.toContain("data-landed");
  });

  it("marks the row you come back to with the landing ring, not the hover fill", () => {
    /* A recorded stop open, so what is rolled up shows. */
    const markup = render([], 1, {
      beside: {
        linked: {
          isLanded: (key) => key === "stop-2",
          isLit: () => false,
          onPoint: () => {},
        },
      },
    });

    expect(stop(markup, "Cascade Badge")).toContain('data-landed=""');
    expect(stop(markup, "Cascade Badge")).toContain("landed-ring-own");
    expect(stop(markup, "Boulder Badge")).not.toContain("data-landed");
    expect(markup).not.toContain("data-lit=");
  });

  it("lights no row away from the map", () => {
    expect(render([])).not.toContain("data-lit=");
  });
});

describe("StoryRoadmap place ticks", () => {
  const step = (
    sortOrder: number,
    place: string | null,
    milestoneId: number | null = null,
  ): StoryRoadmapStepSource => ({
    battle_id: null,
    id: 6000 + sortOrder,
    location_id: place ? sortOrder : null,
    location_name: place,
    milestone_id: milestoneId,
    note: null,
    sort_order: sortOrder,
    version_group_id: 6,
  });
  /* The first badge recorded, the second next, the third after it. */
  const walking = buildScope(
    [
      milestone({}),
      {
        ...thunderAhead,
        milestone_id: 2,
        milestone_name: "Cascade Badge",
        sort_order: 2,
      },
      thunderAhead,
    ],
    {
      passedStepIds: [6003],
      steps: [
        step(1, "Viridian Forest"),
        step(2, null, 1),
        step(3, "Route 3"),
        step(4, "Mt. Moon"),
        step(5, null, 2),
        step(6, "Route 5"),
        step(7, null, 3),
      ],
    },
  );
  const row = (markup: string, name: string) =>
    rowsOf(markup).find((part) => part.includes(`>${name}<`)) ?? "";

  it("gives a place still to walk a tick to press", () => {
    const moon = row(render([], null, { storyScope: walking }), "Mt. Moon");

    expect(moon).toContain('aria-label="Mt. Moon passed"');
    expect(moon).toContain('aria-pressed="false"');
    expect(moon).not.toContain(", passed");
  });

  it("shows a place you ticked as passed, with its tick to take off", () => {
    /* Behind you when you came, so it is rolled up: the recorded stop open shows it. */
    const road = row(render([], 1, { storyScope: walking }), "Route 3");

    expect(road).toContain('aria-pressed="true"');
    /* The tick says it, so the name doesn't say it again. */
    expect(road).not.toContain(", passed");
  });

  it("holds a place passed once the milestone it leads to is recorded", () => {
    /* The recorded stop open, so what is rolled up shows. */
    const forest = row(
      render([], 1, { storyScope: walking }),
      "Viridian Forest",
    );

    expect(forest).toContain(", passed");
    expect(forest).not.toContain("aria-pressed");
  });

  it("keeps the places on the way to your next objective on a phone", () => {
    const markup = render([], null, { showPlaces: false, storyScope: walking });

    expect(row(markup, "Mt. Moon")).not.toBe("");
    expect(row(markup, "Route 5")).toBe("");
  });
});
