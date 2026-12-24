"use client";

import { type ReactNode, useActionState, useRef, useState } from "react";
import { toast } from "sonner";

import type { AccountFormState } from "@/features/settings/client/account-changes";
import { SETTINGS_ACTION_CLASS_NAME } from "@/features/settings/components/settings-action";
import { NeedsInternet } from "@/shared/components/page/needs-internet";
import { Button } from "@/shared/components/ui/button";
import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { DialogClose, DialogDescription } from "@/shared/components/ui/dialog";

type AccountFormDialogProps = {
  action: (
    previousState: AccountFormState,
    formData: FormData,
  ) => Promise<AccountFormState>;
  /* What "no" says; "Cancel" unless told otherwise. */
  cancelLabel?: string;
  /* Above the field, such as how to keep a copy. */
  children?: ReactNode;
  /* Under the title, or first in the body where it says what is lost. */
  description: ReactNode;
  /* The one field, given the error to show under it and whether it is invalid. */
  field: (error: string | null) => ReactNode;
  submitLabel: string;
  title: string;
  /*
   * `danger` where something is lost for good: both buttons are the delete
   * button, and the dialog can't be closed while it is being done.
   */
  tone?: "danger" | "default";
  triggerLabel: string;
};

const initialState: AccountFormState = { message: null, status: "idle" };

/*
 * An account change that needs one field (Change email, Change password,
 * Delete account): a
 * flat button opens a dialog with the field. The error stays under the
 * field; once it works the dialog closes and a toast says what happens next.
 * Both talk to the account, so offline the button is switched off and says
 * why; the dialog stays open if the connection drops while you type, and
 * only its Send waits for the connection.
 */
export const AccountFormDialog = ({
  action,
  cancelLabel = "Cancel",
  children,
  description,
  field,
  submitLabel,
  title,
  tone = "default",
  triggerLabel,
}: AccountFormDialogProps) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [, formAction, isPending] = useActionState(
    async (previousState: AccountFormState, formData: FormData) => {
      const result = await action(previousState, formData);

      if (result.status === "success") {
        setError(null);
        setOpen(false);
        toast.success(result.message);
      } else {
        setError(result.message);
      }

      return result;
    },
    initialState,
  );

  const isDanger = tone === "danger";

  return (
    <>
      <NeedsInternet>
        {(offline) => (
          <Button
            ref={triggerRef}
            variant={isDanger ? "destructive" : "secondary"}
            className={SETTINGS_ACTION_CLASS_NAME}
            disabled={offline}
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
          >
            {triggerLabel}
          </Button>
        )}
      </NeedsInternet>
      <OverlayDialog
        open={open}
        role={isDanger ? "alertdialog" : undefined}
        onOpenChange={(nextOpen) => {
          if (isDanger && isPending) return;

          setOpen(nextOpen);
          if (!nextOpen) {
            setError(null);
          }
        }}
        finalFocus={triggerRef}
        title={title}
        description={isDanger ? undefined : description}
        initialFocus
        form={{ action: formAction }}
        footer={
          <>
            <DialogClose
              render={
                <Button variant="secondary" disabled={isDanger && isPending} />
              }
            >
              {cancelLabel}
            </DialogClose>
            <NeedsInternet>
              {(offline) => (
                <Button
                  type="submit"
                  variant={isDanger ? "destructive" : "default"}
                  disabled={offline}
                  pending={isPending}
                >
                  {submitLabel}
                </Button>
              )}
            </NeedsInternet>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          {isDanger ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
          {children}
          {field(error)}
        </div>
      </OverlayDialog>
    </>
  );
};
