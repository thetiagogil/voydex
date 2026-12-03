"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { playPageReads } from "@/modules/mainline/features/plays/hub/client/play-page-reads";
import {
  useEndPlayJustRecorded,
  useRecordMilestoneInstantly,
} from "@/modules/mainline/features/plays/hub/client/play-recording";
import type { StoryMilestoneActionIntent } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/client/story-milestone-action";
import { groupStoryBattlesByMilestone } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/data/story-matchups-model";
import { buildStoryProgressModel } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/data/story-progress-model";
import { StoryDetail } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/sections/detail/story-detail";
import { StoryMilestoneEditor } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/sections/detail/story-milestone-editor";
import type { StoryMilestone } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/types";
import {
  getStoryMilestoneChoiceStep,
  type StoryMilestoneChoice,
} from "@/modules/mainline/features/plays/hub/views/progress/progress-story/utils/story-milestone-choice";
import { useLocalPageData } from "@/modules/mainline/shared/client/use-local-page-data";

/*
 * A Story milestone's sheet, opened outside Story: a stamp on Overview
 * opens its badge here, over the page, so closing it leaves you where you
 * were. It is Story's own sheet (what the milestone asks, its battles, what
 * was recorded with it) and does what Story's does: Record is one tap with
 * Undo, and a choice or an edit opens Story's form. It reads the Play's
 * Story, which the Play keeps ready, so render it only once it is asked
 * for, inside a `Suspense`.
 */
export const StoryMilestoneSheet = ({
  milestoneId,
  onOpenChange,
  open,
  playId,
  returnTo,
}: {
  milestoneId: number | null;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  playId: string;
  /* Where focus goes back to: what opened it. */
  returnTo: () => HTMLElement | null;
}) => {
  const { key, read } = playPageReads(playId).story;
  const data = useLocalPageData(key, read);
  const model = useMemo(
    () => buildStoryProgressModel(data.story),
    [data.story],
  );
  const battlesByMilestone = useMemo(
    () => groupStoryBattlesByMilestone(data.matchups),
    [data.matchups],
  );
  const recordInstantly = useRecordMilestoneInstantly();
  const endJustRecorded = useEndPlayJustRecorded();
  const [editor, setEditor] = useState<{
    intent: StoryMilestoneActionIntent;
    recordsEarlier: boolean;
    recordsTeam: boolean;
  }>({ intent: "complete", recordsEarlier: true, recordsTeam: false });
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const scope =
    model.scopes.find((candidate) =>
      candidate.sections.some((section) =>
        section.milestones.some((milestone) => milestone.id === milestoneId),
      ),
    ) ?? null;
  const section =
    scope?.sections.find((candidate) =>
      candidate.milestones.some((milestone) => milestone.id === milestoneId),
    ) ?? null;
  const milestone =
    section?.milestones.find((candidate) => candidate.id === milestoneId) ??
    null;

  if (!scope || !section || !milestone) {
    return null;
  }

  const act = (target: StoryMilestone, choice: StoryMilestoneChoice) => {
    const step = getStoryMilestoneChoiceStep(target, choice, scope);

    onOpenChange(false);

    if (step.kind === "instant") {
      recordInstantly(
        { id: target.id, name: target.name },
        {
          earlierMilestoneIds: step.earlierMilestoneIds,
          includeTeam: step.includeTeam,
          keepsSnapshot: step.keepsSnapshot,
          toastMessage: step.toastMessage,
        },
      );
      return;
    }

    setEditor({
      intent: step.intent,
      recordsEarlier: step.recordsEarlier,
      recordsTeam: step.recordsTeam,
    });
    setIsEditorOpen(true);
  };

  return (
    <>
      <StoryDetail
        /* Its battles at its own place, as Story's sheet shows them. */
        battles={(battlesByMilestone.get(milestone.id) ?? []).filter(
          (battle) =>
            battle.placeId === null || battle.placeId === milestone.place?.id,
        )}
        chapterName={section.name}
        layout="sheet"
        onAction={act}
        onOpenChange={onOpenChange}
        open={open}
        returnTo={returnTo}
        returnsFocus={!isEditorOpen}
        scope={scope}
        target={{ kind: "milestone", milestone }}
      />
      <StoryMilestoneEditor
        intent={editor.intent}
        milestone={milestone}
        onOpenChange={setIsEditorOpen}
        onSaved={(message) => {
          setIsEditorOpen(false);

          /* Cleared right after it was recorded here: no stamp to show. */
          if (editor.intent === "incomplete") {
            endJustRecorded();
          }

          if (editor.intent === "complete") {
            toast.success(message ?? `${milestone.name} recorded`);
          } else if (message) {
            toast.success(message);
          }
        }}
        open={isEditorOpen}
        playId={playId}
        recordsEarlier={editor.recordsEarlier}
        recordsTeam={editor.recordsTeam}
        returnTo={returnTo}
      />
    </>
  );
};
