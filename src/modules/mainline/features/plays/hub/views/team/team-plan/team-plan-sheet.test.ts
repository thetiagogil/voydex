import { describe, expect, it } from "vitest";

import {
  buildEdge,
  buildGuideForm,
  buildMember,
  buildPlanRow,
  buildTeamPlanSummary,
} from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-test-fixtures";

import { getTeamPlanSheet } from "./team-plan-sheet";

const edges = [buildEdge(1, 2), buildEdge(2, 3)];
const guide = {
  forms: new Map([1, 2, 3].map((id) => [id, buildGuideForm(id)])),
  spots: [
    {
      formId: 1,
      levelMax: 5,
      levelMin: 3,
      place: "Forest",
      way: "Tall grass",
      waySlug: "tall-grass",
      waySortOrder: 1,
    },
  ],
};

const sheetOf = (
  row: Parameters<typeof buildPlanRow>[1],
  roster: Parameters<typeof buildTeamPlanSummary>[1],
  spots = guide.spots,
) => {
  const plan = buildTeamPlanSummary(
    [buildPlanRow(3, { target_form_id: 3, target_species_id: 3, ...row })],
    roster,
    edges,
    { guide: { ...guide, spots } },
  );

  if (!plan?.comparisons[0]) throw new Error("Expected one comparison");

  return getTeamPlanSheet(plan.comparisons[0], plan.mechanics);
};

/* The sheet's finds and evolution line, in words. */
const wordsOf = (sheet: ReturnType<typeof getTeamPlanSheet>) => ({
  evolution: sheet.evolution
    ? [
        sheet.evolution.start.name,
        ...sheet.evolution.links.map(
          (link) => `${link.condition} ${link.pokemon.name}`,
        ),
      ]
    : null,
  finds: sheet.finds.map(
    ({ places, pokemon }) => `${pokemon.name}: ${places.join(", ")}`,
  ),
});

const spotAt = (formId: number, place: string) => ({
  formId,
  levelMax: 7,
  levelMin: 7,
  place,
  way: "Cave",
  waySlug: "cave",
  waySortOrder: 3,
});

describe("getTeamPlanSheet", () => {
  it("gives a target not caught yet where this game has it or a stage before it, earliest first, then the line from the earliest", () => {
    const sheet = sheetOf(
      {},
      [],
      [
        ...guide.spots,
        spotAt(1, "Forest"),
        spotAt(2, "Cave"),
        spotAt(3, "Lake"),
      ],
    );

    expect(wordsOf(sheet)).toEqual({
      evolution: ["Stage 1", "Level 20 Stage 2", "Level 30 Stage 3"],
      /* Each place once, however many ways it has there. */
      finds: ["Stage 1: Forest", "Stage 2: Cave", "Stage 3: Lake"],
    });
    expect(sheet.findsNote).toBeNull();
  });

  it("has no line when only the target itself is found", () => {
    const sheet = sheetOf({}, [], [spotAt(3, "Lake")]);

    expect(wordsOf(sheet)).toEqual({
      evolution: null,
      finds: ["Stage 3: Lake"],
    });
  });

  it("gives a target on its way only the line, from yours", () => {
    const sheet = sheetOf({}, [
      buildMember("member-1", {
        form_id: 1,
        form_slug: "stage-1",
        species_id: 1,
        species_name: "Stage 1",
      }),
    ]);

    expect(wordsOf(sheet)).toEqual({
      evolution: ["Stage 1", "Level 20 Stage 2", "Level 30 Stage 3"],
      finds: [],
    });
    /* Your own Pokémon's picture. */
    expect(sheet.evolution?.start.imageUrl).toContain("stage-1");
  });

  it("says when the game's places don't list a target, and nothing when they couldn't be read", () => {
    const summarize = (read: boolean) => {
      const plan = buildTeamPlanSummary(
        [buildPlanRow(9)],
        [],
        [],
        read ? { guide: { forms: new Map(), spots: [] } } : {},
      );

      return getTeamPlanSheet(plan!.comparisons[0]!, plan!.mechanics);
    };

    expect(summarize(true)).toEqual({
      checks: [],
      evolution: null,
      finds: [],
      findsNote: "This game's places don't list it",
    });
    expect(summarize(false).findsNote).toBeNull();
  });

  it("checks what the Plan sets: a match, one still to do, and one that differs with yours beside it", () => {
    const sheet = sheetOf(
      {
        planned_ability_name: "Blaze",
        planned_held_item_name: "Charcoal",
        planned_nature_name: "Adamant",
      },
      [
        buildMember("member-1", {
          ability_name: "Blaze",
          form_id: 3,
          nature_name: "Jolly",
          species_id: 3,
          species_name: "Stage 3",
        }),
      ],
    );

    expect(
      sheet.checks.map(({ note, state, title }) => ({ note, state, title })),
    ).toEqual([
      { note: null, state: "done", title: "Ability: Blaze" },
      { note: "Yours: Jolly", state: "differs", title: "Nature: Adamant" },
      {
        note: "Not recorded yet",
        state: "todo",
        title: "Held item: Charcoal",
      },
    ]);
    /* A match has nothing to find or evolve. */
    expect(wordsOf(sheet)).toEqual({ evolution: null, finds: [] });
  });

  it("has nothing for a match with nothing more set, or a retired one", () => {
    const member = { form_id: 3, species_id: 3 };
    const empty = { checks: [], evolution: null, finds: [], findsNote: null };

    expect(sheetOf({}, [buildMember("member-1", member)])).toEqual(empty);
    expect(
      sheetOf({ planned_ability_name: "Blaze" }, [
        buildMember("member-1", {
          ...member,
          roster_state_name: "Retired",
          roster_state_slug: "retired",
        }),
      ]),
    ).toEqual(empty);
  });
});
