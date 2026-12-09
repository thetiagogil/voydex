import { describe, expect, it } from "vitest";

import {
  buildEdge,
  buildGuideForm,
  buildMember,
  buildPlanRow,
  buildTeamPlanSummary,
} from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-test-fixtures";

import { foldTeamPlanSpots, getTeamPlanSteps } from "./team-plan-steps";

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

const stepsOf = (
  row: Parameters<typeof buildPlanRow>[1],
  roster: Parameters<typeof buildTeamPlanSummary>[1],
) => {
  const plan = buildTeamPlanSummary(
    [buildPlanRow(3, { target_form_id: 3, target_species_id: 3, ...row })],
    roster,
    edges,
    { guide },
  );

  if (!plan?.comparisons[0]) throw new Error("Expected one comparison");

  return getTeamPlanSteps(plan.comparisons[0], plan.mechanics);
};

const chainOf = (
  step: ReturnType<typeof getTeamPlanSteps>[number] | undefined,
) =>
  (step?.chain ?? []).map(({ condition, pokemon }) => ({
    condition,
    name: pokemon.name,
  }));

const brief = (steps: ReturnType<typeof getTeamPlanSteps>) =>
  steps.map(({ note, state, title }) => ({ note, state, title }));

describe("getTeamPlanSteps", () => {
  it("walks a target on its way through one evolve step, its chain starting at yours", () => {
    const steps = stepsOf({}, [
      buildMember("member-1", {
        form_id: 1,
        form_slug: "stage-1",
        level: 12,
        species_id: 1,
        species_name: "Stage 1",
      }),
    ]);

    expect(brief(steps)).toEqual([
      { note: null, state: "done", title: "Catch Stage 1" },
      { note: null, state: "todo", title: "Evolve into Stage 3" },
    ]);
    expect(chainOf(steps[1])).toEqual([
      { condition: null, name: "Stage 1" },
      { condition: "Level 20", name: "Stage 2" },
      { condition: "Level 30", name: "Stage 3" },
    ]);
    /* The chain starts with your own Pokémon's picture. */
    expect(steps[1]?.chain[0]?.pokemon.imageUrl).toContain("stage-1");
    expect(steps[0]?.catchOptions).toEqual([]);
  });

  it("starts a target not caught yet with where to catch it and the evolutions it needs, then what the Plan sets", () => {
    const steps = stepsOf({ planned_ability_name: "Blaze" }, []);

    /* No evolve step before it's caught: the catch carries its road. */
    expect(brief(steps)).toEqual([
      { note: null, state: "todo", title: "Catch Stage 1" },
      { note: null, state: "todo", title: "Ability: Blaze" },
    ]);
    expect(steps[0]?.catchOptions).toEqual([
      {
        chain: [
          {
            condition: "Level 20",
            pokemon: expect.objectContaining({ name: "Stage 2" }),
          },
          {
            condition: "Level 30",
            pokemon: expect.objectContaining({ name: "Stage 3" }),
          },
        ],
        places: [
          {
            levels: "Lv. 3 to 5",
            place: "Forest",
            waySlug: "tall-grass",
            ways: "Tall grass",
          },
        ],
        pokemon: expect.objectContaining({ name: "Stage 1" }),
      },
    ]);
  });

  it("lists every stage the game has as one catch, each with its own road, the target with none", () => {
    const spot = (formId: number, place: string) => ({
      formId,
      levelMax: 7,
      levelMin: 7,
      place,
      way: "Cave",
      waySlug: "cave",
      waySortOrder: 3,
    });
    const plan = buildTeamPlanSummary(
      [buildPlanRow(3, { target_form_id: 3, target_species_id: 3 })],
      [],
      edges,
      {
        guide: {
          ...guide,
          spots: [...guide.spots, spot(2, "Cave"), spot(3, "Lake")],
        },
      },
    );
    const steps = getTeamPlanSteps(plan!.comparisons[0]!, plan!.mechanics);

    expect(steps.map(({ title }) => title)).toEqual(["Catch one"]);
    /* Earliest first, each with its places and the evolutions it needs. */
    expect(
      steps[0]?.catchOptions.map(({ chain, places, pokemon }) => ({
        chain: chain.map((link) => `${link.condition} ${link.pokemon.name}`),
        name: pokemon.name,
        places: places.map(({ place }) => place),
      })),
    ).toEqual([
      {
        chain: ["Level 20 Stage 2", "Level 30 Stage 3"],
        name: "Stage 1",
        places: ["Forest"],
      },
      { chain: ["Level 30 Stage 3"], name: "Stage 2", places: ["Cave"] },
      { chain: [], name: "Stage 3", places: ["Lake"] },
    ]);
  });

  it("says when the game's places don't list a target, and nothing when they couldn't be read", () => {
    const summarize = (read: boolean) => {
      const plan = buildTeamPlanSummary(
        [buildPlanRow(9)],
        [],
        [],
        read ? { guide: { forms: new Map(), spots: [] } } : {},
      );

      return getTeamPlanSteps(plan!.comparisons[0]!, plan!.mechanics);
    };
    const [only] = summarize(true);

    expect(only).toMatchObject({
      note: "This game's places don't list it",
      state: "todo",
      title: "Catch Planned 9",
    });
    /* Nothing to show where: no picture rows, no chain. */
    expect(only?.catchOptions).toEqual([]);
    expect(only?.chain).toEqual([]);
    expect(summarize(false)[0]?.note).toBeNull();
  });

  it("ticks what matches and marks what differs, with yours beside it", () => {
    const steps = stepsOf(
      { planned_ability_name: "Blaze", planned_nature_name: "Adamant" },
      [
        buildMember("member-1", {
          ability_name: "Blaze",
          form_id: 3,
          form_slug: "stage-3",
          nature_name: "Jolly",
          species_id: 3,
          species_name: "Stage 3",
        }),
      ],
    );

    expect(brief(steps)).toEqual([
      { note: null, state: "done", title: "Catch Stage 3" },
      { note: null, state: "done", title: "Ability: Blaze" },
      { note: "Yours: Jolly", state: "differs", title: "Nature: Adamant" },
    ]);
    /* A ticked catch needs no places, and a match no evolutions. */
    expect(
      steps.every(
        ({ catchOptions, chain }) => !catchOptions.length && !chain.length,
      ),
    ).toBe(true);
  });

  it("has no steps for a match with nothing more to do, or a retired one", () => {
    const member = { form_id: 3, species_id: 3 };

    expect(stepsOf({}, [buildMember("member-1", member)])).toEqual([]);
    expect(
      stepsOf({ planned_ability_name: "Blaze" }, [
        buildMember("member-1", {
          ...member,
          roster_state_name: "Retired",
          roster_state_slug: "retired",
        }),
      ]),
    ).toEqual([]);
  });

  it("folds a place into one line, each way with its own levels", () => {
    const spot = (
      place: string,
      way: string,
      levelMin: number | null,
      levelMax: number | null,
    ) => ({
      formId: 1,
      levelMax,
      levelMin,
      place,
      way,
      waySlug: way.toLowerCase().replace(" ", "-"),
      waySortOrder: 1,
    });

    expect(
      foldTeamPlanSpots([
        spot("Lake", "Old Rod", 5, 5),
        spot("Lake", "Good Rod", 10, 15),
        spot("Town", "Gift", 5, 5),
        spot("Forest", "Tall grass", 3, 4),
        spot("Forest", "Tall grass", 5, 6),
        spot("Shop", "Purchase", null, null),
      ]),
    ).toEqual([
      {
        levels: null,
        place: "Lake",
        /* The first way's icon leads the line. */
        waySlug: "old-rod",
        ways: "Old Rod, Lv. 5 or Good Rod, Lv. 10 to 15",
      },
      { levels: "Lv. 5", place: "Town", waySlug: "gift", ways: "Gift" },
      {
        levels: "Lv. 3 to 6",
        place: "Forest",
        waySlug: "tall-grass",
        ways: "Tall grass",
      },
      { levels: null, place: "Shop", waySlug: "purchase", ways: "Purchase" },
    ]);
  });
});
