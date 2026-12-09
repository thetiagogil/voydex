import { describe, expect, it } from "vitest";

import {
  buildEdge,
  buildGuideForm,
  buildMember,
  buildPlanRow,
  buildTeamPlanSummary,
} from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-test-fixtures";

import { getTeamPlanSheet, groupTeamPlanSpots } from "./team-plan-sheet";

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

/* Each way as its name, its places and its chain, in words. */
const waysOf = (sheet: ReturnType<typeof getTeamPlanSheet>) =>
  sheet.ways.map(({ catchBy, chain, pokemon }) => ({
    chain: chain.map((link) => `${link.condition} ${link.pokemon.name}`),
    name: pokemon.name,
    places: catchBy.flatMap(({ places }) => places),
  }));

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
  it("gives a target not caught yet one way per stage this game has, earliest first, each with the evolutions it needs", () => {
    const sheet = sheetOf(
      {},
      [],
      [...guide.spots, spotAt(2, "Cave"), spotAt(3, "Lake")],
    );

    expect(waysOf(sheet)).toEqual([
      {
        chain: ["Level 20 Stage 2", "Level 30 Stage 3"],
        name: "Stage 1",
        places: ["Forest"],
      },
      { chain: ["Level 30 Stage 3"], name: "Stage 2", places: ["Cave"] },
      /* The target itself: nothing to evolve. */
      { chain: [], name: "Stage 3", places: ["Lake"] },
    ]);
    expect(sheet.waysNote).toBeNull();
    expect(sheet.ways[0]?.catchBy).toEqual([
      {
        levels: "Lv. 3 to 5",
        places: ["Forest"],
        way: "Tall grass",
        waySlug: "tall-grass",
      },
    ]);
  });

  it("gives a target on its way one way: yours, with the evolutions left", () => {
    const sheet = sheetOf({}, [
      buildMember("member-1", {
        form_id: 1,
        form_slug: "stage-1",
        species_id: 1,
        species_name: "Stage 1",
      }),
    ]);

    expect(waysOf(sheet)).toEqual([
      {
        chain: ["Level 20 Stage 2", "Level 30 Stage 3"],
        name: "Stage 1",
        places: [],
      },
    ]);
    /* Your own Pokémon's picture. */
    expect(sheet.ways[0]?.pokemon.imageUrl).toContain("stage-1");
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
      ways: [],
      waysNote: "This game's places don't list it",
    });
    expect(summarize(false).waysNote).toBeNull();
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
    /* A match has no way to show. */
    expect(sheet.ways).toEqual([]);
  });

  it("has nothing for a match with nothing more set, or a retired one", () => {
    const member = { form_id: 3, species_id: 3 };
    const empty = { checks: [], ways: [], waysNote: null };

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

  it("groups places by how they are caught, in the game's order of ways, each with its levels", () => {
    const spot = (
      place: string,
      way: string,
      waySortOrder: number,
      levelMin: number | null,
      levelMax: number | null,
    ) => ({
      formId: 1,
      levelMax,
      levelMin,
      place,
      way,
      waySlug: way.toLowerCase().replace(" ", "-"),
      waySortOrder,
    });

    expect(
      groupTeamPlanSpots([
        spot("Lake", "Old Rod", 5, 5, 5),
        spot("Lake", "Good Rod", 6, 10, 15),
        spot("Route 1", "Tall grass", 1, 3, 4),
        spot("Route 1", "Tall grass", 1, 5, 6),
        spot("Route 2", "Tall grass", 1, 2, 2),
        spot("Lake", "Tall grass", 1, 7, 7),
        spot("Shop", "Purchase", 9, null, null),
      ]),
    ).toEqual([
      {
        levels: "Lv. 2 to 7",
        /* Each place once, in the order they came. */
        places: ["Route 1", "Route 2", "Lake"],
        way: "Tall grass",
        waySlug: "tall-grass",
      },
      /* A place with two rods is under each, with that rod's levels. */
      { levels: "Lv. 5", places: ["Lake"], way: "Old Rod", waySlug: "old-rod" },
      {
        levels: "Lv. 10 to 15",
        places: ["Lake"],
        way: "Good Rod",
        waySlug: "good-rod",
      },
      { levels: null, places: ["Shop"], way: "Purchase", waySlug: "purchase" },
    ]);
  });
});
