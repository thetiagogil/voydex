"use client";

import { useId, useState, type ComponentProps } from "react";
import { toast } from "sonner";

import { tourTarget } from "@/config/tour";
import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { addMainlinePlayNoteAction } from "@/modules/mainline/features/plays/hub/client/play-note-action";
import { playNoteMaxLength } from "@/modules/mainline/features/plays/hub/utils/play-note-text";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { Button } from "@/shared/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/shared/components/ui/field";
import { Textarea } from "@/shared/components/ui/textarea";

type AddNoteDialogProps = {
  className?: string;
  /*
   * Opened from elsewhere (the phone's + menu) instead of its own button:
   * the dialog alone, its open state the caller's.
   */
  control?: { onOpenChange: (open: boolean) => void; open: boolean };
  /* A round pencil that names itself in a tip, beside a phone's main button. */
  iconOnly?: boolean;
  playId: string;
  size?: ComponentProps<typeof Button>["size"];
};

/*
 * "Add a note" (v3's History head and Overview's objective card): a quiet
 * secondary button that opens one field. The note joins History at once.
 */
export const AddNoteDialog = ({
  className,
  control,
  iconOnly = false,
  playId,
  size = "default",
}: AddNoteDialogProps) => {
  const fieldId = useId();
  const [ownOpen, setOwnOpen] = useState(false);
  const open = control ? control.open : ownOpen;
  const setOpen = control ? control.onOpenChange : setOwnOpen;
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  /*
   * Its own state, not a transition's: a transition also waits for History
   * to be read again, and a note written meanwhile couldn't be saved.
   */
  const [isSaving, setIsSaving] = useState(false);

  const changeOpen = (nextOpen: boolean) => {
    if (isSaving) {
      return;
    }

    setOpen(nextOpen);

    if (!nextOpen) {
      setText("");
      setError(null);
    }
  };

  const save = async () => {
    setIsSaving(true);
    const result = await addMainlinePlayNoteAction({ playId, text });

    setIsSaving(false);

    if (result.status === "error") {
      setError(result.message);
      return;
    }

    setOpen(false);
    setText("");
    setError(null);
    toast.success(result.message);
  };

  return (
    <>
      {control ? null : iconOnly ? (
        <IconTip
          label="Add a note"
          trigger={
            <Button
              type="button"
              variant="secondary"
              size="icon"
              aria-label="Add a note"
              className={className}
              onClick={() => setOpen(true)}
            >
              <AppIcon icon={appIcons.actions.edit} />
            </Button>
          }
        />
      ) : (
        <Button
          type="button"
          variant="secondary"
          size={size}
          className={className}
          {...tourTarget("history-note")}
          onClick={() => setOpen(true)}
        >
          <AppIcon icon={appIcons.actions.edit} inline="start" />
          Add a note
        </Button>
      )}
      <OverlayDialog
        open={open}
        onOpenChange={changeOpen}
        title="Add a note"
        description="It joins this Play's History, dated today."
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={isSaving}
              onClick={() => changeOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form={`${fieldId}-form`}
              disabled={!text.trim()}
              pending={isSaving}
            >
              Save note
            </Button>
          </>
        }
      >
        <form
          id={`${fieldId}-form`}
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <Field data-invalid={error ? true : undefined}>
            <FieldLabel htmlFor={fieldId}>Note</FieldLabel>
            <Textarea
              id={fieldId}
              size="lg"
              maxLength={playNoteMaxLength}
              value={text}
              aria-invalid={error ? true : undefined}
              onChange={(event) => {
                setText(event.target.value);
                setError(null);
              }}
              placeholder="What happened, or what to remember"
            />
            {error ? (
              <FieldError>{error}</FieldError>
            ) : (
              <FieldDescription>
                The first line is what History shows.
              </FieldDescription>
            )}
          </Field>
        </form>
      </OverlayDialog>
    </>
  );
};
