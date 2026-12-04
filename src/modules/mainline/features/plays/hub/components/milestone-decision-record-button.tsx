"use client";

import { useState } from "react";
import { toast } from "sonner";

import type { MainlinePlayOverviewData } from "@/modules/mainline/features/plays/hub/types";
import { StoryMilestoneEditor } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/sections/detail/story-milestone-editor";
import { RecordMilestoneButton } from "@/modules/mainline/features/plays/shared/components/record-milestone-button";

type DecisionMilestone = NonNullable<
  MainlinePlayOverviewData["nextDecisionMilestone"]
>;

/*
 * Story's record form for a choice milestone (Choose Starter), opened
 * outside Story: by its button below, or by the phone's +.
 */
export const MilestoneDecisionRecordSheet = ({
  milestone,
  onOpenChange,
  open,
  playId,
}: {
  milestone: DecisionMilestone;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  playId: string;
}) => (
  <StoryMilestoneEditor
    intent="complete"
    milestone={milestone}
    onOpenChange={onOpenChange}
    onSaved={() => {
      onOpenChange(false);
      toast.success(`${milestone.name} recorded`);
    }}
    open={open}
    playId={playId}
  />
);

/*
 * The main button for a choice milestone (Choose Starter) outside Story: it
 * opens Story's record form right where you are, so the choice is made
 * without leaving the page.
 */
export const MilestoneDecisionRecordButton = ({
  milestone,
  phoneLabel,
  playId,
}: {
  milestone: DecisionMilestone;
  /* The short word phones show in place of the label (`RecordMilestoneButton`). */
  phoneLabel?: string;
  playId: string;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <RecordMilestoneButton
        label={`Record ${milestone.name}`}
        phoneLabel={phoneLabel}
        onClick={() => setOpen(true)}
      />
      <MilestoneDecisionRecordSheet
        milestone={milestone}
        onOpenChange={setOpen}
        open={open}
        playId={playId}
      />
    </>
  );
};
