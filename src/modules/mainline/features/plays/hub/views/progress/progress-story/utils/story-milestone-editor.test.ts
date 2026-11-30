import { describe, expect, it } from "vitest";

import type { StoryMilestone } from "../types";
import { getStoryMilestoneEditorCopy } from "./story-milestone-editor";

const milestone = (overrides: Partial<StoryMilestone> = {}) =>
  ({
    incompletionImpact: { affectedMilestones: [] },
    name: "Boulder Badge",
    notes: null,
    selectedDecisionId: null,
    selectedDecisionLabel: null,
    snapshotCount: 0,
    ...overrides,
  }) as unknown as StoryMilestone;

/* Undoing a milestone also undoes the done milestones after it. */
const undoing = (count: number) =>
  milestone({
    incompletionImpact: {
      affectedMilestones: Array.from({ length: count }, (_, index) => ({
        id: `milestone-${index}`,
      })),
    } as unknown as StoryMilestone["incompletionImpact"],
  });

describe("getStoryMilestoneEditorCopy", () => {
  it("names the milestone being recorded", () => {
    expect(getStoryMilestoneEditorCopy("complete", milestone()).title).toBe(
      "Record Boulder Badge",
    );
  });

  it("says how many done milestones undoing one takes with it", () => {
    expect(getStoryMilestoneEditorCopy("incomplete", undoing(1))).toEqual(
      expect.objectContaining({
        description:
          "Remove this milestone and its recorded details from the Play.",
        submitLabel: "Mark incomplete",
        title: "Mark milestone incomplete",
      }),
    );
    expect(getStoryMilestoneEditorCopy("incomplete", undoing(2))).toEqual(
      expect.objectContaining({
        description:
          "Remove this milestone and 1 completed milestone that depends on it, including their recorded details.",
        submitLabel: "Mark 2 milestones incomplete",
        title: "Mark milestones incomplete",
      }),
    );
    expect(
      getStoryMilestoneEditorCopy("incomplete", undoing(4)).description,
    ).toBe(
      "Remove this milestone and 3 completed milestones that depend on it, including their recorded details.",
    );
  });

  it("counts the milestone itself when the impact lists none", () => {
    expect(
      getStoryMilestoneEditorCopy("incomplete", undoing(0)).submitLabel,
    ).toBe("Mark incomplete");
  });

  it("adds what's missing and updates what's there", () => {
    expect(getStoryMilestoneEditorCopy("note", milestone()).title).toBe(
      "Add note",
    );
    expect(
      getStoryMilestoneEditorCopy("note", milestone({ notes: "  " })).title,
    ).toBe("Add note");
    expect(
      getStoryMilestoneEditorCopy(
        "note",
        milestone({ notes: "Took Squirtle." }),
      ).title,
    ).toBe("Update note");
    expect(getStoryMilestoneEditorCopy("decision", milestone()).title).toBe(
      "Add decision",
    );
    expect(
      getStoryMilestoneEditorCopy(
        "decision",
        milestone({ selectedDecisionLabel: "Took the Dome Fossil" }),
      ).title,
    ).toBe("Update decision");
    expect(getStoryMilestoneEditorCopy("story-moment", milestone()).title).toBe(
      "Record team snapshot",
    );
    expect(
      getStoryMilestoneEditorCopy(
        "story-moment",
        milestone({ snapshotCount: 1 }),
      ).title,
    ).toBe("Update team snapshot");
  });

  it("falls back to each intent's own words without a milestone", () => {
    expect(getStoryMilestoneEditorCopy("complete").title).toBe(
      "Record milestone",
    );
    expect(getStoryMilestoneEditorCopy("incomplete", null).title).toBe(
      "Mark milestone incomplete",
    );
  });
});
