"use client";

import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";

/*
 * Asks before taking a planned Pokémon off the team when you filled in its
 * build (moves, ability, item, nature or notes); one just added goes
 * at once, with Undo in the toast.
 */
export const PlannerRemoveDialog = ({
  name,
  onConfirm,
  onOpenChange,
  open,
}: {
  name: string;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) => (
  <ConfirmDialog
    open={open}
    onOpenChange={onOpenChange}
    title={`Remove ${name}?`}
    description="Its build goes with it: moves, ability, item, nature and notes."
    confirmLabel={`Remove ${name}`}
    onConfirm={onConfirm}
  />
);
