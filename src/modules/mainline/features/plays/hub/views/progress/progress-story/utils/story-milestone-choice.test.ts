import { describe, expect, it } from "vitest";

import type { StoryMilestone, StoryScope } from "../types";
import { getStoryMilestoneChoiceStep } from "./story-milestone-choice";

const milestone = (overrides: Partial<StoryMilestone>) =>
  ({
    decisionOptions: [],
    handoverFormIds: [],
    earlierToRecord: [],
    id: 1,
    isRequired: true,
    name: "Boulder Badge",
    snapshotPolicySlug: "none",
    ...overrides,
  }) as StoryMilestone;

const scopeOf = (
  milestones: StoryMilestone[],
  completedCount: number,
): StoryScope =>
  ({
    completedCount,
    sections: [{ milestones }],
    totalCount: milestones.filter((candidate) => candidate.isRequired).length,
  }) as StoryScope;

describe("getStoryMilestoneChoiceStep", () => {
  const starter = milestone({ id: 1, name: "Choose Starter" });
  const fossil = milestone({ id: 2, isRequired: false, name: "Fossil" });
  const pokedex = milestone({ id: 3, name: "Receive Pokédex" });
  const badge = milestone({
    earlierToRecord: [
      { id: 2, name: "Fossil" },
      { id: 3, name: "Receive Pokédex" },
    ] as StoryMilestone["earlierToRecord"],
    id: 4,
    name: "Boulder Badge",
    snapshotPolicySlug: "optional",
  });
  const scope = scopeOf([starter, fossil, pokedex, badge], 1);

  it("records in one tap with the ones before it, counting the required ones", () => {
    expect(getStoryMilestoneChoiceStep(badge, "complete", scope)).toEqual({
      earlierMilestoneIds: [2, 3],
      includeTeam: false,
      keepsSnapshot: true,
      kind: "instant",
      toastMessage: "Boulder Badge and the 2 before it recorded, 3 of 3",
    });
  });

  it("records only this one where asked, and its team where asked", () => {
    expect(getStoryMilestoneChoiceStep(badge, "complete-only", scope)).toEqual({
      earlierMilestoneIds: [],
      includeTeam: false,
      keepsSnapshot: true,
      kind: "instant",
      toastMessage: "Boulder Badge recorded, 2 of 3",
    });
    expect(
      getStoryMilestoneChoiceStep(badge, "complete-with-team", scope),
    ).toMatchObject({ includeTeam: true, kind: "instant" });
  });

  it("leaves an optional milestone out of the journey's count", () => {
    expect(
      getStoryMilestoneChoiceStep(fossil, "complete", scope),
    ).toMatchObject({ toastMessage: "Fossil recorded, 1 of 3" });
  });

  it("opens the form for a choice, which is never recorded without its pick", () => {
    const choice = milestone({
      decisionOptions: [{ id: 1 }] as StoryMilestone["decisionOptions"],
    });

    expect(
      getStoryMilestoneChoiceStep(choice, "complete-with-team", scope),
    ).toEqual({
      intent: "complete",
      kind: "editor",
      recordsEarlier: true,
      recordsTeam: true,
    });
  });

  it("opens the form for everything a recorded milestone offers", () => {
    for (const intent of ["note", "story-moment", "decision", "incomplete"]) {
      expect(
        getStoryMilestoneChoiceStep(
          badge,
          intent as Parameters<typeof getStoryMilestoneChoiceStep>[1],
          scope,
        ),
      ).toEqual({
        intent,
        kind: "editor",
        recordsEarlier: true,
        recordsTeam: false,
      });
    }
  });
});
