import { describe, expect, it } from "vitest";

import {
  buildMember,
  buildMove,
  buildPlanRow,
  buildTeamPlanSummary,
  plannedMove,
} from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-test-fixtures";
import { getTeamPlanStanding } from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-standing";

import {
  getTeamPlanCompareRows,
  getTeamPlanDetailRows,
  getTeamPlanLine,
  getTeamPlanTradeNote,
  hasTeamPlanBuildDifference,
} from "./team-plan-model";

const summarize = (...args: Parameters<typeof buildTeamPlanSummary>) => {
  const plan = buildTeamPlanSummary(...args);

  if (!plan?.comparisons[0]) throw new Error("Expected one comparison");

  return { comparison: plan.comparisons[0], mechanics: plan.mechanics };
};

describe("team plan model", () => {
  it("treats an exact match as an owned target with nothing to report", () => {
    const { comparison, mechanics } = summarize(
      [buildPlanRow(1, { planned_ability_name: "Blaze" })],
      [buildMember("member-1", { ability_name: "Blaze", slot: 2 })],
    );

    expect(hasTeamPlanBuildDifference(comparison, mechanics)).toBe(false);
    expect(getTeamPlanCompareRows(comparison, mechanics)[0]).toEqual({
      kind: "species",
      label: "Species",
      planned: "Planned 1",
      recorded: "Current",
      state: "ok",
    });
  });

  it("counts each recorded build difference and the missing moves once", () => {
    const { comparison, mechanics } = summarize(
      [
        buildPlanRow(1, {
          planned_ability_name: "Blaze",
          planned_held_item_name: "Leftovers",
          planned_moves: [plannedMove(10, 1), plannedMove(11, 2)],
        }),
      ],
      [
        buildMember("member-1", {
          ability_name: "Solar Power",
          moves: [buildMove(20, 1, "Ember")],
        }),
      ],
    );
    const rows = getTeamPlanCompareRows(comparison, mechanics);

    /* Ability differs and moves are missing: the amber mark. */
    expect(hasTeamPlanBuildDifference(comparison, mechanics)).toBe(true);
    expect(
      rows.filter((row) => row.state === "differs" && row.kind !== "move"),
    ).toHaveLength(1);
    expect(rows.find((row) => row.label === "Ability")).toMatchObject({
      planned: "Blaze",
      recorded: "Solar Power",
      state: "differs",
    });
    expect(rows.find((row) => row.label === "Held item")).toMatchObject({
      recorded: null,
      state: "none",
    });
    expect(rows.find((row) => row.label === "Nature")).toMatchObject({
      planned: "Any",
      state: "free",
    });
    expect(
      rows
        .filter((row) => row.kind === "move")
        .map(({ label, state }) => ({ label, state })),
    ).toEqual([
      { label: "Move 1", state: "differs" },
      { label: "Move 2", state: "none" },
    ]);
  });

  it("shows a target with no match as a silhouette to see the Plan for", () => {
    const { comparison, mechanics } = summarize(
      [
        buildPlanRow(1, {
          planned_ability_name: "Blaze",
          planned_moves: [plannedMove(10, 1)],
          target_form_id: 99,
          target_species_id: 99,
        }),
      ],
      [],
    );
    const rows = getTeamPlanCompareRows(comparison, mechanics);

    expect(rows[0]).toMatchObject({
      recorded: "Not caught yet",
      state: "empty",
    });
    expect(rows.find((row) => row.label === "Ability")).toMatchObject({
      planned: "Blaze",
      recorded: null,
      state: "empty",
    });
    expect(rows.find((row) => row.label === "Nature")).toMatchObject({
      recorded: null,
      state: "free",
    });
    expect(rows.find((row) => row.label === "Move 1")).toMatchObject({
      recorded: null,
      state: "empty",
    });
  });

  it("compares gender only when the Plan asks for one", () => {
    const unset = summarize(
      [buildPlanRow(1)],
      [buildMember("member-1", { gender: "male" })],
    );
    const set = summarize(
      [buildPlanRow(1, { planned_gender: "female" })],
      [buildMember("member-1", { gender: "male" })],
    );

    expect(
      getTeamPlanCompareRows(unset.comparison, unset.mechanics).map(
        (row) => row.label,
      ),
    ).not.toContain("Gender");
    expect(hasTeamPlanBuildDifference(unset.comparison, unset.mechanics)).toBe(
      false,
    );
    expect(
      getTeamPlanCompareRows(set.comparison, set.mechanics).find(
        (row) => row.label === "Gender",
      ),
    ).toEqual({
      kind: "build",
      label: "Gender",
      planned: "Female",
      recorded: "Male",
      state: "differs",
    });
    expect(hasTeamPlanBuildDifference(set.comparison, set.mechanics)).toBe(
      true,
    );
  });

  it("keeps a retired match out of the build comparison", () => {
    const { comparison, mechanics } = summarize(
      [buildPlanRow(1, { planned_ability_name: "Blaze" })],
      [
        buildMember("member-1", {
          roster_state_name: "Retired",
          roster_state_slug: "retired",
        }),
      ],
    );

    expect(comparison.status).toBe("retired");
    expect(hasTeamPlanBuildDifference(comparison, mechanics)).toBe(false);
    expect(getTeamPlanCompareRows(comparison, mechanics)).toHaveLength(1);
  });

  it("labels moves by their Plan slot and extra moves apart", () => {
    const { comparison, mechanics } = summarize(
      [buildPlanRow(1, { planned_moves: [plannedMove(10, 4)] })],
      [
        buildMember("member-1", {
          moves: [buildMove(10, 1, "Planned move"), buildMove(20, 2, "Ember")],
        }),
      ],
    );
    const moveRows = getTeamPlanCompareRows(comparison, mechanics).filter(
      (row) => row.kind === "move",
    );

    expect(
      moveRows.map(({ label, planned, state }) => ({ label, planned, state })),
    ).toEqual([
      { label: "Move 4", planned: "Move 10", state: "ok" },
      { label: "Extra move", planned: "Not in the Plan", state: "free" },
    ]);
    expect(hasTeamPlanBuildDifference(comparison, mechanics)).toBe(false);
  });

  it("says where each target stands, in one plain line: done only when you have the Pokémon the Plan asks for", () => {
    const exact = summarize([buildPlanRow(1)], [buildMember("member-1")]);
    /* Planned 3 in the same family as the species-1 member: another branch. */
    const branched = summarize([buildPlanRow(3)], [buildMember("member-1")]);
    const missing = summarize([buildPlanRow(1)], []);
    /* Planned 1 evolves into the member's species 2: evolved past it. */
    const evolvedPast = summarize(
      [buildPlanRow(1)],
      [buildMember("member-1", { form_id: 2, species_id: 2 })],
      [
        {
          from_form_id: 1,
          from_species_id: 1,
          to_form_id: 2,
          to_species_id: 2,
        } as NonNullable<Parameters<typeof buildTeamPlanSummary>[2]>[number],
      ],
    );

    const retired = summarize(
      [buildPlanRow(1)],
      [
        buildMember("member-1", {
          roster_state_name: "Retired",
          roster_state_slug: "retired",
        }),
      ],
    );
    /* Planned 2, and you have species 1, which evolves into it. */
    const earlier = summarize(
      [buildPlanRow(2)],
      [buildMember("member-1")],
      [
        {
          from_form_id: 1,
          from_species_id: 1,
          to_form_id: 2,
          to_species_id: 2,
        } as NonNullable<Parameters<typeof buildTeamPlanSummary>[2]>[number],
      ],
    );
    const standingOf = ({
      comparison,
      mechanics,
    }: ReturnType<typeof summarize>) => [
      getTeamPlanStanding(comparison),
      getTeamPlanLine(comparison, mechanics),
    ];

    expect(standingOf(exact)).toEqual(["done", { mark: "done", text: "Done" }]);
    /* Only an earlier stage is on its way. */
    expect(earlier.comparison.status).toBe("earlier-evolution");
    expect(standingOf(earlier)).toEqual([
      "yours",
      { mark: "progress", text: "In progress" },
    ]);
    /* Another branch, or evolved past it, is yours but not the Plan's. */
    expect(standingOf(branched)).toEqual([
      "yours",
      { mark: "differs", text: "Other branch" },
    ]);
    expect(evolvedPast.comparison.status).toBe("later-evolution");
    expect(standingOf(evolvedPast)).toEqual([
      "yours",
      { mark: "differs", text: "Evolved past" },
    ]);
    expect(standingOf(missing)).toEqual([
      "missing",
      { mark: "todo", text: "Not caught" },
    ]);
    expect(standingOf(retired)).toEqual([
      "past",
      { mark: "todo", text: "Retired" },
    ]);
    /* The species alone is no build difference. */
    expect(
      hasTeamPlanBuildDifference(branched.comparison, branched.mechanics),
    ).toBe(false);
  });

  it("says what to do about a target only the other game has", () => {
    expect(getTeamPlanTradeNote("Shield")).toBe("Shield only: trade for it");
  });

  describe("the compare dialog's rows", () => {
    it("lists nothing when the Plan sets nothing past the species", () => {
      const { comparison, mechanics } = summarize(
        [buildPlanRow(1)],
        [buildMember("member-1")],
      );

      /* The species and every open field ("Any") stay out: no table. */
      expect(
        getTeamPlanCompareRows(comparison, mechanics).length,
      ).toBeGreaterThan(1);
      expect(getTeamPlanDetailRows(comparison, mechanics)).toEqual([]);
    });

    it("lists only the fields the Plan sets, against what was recorded", () => {
      const { comparison, mechanics } = summarize(
        [buildPlanRow(1, { planned_ability_name: "Blaze" })],
        [buildMember("member-1", { ability_name: "Solar Power" })],
      );

      expect(getTeamPlanDetailRows(comparison, mechanics)).toEqual([
        {
          kind: "build",
          label: "Ability",
          planned: "Blaze",
          recorded: "Solar Power",
          state: "differs",
        },
      ]);
    });

    it("keeps what the Plan asks for while the target isn't caught", () => {
      const { comparison, mechanics } = summarize(
        [buildPlanRow(1, { planned_moves: [plannedMove(10, 1, "Ember")] })],
        [],
      );

      expect(getTeamPlanDetailRows(comparison, mechanics)).toEqual([
        {
          kind: "move",
          label: "Move 1",
          planned: "Ember",
          recorded: null,
          state: "empty",
        },
      ]);
    });

    it("lists nothing for a retired match", () => {
      const { comparison, mechanics } = summarize(
        [buildPlanRow(1, { planned_ability_name: "Blaze" })],
        [
          buildMember("member-1", {
            roster_state_name: "Retired",
            roster_state_slug: "retired",
          }),
        ],
      );

      expect(getTeamPlanDetailRows(comparison, mechanics)).toEqual([]);
    });
  });
});
