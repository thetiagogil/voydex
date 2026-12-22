"use client";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";

/*
 * A Plan that Plays follow opens locked: the first edit asks here, saying
 * that what you save changes how each of those Plays compares with it.
 */
export const PlannerUnlockDialog = ({
  followerCount,
  onConfirm,
  onOpenChange,
  open,
}: {
  followerCount: number;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) => (
  <ConfirmDialog
    open={open}
    onOpenChange={onOpenChange}
    tone="default"
    title="Unlock this Plan?"
    description={
      followerCount === 1
        ? "A Play follows it. When you save, that Play compares against the changed Plan."
        : `${followerCount} Plays follow it. When you save, each of them compares against the changed Plan.`
    }
    cancelLabel="Keep it locked"
    icon={<AppIcon icon={appIcons.actions.unlock} inline="start" />}
    confirmLabel="Unlock"
    onConfirm={onConfirm}
  />
);
