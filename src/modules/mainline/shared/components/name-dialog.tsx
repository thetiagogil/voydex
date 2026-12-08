"use client";

import { useId, useState, useTransition } from "react";

import { Button } from "@/shared/components/ui/button";
import { OverlayDialog } from "@/shared/components/overlay-dialog";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Spinner } from "@/shared/components/ui/spinner";

/*
 * A Plan's or a Play's name, in one dialog: Save Plan asks for it on a new
 * Plan, and Rename changes either. Nothing changes until its button.
 */
export const NameDialog = ({
  description,
  initialName,
  label,
  onOpenChange,
  onSubmit,
  open,
  placeholder,
  submitLabel,
  title,
}: {
  description?: string;
  initialName: string;
  /* What the field names: "Plan name" or "Play name". */
  label: string;
  onOpenChange: (open: boolean) => void;
  /* Saves the name; a message keeps the dialog open and shows it. */
  onSubmit: (name: string) => Promise<string | null>;
  open: boolean;
  placeholder?: string;
  submitLabel: string;
  title: string;
}) => {
  const nameId = useId();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  const submit = () =>
    startSaving(async () => {
      const message = await onSubmit(name.trim());

      if (message) {
        setError(message);
        return;
      }

      onOpenChange(false);
    });

  return (
    <OverlayDialog
      open={open}
      onOpenChange={(next) => {
        if (isSaving) return;

        setError(null);
        onOpenChange(next);
      }}
      title={title}
      description={description ?? undefined}
      initialFocus
      form={{
        onSubmit: (event) => {
          event.preventDefault();

          if (name.trim()) submit();
        },
      }}
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            disabled={isSaving}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSaving || !name.trim()}
            aria-busy={isSaving}
          >
            {isSaving ? <Spinner data-icon="inline-start" /> : null}
            {submitLabel}
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <Field>
          <FieldLabel htmlFor={nameId}>{label}</FieldLabel>
          <Input
            id={nameId}
            autoFocus
            autoComplete="off"
            maxLength={200}
            placeholder={placeholder}
            value={name}
            onChange={(event) => {
              setName(event.currentTarget.value);
              setError(null);
            }}
          />
        </Field>
        {error ? <FieldError>{error}</FieldError> : null}
      </div>
    </OverlayDialog>
  );
};
