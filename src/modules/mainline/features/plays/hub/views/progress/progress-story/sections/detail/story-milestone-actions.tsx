"use client";

import { useState } from "react";

import { tourTarget } from "@/config/tour";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { Button } from "@/shared/components/ui/button";
import { ButtonGroup } from "@/shared/components/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { cn } from "@/shared/utils/cn";
import { RecordMilestoneButton } from "@/modules/mainline/features/plays/shared/components/record-milestone-button";

import type { StoryMilestone } from "../../types";
import type { StoryMilestoneChoice } from "../../utils/story-milestone-choice";
import {
  hasRecordedStoryMilestoneDecision,
  hasRecordedStoryMilestoneNote,
  hasRecordedStoryMilestoneSnapshot,
} from "../../utils/story-milestone-recording";

/*
 * A milestone still ahead offers the main button to record it, the same
 * size for every milestone. In a linear story it also records the required
 * milestones before it still open, so there it is a quiet button that asks
 * first and says how many (only your next step has the red one); the round
 * arrow beside it offers "Record with your team" and, when there are some,
 * "Record only this one".
 * A recorded one keeps its extras behind one quiet Edit menu: the note,
 * the team snapshot, the decision, and marking it incomplete. Adding wears
 * a plus, updating the pencil. Beside the route they sit in the panel's
 * head, across from the milestone's name, so Record says just "Record"
 * there (#547); in the sheet a phone or tablet opens they fill its foot.
 * On your next step's own row in the list there is only the quick way to
 * record, a round check: the other ways wait in the opened step.
 */
export const StoryMilestoneActions = ({
  className,
  inHead = false,
  milestone,
  onAction,
  onRow = false,
  saving = false,
}: {
  className?: string;
  /* In the panel's head, beside the milestone's name. */
  inHead?: boolean;
  milestone: StoryMilestone;
  onAction: (choice: StoryMilestoneChoice) => void;
  /* On its row in the list: the check alone, to record it at once. */
  onRow?: boolean;
  /* Its Record is being saved. */
  saving?: boolean;
}) => {
  /* The way to record waiting for a yes, where it records the ones before it too. */
  const [asking, setAsking] = useState<StoryMilestoneChoice | null>(null);

  if (!milestone.isCompleted) {
    const keepsTeam = milestone.snapshotPolicySlug !== "none";
    const earlierCount = milestone.earlierToRecord.length;
    const total = earlierCount + 1;
    /* Recording many asks first. A choice's own form asks there, with its tick. */
    const record = (choice: "complete" | "complete-with-team") =>
      earlierCount && !milestone.decisionOptions.length
        ? setAsking(choice)
        : onAction(choice);
    const confirm = (
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => {
          if (!open) {
            setAsking(null);
          }
        }}
        tone="default"
        title={`Record ${total} milestones?`}
        description={`${milestone.name} and the ${earlierCount === 1 ? "one" : earlierCount} before it will be recorded.`}
        cancelLabel="Cancel"
        confirmLabel={`Record ${total}`}
        icon={<AppIcon icon={appIcons.status.active} />}
        onConfirm={() => {
          if (asking) {
            onAction(asking);
          }
        }}
      />
    );

    if (onRow) {
      return (
        <>
          <RecordMilestoneButton
            iconOnly
            {...tourTarget("story-record")}
            disabled={!milestone.isAvailable}
            pending={saving}
            quiet={earlierCount > 0}
            onClick={() => record("complete")}
            label={`Record ${milestone.name}`}
            className={cn("shrink-0", className)}
          />
          {confirm}
        </>
      );
    }

    /*
     * The main button. It hugs its words in the panel's head, and fills the
     * row in the sheet a phone or tablet opens. Where there is another way
     * to record it, its arrow offers them (as the Planner's Random team
     * offers its other ways).
     */
    return (
      <ButtonGroup
        aria-label={`Record ${milestone.name}`}
        {...(inHead ? tourTarget("story-record") : null)}
        className={cn(inHead ? "shrink-0" : "w-full min-w-0", className)}
      >
        <RecordMilestoneButton
          disabled={!milestone.isAvailable}
          pending={saving}
          quiet={earlierCount > 0}
          onClick={() => record("complete")}
          label={inHead ? "Record" : `Record ${milestone.name}`}
          aria-label={inHead ? `Record ${milestone.name}` : undefined}
          className={inHead ? undefined : "min-w-0 flex-1 sm:whitespace-normal"}
        />
        {keepsTeam || earlierCount ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  size="icon"
                  variant={earlierCount ? "secondary" : "default"}
                  disabled={!milestone.isAvailable}
                  aria-label="More ways to record"
                />
              }
            >
              <AppIcon icon={appIcons.actions.expand} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-auto min-w-60">
              <DropdownMenuItem onClick={() => record("complete")}>
                <AppIcon icon={appIcons.product.completion} />
                Record
              </DropdownMenuItem>
              {keepsTeam ? (
                <DropdownMenuItem onClick={() => record("complete-with-team")}>
                  <AppIcon icon={appIcons.product.teamSnapshot} />
                  Record with your team
                </DropdownMenuItem>
              ) : null}
              {earlierCount ? (
                <DropdownMenuItem onClick={() => onAction("complete-only")}>
                  <AppIcon icon={appIcons.product.milestone} />
                  Record only this one
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
        {confirm}
      </ButtonGroup>
    );
  }

  const hasNote = hasRecordedStoryMilestoneNote(milestone);
  const hasSnapshot = hasRecordedStoryMilestoneSnapshot(milestone);
  const hasDecision = hasRecordedStoryMilestoneDecision(milestone);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="secondary"
            className={cn(inHead ? "shrink-0" : "w-full", className)}
          />
        }
      >
        <AppIcon icon={appIcons.actions.edit} inline="start" />
        Edit
        <AppIcon icon={appIcons.actions.expand} inline="end" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={inHead ? "end" : "start"}
        className="w-auto min-w-56"
      >
        <DropdownMenuItem onClick={() => onAction("note")}>
          <AppIcon
            icon={hasNote ? appIcons.actions.edit : appIcons.actions.create}
          />
          {hasNote ? "Update note" : "Add note"}
        </DropdownMenuItem>
        {milestone.snapshotPolicySlug !== "none" ? (
          <DropdownMenuItem onClick={() => onAction("story-moment")}>
            <AppIcon icon={appIcons.product.team} />
            {hasSnapshot ? "Update team snapshot" : "Record team snapshot"}
          </DropdownMenuItem>
        ) : null}
        {milestone.decisionOptions.length ? (
          <DropdownMenuItem onClick={() => onAction("decision")}>
            <AppIcon
              icon={
                hasDecision ? appIcons.actions.edit : appIcons.actions.create
              }
            />
            {hasDecision ? "Update decision" : "Add decision"}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => onAction("incomplete")}
        >
          <AppIcon icon={appIcons.actions.retry} />
          Mark incomplete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
