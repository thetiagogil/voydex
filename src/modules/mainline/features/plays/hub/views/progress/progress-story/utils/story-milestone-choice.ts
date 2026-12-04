import { formatMilestoneRange } from "@/modules/mainline/features/plays/shared/data/play-milestones";

import type { StoryMilestoneActionIntent } from "../client/story-milestone-action";
import type { StoryMilestone, StoryScope } from "../types";

/* What a milestone's actions ask for: an editor intent, or a way to record. */
export type StoryMilestoneChoice =
  StoryMilestoneActionIntent | "complete-only" | "complete-with-team";

/*
 * What a choice from a milestone's actions does next, the same on Story's
 * page and in a milestone's sheet opened anywhere else (a stamp on
 * Overview). Record is one tap (v3): the milestone is recorded where you
 * are, with the required ones and choices before it still open unless
 * "Record only this one", and the toast offers Undo. A choice milestone,
 * and everything a recorded one offers (its note, team, decision, marking
 * it incomplete), opens the form instead.
 */
export type StoryMilestoneChoiceStep =
  | {
      kind: "editor";
      intent: StoryMilestoneActionIntent;
      /* The form opens with "Also record the N before it" ticked. */
      recordsEarlier: boolean;
      /* The form opens with the team snapshot ticked. */
      recordsTeam: boolean;
    }
  | {
      kind: "instant";
      earlierMilestoneIds: number[];
      includeTeam: boolean;
      keepsSnapshot: boolean;
      /* "Rock Badge and the 2 before it recorded · 6 of 13", the journey's count. */
      toastMessage: string;
    };

export const getStoryMilestoneChoiceStep = (
  milestone: StoryMilestone,
  choice: StoryMilestoneChoice,
  /* The milestone's journey, for the toast's count. */
  scope: StoryScope,
): StoryMilestoneChoiceStep => {
  const recordsTeam = choice === "complete-with-team";
  const recordsEarlier = choice !== "complete-only";
  const intent =
    recordsTeam || choice === "complete-only" ? "complete" : choice;

  if (intent !== "complete" || milestone.decisionOptions.length) {
    return { intent, kind: "editor", recordsEarlier, recordsTeam };
  }

  const earlier = recordsEarlier ? milestone.earlierToRecord : [];
  const requiredIds = new Set(
    scope.sections.flatMap((section) =>
      section.milestones
        .filter((candidate) => candidate.isRequired)
        .map((candidate) => candidate.id),
    ),
  );
  const requiredAdded = [milestone, ...earlier].filter(({ id }) =>
    requiredIds.has(id),
  ).length;
  const recordedName = earlier.length
    ? `${milestone.name} and ${formatMilestoneRange(earlier.length, "before")}`
    : milestone.name;

  return {
    earlierMilestoneIds: earlier.map(({ id }) => id),
    includeTeam: recordsTeam,
    keepsSnapshot: milestone.snapshotPolicySlug !== "none",
    kind: "instant",
    toastMessage: `${recordedName} recorded · ${scope.completedCount + requiredAdded} of ${scope.totalCount}`,
  };
};
