import type { MainlinePlayMilestone } from "@/modules/mainline/features/plays/hub/types";
import type { JourneyPosition } from "@/modules/mainline/features/plays/shared/data/play-milestones";

/* A choice milestone needs its choice, so it records through Story's form. */
export const hasMilestoneDecision = (
  milestone: Pick<MainlinePlayMilestone, "decision_options">,
) =>
  Array.isArray(milestone.decision_options) &&
  milestone.decision_options.length > 0;

/*
 * The next objective's one-tap record, the same from Overview's button and
 * from the phone's +: its name, whether it keeps team snapshots (for the
 * toast's "Add team") and the toast's line, "Boulder Badge recorded · 3 of
 * 8". Null for a milestone with nothing to record.
 */
export const getNextObjectiveRecord = (
  milestone: Pick<
    MainlinePlayMilestone,
    "milestone_id" | "milestone_name" | "snapshot_policy_slug"
  > | null,
  position: JourneyPosition | null,
) => {
  if (milestone?.milestone_id == null) return null;

  const name = milestone.milestone_name ?? "Milestone";

  return {
    id: milestone.milestone_id,
    keepsSnapshot: milestone.snapshot_policy_slug !== "none",
    name,
    toastMessage: [
      `${name} recorded`,
      position?.sequence ? `${position.sequence} of ${position.total}` : null,
    ]
      .filter(Boolean)
      .join(" · "),
  };
};

export type NextObjectiveRecord = NonNullable<
  ReturnType<typeof getNextObjectiveRecord>
>;
