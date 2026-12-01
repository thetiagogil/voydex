import { describe, expect, it } from "vitest";

import {
  getNextObjectiveRecord,
  hasMilestoneDecision,
} from "./next-objective-record";

const milestone = {
  milestone_id: 12,
  milestone_name: "Boulder Badge",
  snapshot_policy_slug: "badge",
};

describe("getNextObjectiveRecord", () => {
  it("names the milestone and counts it in its journey", () => {
    expect(
      getNextObjectiveRecord(milestone, { sequence: 3, total: 8 }),
    ).toEqual({
      id: 12,
      keepsSnapshot: true,
      name: "Boulder Badge",
      toastMessage: "Boulder Badge recorded · 3 of 8",
    });
  });

  it("leaves the count out for an optional milestone", () => {
    expect(
      getNextObjectiveRecord(
        { ...milestone, snapshot_policy_slug: "none" },
        { sequence: null, total: 8 },
      ),
    ).toMatchObject({
      keepsSnapshot: false,
      toastMessage: "Boulder Badge recorded",
    });
  });

  it("has nothing to record without a milestone", () => {
    expect(getNextObjectiveRecord(null, null)).toBeNull();
  });
});

describe("hasMilestoneDecision", () => {
  it("is a choice only with options to pick", () => {
    expect(hasMilestoneDecision({ decision_options: [] })).toBe(false);
    expect(hasMilestoneDecision({ decision_options: null })).toBe(false);
    expect(
      hasMilestoneDecision({
        decision_options: [{ id: 1, name: "Bulbasaur" }],
      }),
    ).toBe(true);
  });
});
