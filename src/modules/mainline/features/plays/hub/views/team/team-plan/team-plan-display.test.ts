import { describe, expect, it } from "vitest";

import type { MainlinePlayTeamPlanStatus } from "@/modules/mainline/features/plays/hub/types";
import { buildMember } from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-test-fixtures";

import {
  getTeamPlanFollowingLabel,
  getTeamPlanStatusLabel,
  getTeamPlanVerdict,
} from "./team-plan-display";

const charmander = buildMember("member-1", { species_name: "Charmander" });
const verdictOf = (status: MainlinePlayTeamPlanStatus, caught = true) =>
  getTeamPlanVerdict({
    plannedName: "Charizard",
    playMember: caught ? charmander : null,
    status,
  });

describe("team Plan display", () => {
  it("describes aggregate and row statuses", () => {
    expect(getTeamPlanFollowingLabel("following-with-changes")).toBe(
      "Following with changes",
    );
    expect(getTeamPlanStatusLabel("earlier-evolution")).toBe("In progress");
    expect(getTeamPlanStatusLabel("retired")).toBe("Previously used · retired");
  });

  it("says how a target stands in one sentence naming both Pokémon", () => {
    expect(verdictOf("earlier-evolution")).toBe(
      "Charmander still has to evolve into Charizard.",
    );
    expect(verdictOf("later-evolution")).toBe(
      "Charmander has evolved past Charizard.",
    );
    expect(verdictOf("exact-match")).toBe("Charmander matches the Plan.");
    expect(verdictOf("build-differs")).toBe(
      "Charmander is here, but its build differs from the Plan.",
    );
    expect(verdictOf("branched-evolution")).toBe(
      "Charmander took another branch of Charizard's family.",
    );
    expect(verdictOf("retired")).toBe(
      "Charmander was on this Play's team, then retired.",
    );
    expect(verdictOf("not-found", false)).toBe(
      "Catch Charizard or one of its family to start this target.",
    );
  });

  it("never uses a semicolon or the old status words", () => {
    const statuses: MainlinePlayTeamPlanStatus[] = [
      "alternate-form",
      "branched-evolution",
      "build-differs",
      "earlier-evolution",
      "exact",
      "exact-match",
      "later-evolution",
      "not-found",
      "replaced",
      "retired",
    ];

    for (const status of statuses) {
      expect(verdictOf(status)).not.toMatch(/;|In progress|Not found/);
    }
  });
});
