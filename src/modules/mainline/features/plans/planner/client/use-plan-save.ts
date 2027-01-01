"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import {
  takePlanSwitchHandoff,
  writePlanSwitchHandoff,
} from "@/modules/mainline/features/plans/planner/client/plan-switch-handoff";
import { clearPlanDraft } from "@/modules/mainline/features/plans/planner/client/use-plan-draft";
import { savePlanAction } from "@/modules/mainline/features/plans/planner/client/save-plan-action";
import { untitledPlanName } from "@/modules/mainline/features/plans/planner/utils/plan-save-input";
import type { PlanMember } from "@/modules/mainline/features/plans/types";
import { useSaving } from "@/shared/hooks/use-saving";

type PlanContents = {
  expansions: number[];
  members: PlanMember[];
  name: string;
  /* The version, by its game's slug; null for either. */
  versionGameSlug: string | null;
  versionGroupSlug: string;
};

/* What Save changes: the team, its game and version. The name changes on its
 * own, through Rename. */
const toSnapshot = ({
  expansions,
  members,
  versionGameSlug,
  versionGroupSlug,
}: PlanContents) =>
  JSON.stringify({
    expansions: expansions.toSorted(),
    members,
    versionGameSlug,
    versionGroupSlug,
  });

/*
 * Saving a Plan from the Planner: a new Plan asks for its name first
 * (`isDetailsOpen`) and opens at its own address once
 * saved; Save changes only wakes up for a change to the team, including
 * opening the Plan in another version group.
 */
export const usePlanSave = ({
  contents,
  embedded = false,
  onSavedRead,
  planId,
  savedAt,
  savedContents,
  trainerId,
}: {
  contents: PlanContents;
  /* A page hosts the Planner: the saved Plan opens as a step forward, so Back returns. */
  embedded?: boolean;
  /*
   * The saved Plan changed and was read again, called while drawing: show
   * it. `keepsTeam` when the team has changes that aren't saved yet.
   */
  onSavedRead: (keepsTeam: boolean) => void;
  /* Null for a new Plan. */
  planId: string | null;
  /* When the Plan read was last saved; null for a new Plan. */
  savedAt: string | null;
  /* What was last saved; null for a new Plan. */
  savedContents: PlanContents | null;
  trainerId: string;
}) => {
  const router = useRouter();
  /* Until the page is drawn with it: a new Plan then has its own address. */
  const [isPending, startTransition] = useTransition();
  /* Only the save itself, so a saved Plan's next change can be saved at once. */
  const [isWriting, startWriting] = useSaving();
  const isSaving = isWriting || (planId === null && isPending);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    savedContents ? toSnapshot(savedContents) : null,
  );
  const snapshot = toSnapshot(contents);
  const isDirty = savedSnapshot === null || savedSnapshot !== snapshot;
  const [readAt, setReadAt] = useState(savedAt);

  /* You may have picked on since the save, before the page read it. */
  if (savedAt !== readAt) {
    setReadAt(savedAt);
    if (savedContents) setSavedSnapshot(toSnapshot(savedContents));
    onSavedRead(isDirty);
  }

  /* The address a new Plan just got, until the page there opens. */
  const [createdPlanId, setCreatedPlanId] = useState<string | null>(null);

  /* What you pick before it opens goes along, as a game switch's team does. */
  useEffect(() => {
    if (!createdPlanId) return;

    clearPlanDraft(trainerId);

    if (isDirty) {
      writePlanSwitchHandoff(createdPlanId, contents.versionGroupSlug, {
        members: contents.members,
        name: contents.name,
        versionGameSlug: contents.versionGameSlug,
      });
    } else {
      takePlanSwitchHandoff(createdPlanId, contents.versionGroupSlug);
    }
    // `snapshot` stands for `contents`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createdPlanId, isDirty, snapshot, trainerId]);

  /*
   * Saves the team under a name. Resolves with a message when it fails (the
   * name dialog shows it), else null.
   */
  const saveAs = ({ name: planName }: { name: string }) =>
    new Promise<string | null>((resolve) => {
      const saving = startWriting(async () => {
        const result = await savePlanAction({
          expansionVersionGroupIds: contents.expansions,
          members: contents.members,
          name: planName,
          planId,
          versionGameSlug: contents.versionGameSlug,
          versionGroupSlug: contents.versionGroupSlug,
        });

        if (result.status === "error") {
          toast.error(result.message);
          resolve(result.message);
          return;
        }

        const savedName = planName.trim() || untitledPlanName;

        if (result.created) {
          clearPlanDraft(trainerId);
          setSavedSnapshot(snapshot);
          setCreatedPlanId(result.planId);
          toast.success(`${savedName} saved to Plans`);
          (embedded ? router.push : router.replace)(
            appRoutes.mainlinePlan(result.planId),
          );
          resolve(null);
          return;
        }

        setSavedSnapshot(snapshot);
        toast.success(`${savedName} saved`);
        resolve(null);
      });

      startTransition(() => saving);
    });

  const save = () => {
    if (!planId) {
      setIsDetailsOpen(true);
      return;
    }

    void saveAs({ name: contents.name });
  };

  return { isDetailsOpen, isDirty, isSaving, save, saveAs, setIsDetailsOpen };
};
