import { describe, expect, it } from "vitest";

import {
  getTeamPlanEarlierFormIds,
  getTeamPlanEvolutionPath,
  getTeamPlanGuide,
} from "./team-plan-guide";
import {
  buildEdge,
  buildGuideForm,
  buildMember,
} from "./team-plan-test-fixtures";

/* 1 → 2 → 3, with 2 → 4 a branch beside 3. */
const edges = [buildEdge(1, 2), buildEdge(2, 3), buildEdge(2, 4)];
const forms = new Map([1, 2, 3, 4].map((id) => [id, buildGuideForm(id)]));
const spot = (formId: number, place: string, waySortOrder = 1) => ({
  formId,
  levelMin: 3,
  place,
  waySortOrder,
});

describe("team plan guide", () => {
  it("finds the stages a form evolves from, nearest first", () => {
    expect(getTeamPlanEarlierFormIds(3, edges)).toEqual([2, 1]);
    expect(getTeamPlanEarlierFormIds(1, edges)).toEqual([]);
  });

  it("finds the evolutions between two stages, or none across a branch", () => {
    expect(
      getTeamPlanEvolutionPath(1, 3, edges)?.map((edge) => edge.to_form_id),
    ).toEqual([2, 3]);
    expect(getTeamPlanEvolutionPath(4, 3, edges)).toBeNull();
    expect(getTeamPlanEvolutionPath(3, 1, edges)).toBeNull();
    expect(getTeamPlanEvolutionPath(3, 3, edges)).toBeNull();
  });

  it("takes the game's own way to evolve over the shared one", () => {
    const own = buildEdge(1, 2, {
      requirements: [{ mark: "item", text: "Use Fire Stone" }],
      sort_order: 9,
      version_group_id: 7,
    });

    expect(
      getTeamPlanEvolutionPath(1, 2, [buildEdge(1, 2), own])?.[0]?.requirements,
    ).toEqual([{ mark: "item", text: "Use Fire Stone" }]);
  });

  it("gives a target on its way only the evolutions left", () => {
    const guide = getTeamPlanGuide(
      {
        playMember: buildMember("member-1", { form_id: 1 }),
        plannedFormId: 3,
        status: "earlier-evolution",
      },
      { edges, forms, read: true, spots: [spot(1, "Route 1")] },
    );

    expect(guide.catchSpots).toEqual([]);
    expect(guide.evolve).toEqual([
      { condition: "Level up to 20", form: forms.get(2) },
      { condition: "Level up to 30", form: forms.get(3) },
    ]);
  });

  it("lists where to catch a target not caught yet, nearest stage first, and every evolution from the earliest", () => {
    const guide = getTeamPlanGuide(
      { playMember: null, plannedFormId: 3, status: "not-found" },
      {
        edges,
        forms,
        read: true,
        spots: [
          spot(1, "Route 2"),
          spot(1, "Forest", 0),
          spot(2, "Cave"),
          spot(4, "Lake"),
        ],
      },
    );

    expect(guide.catchSpots.map(({ form }) => form.id)).toEqual([2, 1]);
    /* The game's order of ways first. */
    expect(guide.catchSpots[1]?.spots.map((one) => one.place)).toEqual([
      "Forest",
      "Route 2",
    ]);
    /* From stage 1: one caught as stage 2 skips the first. */
    expect(guide.evolve.map(({ form }) => form.id)).toEqual([2, 3]);
    expect(guide.placesKnown).toBe(true);
  });

  it("writes an evolution's condition as one line from the record's own words", () => {
    const guide = getTeamPlanGuide(
      {
        playMember: buildMember("member-1", { form_id: 1 }),
        plannedFormId: 2,
        status: "earlier-evolution",
      },
      {
        edges: [
          buildEdge(1, 2, {
            requirements: [
              { mark: "friendship", text: "Friendship 220+" },
              { mark: "levelUp", text: "Level up during the day" },
            ],
          }),
        ],
        forms,
        read: true,
        spots: [],
      },
    );

    expect(guide.evolve.map(({ condition }) => condition)).toEqual([
      "Friendship 220+ and level up during the day",
    ]);
  });

  it("still walks from the earliest stage when the target itself can be caught, and has no road for a match or a retired one", () => {
    const catchable = getTeamPlanGuide(
      { playMember: null, plannedFormId: 3, status: "not-found" },
      {
        edges,
        forms,
        read: true,
        spots: [spot(3, "Tower"), spot(1, "Route 1")],
      },
    );

    expect(catchable.catchSpots.map(({ form }) => form.id)).toEqual([3, 1]);
    /* Catching the target itself is shown on its own evolution's step. */
    expect(catchable.evolve.map(({ form }) => form.id)).toEqual([2, 3]);

    /* Only the target can be caught: nothing to evolve. */
    expect(
      getTeamPlanGuide(
        { playMember: null, plannedFormId: 3, status: "not-found" },
        { edges, forms, read: true, spots: [spot(3, "Tower")] },
      ).evolve,
    ).toEqual([]);

    /* Routes in their numbers' order, not their letters'. */
    expect(
      getTeamPlanGuide(
        { playMember: null, plannedFormId: 3, status: "not-found" },
        {
          edges,
          forms,
          read: true,
          spots: [spot(3, "Route 25"), spot(3, "Route 4")],
        },
      ).catchSpots[0]?.spots.map((one) => one.place),
    ).toEqual(["Route 4", "Route 25"]);

    for (const status of [
      "exact-match",
      "retired",
      "branched-evolution",
    ] as const) {
      expect(
        getTeamPlanGuide(
          { playMember: buildMember("member-1"), plannedFormId: 3, status },
          { edges, forms, read: true, spots: [spot(1, "Route 1")] },
        ),
      ).toEqual({ catchSpots: [], evolve: [], placesKnown: true });
    }
  });
});
