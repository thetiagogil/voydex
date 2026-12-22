"use client";

import { getLibraryDeleteNote } from "@/modules/mainline/features/library/data/library-model";
import type { LibraryUsage } from "@/modules/mainline/features/library/types";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";

/*
 * Deleting a rule or tag for good: it says how many Plays let it go,
 * and that it can't be undone.
 */
export const LibraryDeleteDialog = ({
  name,
  noun,
  onConfirm,
  onOpenChange,
  open,
  usage,
}: {
  name: string;
  /* "rule" or "tag". */
  noun: string;
  /* Deletes it; a message keeps the dialog open and shows it. */
  onConfirm: () => Promise<string | null>;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  usage: LibraryUsage;
}) => {
  const note = getLibraryDeleteNote(usage);

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Delete ${name}?`}
      description={`${note ? `${note} ` : ""}This can't be undone.`}
      confirmLabel={`Delete ${noun}`}
      onConfirm={onConfirm}
    />
  );
};
