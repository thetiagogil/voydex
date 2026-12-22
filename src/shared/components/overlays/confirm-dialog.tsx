"use client";

import { memo, type ReactNode, useState, useTransition } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { Button } from "@/shared/components/ui/button";
import { FieldError } from "@/shared/components/ui/field";

export type ConfirmDialogProps = {
  /* What "no" says: "Keep it", or what stays as it is. */
  cancelLabel?: string;
  /* What the answer touches, listed under the words. */
  children?: ReactNode;
  confirmLabel: string;
  description: ReactNode;
  /* Before the action's words. */
  icon?: ReactNode;
  /*
   * Does it, and the confirm closes. While a promise runs the action waits
   * and the confirm stays; a message it gives back is shown and keeps it open.
   */
  onConfirm: () => Promise<string | null> | void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  title: string;
  /* `danger` where something is lost, `default` for any other question. */
  tone?: "danger" | "default";
};

type ConfirmDialogBodyProps = Omit<ConfirmDialogProps, "onOpenChange"> & {
  error: string | null;
  isPending: boolean;
};

/* Its words stay as they were while it fades out, when the caller's are gone. */
const ConfirmDialogBody = memo(
  ({
    cancelLabel = "Keep it",
    children,
    confirmLabel,
    description,
    error,
    icon,
    isPending,
    onConfirm,
    title,
    tone = "danger",
  }: ConfirmDialogBodyProps) => (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
      </AlertDialogHeader>
      {children}
      {error ? (
        <FieldError className="max-sm:text-center">{error}</FieldError>
      ) : null}
      <AlertDialogFooter>
        <AlertDialogCancel disabled={isPending}>
          {cancelLabel}
        </AlertDialogCancel>
        <Button
          type="button"
          variant={tone === "danger" ? "destructive" : "default"}
          pending={isPending}
          onClick={onConfirm}
        >
          {icon}
          {confirmLabel}
        </Button>
      </AlertDialogFooter>
    </>
  ),
  (_, next) => !next.open,
);
ConfirmDialogBody.displayName = "ConfirmDialogBody";

/*
 * The one confirm: a yes-or-no question before something is lost or changes
 * for more than what you see. Its X, Escape and a tap outside all mean "no",
 * and none of them closes it while the answer is being carried out.
 */
export const ConfirmDialog = ({
  onConfirm,
  onOpenChange,
  open,
  ...words
}: ConfirmDialogProps) => {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startConfirming] = useTransition();

  const change = (next: boolean) => {
    setError(null);
    onOpenChange(next);
  };

  const confirm = () => {
    const answer = onConfirm();

    if (!answer) {
      change(false);
      return;
    }

    startConfirming(async () => {
      const message = await answer;

      if (message) {
        setError(message);
        return;
      }

      change(false);
    });
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) change(next);
      }}
    >
      <AlertDialogContent>
        <ConfirmDialogBody
          {...words}
          error={error}
          isPending={isPending}
          onConfirm={confirm}
          open={open}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
};
