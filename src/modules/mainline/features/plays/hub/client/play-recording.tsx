"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

import type {
  InstantRecordOptions,
  RecordableMilestone,
} from "@/modules/mainline/features/plays/hub/client/instant-milestone-record";
import { useRecordMilestone } from "@/modules/mainline/features/plays/hub/client/use-record-milestone";
import type { NextObjectiveRecord } from "@/modules/mainline/features/plays/hub/data/next-objective-record";
import { RecordMilestoneButton } from "@/modules/mainline/features/plays/shared/components/record-milestone-button";

type PlayRecordingState = {
  endSlap: () => void;
  record: ReturnType<typeof useRecordMilestone>;
  slappingMilestoneId: number | null;
  startSlap: (milestoneId: number) => void;
};

const PlayRecordingContext = createContext<PlayRecordingState | null>(null);

const usePlayRecording = () => {
  const state = useContext(PlayRecordingContext);

  if (!state) {
    throw new Error("Recording in a Play needs its provider.");
  }

  return state;
};

/*
 * What a Play's Record shares across the Play, held by its shell: the
 * milestone just recorded, whose stamp slaps once on Overview's next
 * objective. Overview's button and the phone's + record through it, so
 * both write the same moment and the same toast with Undo.
 */
export const PlayRecordingProvider = ({
  children,
  playId,
}: {
  children: ReactNode;
  playId: string;
}) => {
  const record = useRecordMilestone(playId);
  const pathname = usePathname();
  const [slappingMilestoneId, setSlappingMilestoneId] = useState<number | null>(
    null,
  );
  const [seenPathname, setSeenPathname] = useState(pathname);

  /*
   * "Just recorded" lasts only on the page it was recorded from: Overview
   * opened later shows its objective as it stands, even if Story cleared it
   * meanwhile.
   */
  if (seenPathname !== pathname) {
    setSeenPathname(pathname);
    setSlappingMilestoneId(null);
  }
  const value = useMemo(
    () => ({
      endSlap: () => setSlappingMilestoneId(null),
      record,
      slappingMilestoneId,
      startSlap: setSlappingMilestoneId,
    }),
    [record, slappingMilestoneId],
  );

  return (
    <PlayRecordingContext.Provider value={value}>
      {children}
    </PlayRecordingContext.Provider>
  );
};

/* The milestone recorded a moment ago, for the next objective's hand-over. */
export const usePlayJustRecorded = () => usePlayRecording().slappingMilestoneId;

/*
 * Ends "just recorded": for a milestone cleared on the page it was recorded
 * from (its sheet over Overview), so it reads as the next objective again
 * and not as a badge just stamped.
 */
export const useEndPlayJustRecorded = () => usePlayRecording().endSlap;

/*
 * Records a milestone at once, as Story's Record does, from anywhere in the
 * Play outside Story: it shows straight away while it saves, the toast
 * offers Undo, and on Overview the next objective's stamp slaps when it is
 * the one recorded.
 */
export const useRecordMilestoneInstantly = () => {
  const { endSlap, record, startSlap } = usePlayRecording();
  const { recordInstant } = record;

  return useCallback(
    (
      milestone: RecordableMilestone,
      options: Omit<InstantRecordOptions, "onChange">,
    ) =>
      recordInstant(milestone, {
        ...options,
        onChange: (_milestoneIds, recorded) =>
          recorded ? startSlap(milestone.id) : endSlap(),
      }),
    [endSlap, recordInstant, startSlap],
  );
};

/*
 * Records the next objective at once: its stamp slaps and the toast shows
 * straight away while it saves, as Story's Record does.
 */
export const useRecordNextObjective = () => {
  const { record } = usePlayRecording();
  const recordInstantly = useRecordMilestoneInstantly();
  const recordNext = useCallback(
    (objective: NextObjectiveRecord) =>
      recordInstantly(
        { id: objective.id, name: objective.name },
        {
          earlierMilestoneIds: [],
          includeTeam: false,
          keepsSnapshot: objective.keepsSnapshot,
          toastMessage: objective.toastMessage,
        },
      ),
    [recordInstantly],
  );

  return { isPending: record.isPending, recordNext };
};

/* The page's main button: records the milestone where you are. */
export const PlayRecordButton = ({
  className,
  decisionOptionId = null,
  label,
  milestoneId,
  milestoneName,
  nextObjective,
  phoneLabel,
  toastMessage,
}: {
  className?: string;
  decisionOptionId?: number | null;
  /* Defaults to "Record {name}". */
  label?: string;
  milestoneId: number;
  milestoneName: string;
  /* The next objective, recorded at once (`useRecordNextObjective`). */
  nextObjective?: NextObjectiveRecord;
  /* The short word phones show in place of the label (`RecordMilestoneButton`). */
  phoneLabel?: string;
  toastMessage?: string;
}) => {
  const { record, startSlap } = usePlayRecording();
  const { recordNext } = useRecordNextObjective();
  const isSaving =
    record.isPending && record.pendingMilestoneId === milestoneId;

  return (
    <RecordMilestoneButton
      disabled={record.isPending}
      pending={isSaving}
      className={className}
      label={label ?? `Record ${milestoneName}`}
      phoneLabel={phoneLabel}
      onClick={() =>
        nextObjective
          ? recordNext(nextObjective)
          : record.record(
              { id: milestoneId, name: milestoneName },
              { decisionOptionId, onRecorded: startSlap, toastMessage },
            )
      }
    />
  );
};
