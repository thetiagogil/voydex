import type { ExternalToast } from "sonner";

import type {
  PlayMilestoneRecordResult,
  PlayMilestoneUndoResult,
} from "@/modules/mainline/features/plays/hub/client/play-milestone-record-action";
import { formatMilestoneRange } from "@/modules/mainline/features/plays/shared/data/play-milestones";

export type RecordableMilestone = {
  id: number;
  name: string;
};

/*
 * Recording in one tap (Story, Overview's next objective): no form, and the
 * page shows it recorded, plays the reward and brings the toast up as soon
 * as the save is on the device, never before, so what shows as recorded is
 * still there after a reload. `onChange` shows milestones recorded (true)
 * or, after Undo, not (false).
 */
export type InstantRecordOptions = {
  earlierMilestoneIds: number[];
  includeTeam: boolean;
  /* Whether the milestone keeps team snapshots, for "Add team". */
  keepsSnapshot: boolean;
  onChange: (milestoneIds: number[], recorded: boolean) => void;
  toastMessage: string;
};

/* What an instant record talks to: the device's saves and the toast. */
export type InstantRecordDeps = {
  addTeam: (milestone: RecordableMilestone) => void;
  notify: {
    error: (message: string) => void;
    success: (message: string, options?: ExternalToast) => void;
  };
  record: (input: {
    earlierMilestoneIds: number[];
    includeTeam: boolean;
    milestoneId: number;
    playId: string;
  }) => Promise<PlayMilestoneRecordResult>;
  undo: (input: {
    earlierMilestoneIds: number[];
    milestoneId: number;
    playId: string;
  }) => Promise<PlayMilestoneUndoResult>;
};

/*
 * Records a milestone and, once it is saved, shows it with its toast. Undo
 * clears only what the save recorded: the database keeps a milestone that
 * was already recorded, so the ones it reports, not the ones this page
 * asked for, are the ones shown and the ones Undo may clear. A save that
 * fails shows nothing but why.
 */
export const recordMilestoneInstantly = async (
  deps: InstantRecordDeps,
  playId: string,
  milestone: RecordableMilestone,
  options: InstantRecordOptions,
): Promise<void> => {
  const result = await deps.record({
    earlierMilestoneIds: options.earlierMilestoneIds,
    includeTeam: options.includeTeam,
    milestoneId: milestone.id,
    playId,
  });

  if (result.status === "error") {
    deps.notify.error(result.message);
    return;
  }

  const { recordedEarlierIds } = result;
  const recordedIds = [...recordedEarlierIds, milestone.id];

  options.onChange(recordedIds, true);

  const undo = async () => {
    const undone = await deps.undo({
      earlierMilestoneIds: recordedEarlierIds,
      milestoneId: milestone.id,
      playId,
    });

    if (undone.status === "error") {
      deps.notify.error(undone.message);
      return;
    }

    options.onChange(recordedIds, false);
    deps.notify.success(
      recordedEarlierIds.length
        ? `${milestone.name} and ${formatMilestoneRange(recordedEarlierIds.length, "before")} are no longer recorded`
        : `${milestone.name} is no longer recorded`,
    );
  };
  const undoAction = { label: "Undo", onClick: () => void undo() };

  deps.notify.success(
    options.toastMessage,
    options.keepsSnapshot && !options.includeTeam
      ? {
          action: {
            label: "Add team",
            onClick: () => deps.addTeam(milestone),
          },
          cancel: undoAction,
          /* Two choices to read, so it stays a little longer. */
          duration: 8000,
        }
      : { action: undoAction },
  );
};
