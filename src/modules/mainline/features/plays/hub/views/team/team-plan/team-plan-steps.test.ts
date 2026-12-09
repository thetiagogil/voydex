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

const brief = (steps: ReturnType<typeof getTeamPlanSteps>) =>
  steps.map(({ note, state, title }) => ({ note, state, title }));

describe("getTeamPlanSteps", () => {
  it("walks a target on its way through each evolution left", () => {
    const steps = stepsOf({}, [
      buildMember("member-1", {
        form_id: 1,
        level: 12,
        species_id: 1,
        species_name: "Stage 1",
      }),
    ]);

    expect(brief(steps)).toEqual([
      { note: null, state: "done", title: "Catch Stage 1" },
      {
        note: "Level 20",
        state: "todo",
        title: "Evolve into Stage 2",
      },
      { note: "Level 30", state: "todo", title: "Evolve into Stage 3" },
    ]);
    expect(steps[1]?.form?.name).toBe("Stage 2");
  });

  it("starts a target not caught yet with where to catch it, then what the Plan sets", () => {
    const steps = stepsOf({ planned_ability_name: "Blaze" }, []);

    expect(brief(steps)).toEqual([
      { note: null, state: "todo", title: "Catch Stage 1" },
      { note: "Level 20", state: "todo", title: "Evolve into Stage 2" },
      { note: "Level 30", state: "todo", title: "Evolve into Stage 3" },
      { note: null, state: "todo", title: "Ability: Blaze" },
    ]);
    expect(steps[0]?.form?.name).toBe("Stage 1");
    expect(steps[0]?.places).toEqual([
      {
        levels: "Lv. 3 to 5",
        place: "Forest",
        waySlug: "tall-grass",
        ways: "Tall grass",
      },
    ]);
    expect(steps[1]?.places).toEqual([]);
  });

  it("starts from the earliest stage, or the one picked, and runs only the evolutions after it", () => {
    const plan = buildTeamPlanSummary(
      [buildPlanRow(3, { target_form_id: 3, target_species_id: 3 })],
      [],
      edges,
      {
        guide: {
          ...guide,
          spots: [
            ...guide.spots,
            {
              formId: 2,
              levelMax: 7,
              levelMin: 7,
              place: "Cave",
              way: "Cave",
              waySlug: "cave",
              waySortOrder: 3,
            },
          ],
        },
      },
    );
    const road = (stageId: number | null) =>
      getTeamPlanSteps(plan!.comparisons[0]!, plan!.mechanics, stageId).map(
        ({ places, stages, title }) => ({
          places: places.map(({ place }) => place),
          stages: stages.map(({ name }) => name),
          title,
        }),
      );

    /* The earliest stage by default, with the stages to pick from. */
    expect(road(null)).toEqual([
      {
        places: ["Forest"],
        stages: ["Stage 1", "Stage 2"],
        title: "Catch Stage 1",
      },
      { places: [], stages: [], title: "Evolve into Stage 2" },
      { places: [], stages: [], title: "Evolve into Stage 3" },
    ]);
    /* Caught later on, the road skips the evolutions before it. */
    expect(road(2)).toEqual([
      {
        places: ["Cave"],
        stages: ["Stage 1", "Stage 2"],
        title: "Catch Stage 2",
      },
      { places: [], stages: [], title: "Evolve into Stage 3" },
    ]);
    /* A stage it doesn't have falls back to the earliest. */
    expect(road(9)[0]?.title).toBe("Catch Stage 1");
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
    expect(only?.form?.name).toBe("Planned 9");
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
    /* A ticked catch leads with yours, so every step's title lines up. */
    expect(steps[0]?.form).toMatchObject({ name: "Stage 3" });
    expect(steps[0]?.form?.imageUrl).toBeTruthy();
    expect(steps[1]?.form).toBeNull();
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
