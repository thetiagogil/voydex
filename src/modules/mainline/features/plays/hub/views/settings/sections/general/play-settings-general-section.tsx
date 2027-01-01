"use client";

import { useId, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { TRAINER_NAME_MAX_LENGTH } from "@/config/trainer-name";
import { EditedMark } from "@/shared/components/fields/edited-mark";
import { DatePicker } from "@/shared/components/fields/date-picker";
import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SettingsRow } from "@/shared/components/rows/settings-row";
import { UnsavedChangesFooter } from "@/shared/components/rows/unsaved-changes-footer";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";

import { PlayPlaytimeFields } from "@/modules/mainline/features/plays/hub/components/play-playtime-fields";
import { PlayStatusRadioGroup } from "@/modules/mainline/features/plays/shared/components/play-status-radio-group";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { useSavedValues } from "@/shared/hooks/use-saved-values";
import { useSaving } from "@/shared/hooks/use-saving";
import { updatePlayGeneralSettingsAction } from "../../client/play-settings-actions";
import type { MainlinePlaySettingsData } from "../../types";
import type { PlayGeneralSettingsInput } from "@/modules/mainline/features/plays/shared/utils/play-general-settings";

const toFormValues = (
  general: MainlinePlaySettingsData["general"],
): PlayGeneralSettingsInput => ({
  name: general.name,
  playtimeHours:
    general.playtimeMinutes === null
      ? ""
      : String(Math.floor(general.playtimeMinutes / 60)),
  playtimeMinutes:
    general.playtimeMinutes === null
      ? ""
      : String(general.playtimeMinutes % 60),
  startedOn: general.startedOn ?? "",
  statusId: general.statusId,
  trainerName: general.trainerName ?? "",
});

/* A field's label, with the Edited mark once it changed. */
const SettingsFieldLabel = ({
  children,
  edited,
  htmlFor,
}: {
  children: ReactNode;
  edited: boolean;
  htmlFor?: string;
}) => (
  <FieldLabel htmlFor={htmlFor} className="copy-label text-ink-2">
    <EditedMark edited={edited}>{children}</EditedMark>
  </FieldLabel>
);

/*
 * General (v3 `settings` first card): the Play's name, trainer, start day,
 * playtime and status. Unsaved changes show in the card's footer.
 */
export const PlaySettingsGeneralSection = ({
  data,
  playId,
}: {
  data: MainlinePlaySettingsData;
  playId: string;
}) => {
  const id = useId();
  const isPhone = useIsMobile();
  const { saved, setSaved, setValues, values } = useSavedValues(
    toFormValues(data.general),
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useSaving();
  const edited = (key: keyof PlayGeneralSettingsInput) =>
    values[key] !== saved[key];
  const isDirty = (
    Object.keys(saved) as (keyof PlayGeneralSettingsInput)[]
  ).some(edited);
  const playtimeEdited = edited("playtimeHours") || edited("playtimeMinutes");

  const change = <TKey extends keyof PlayGeneralSettingsInput>(
    key: TKey,
    value: PlayGeneralSettingsInput[TKey],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const save = () => {
    void startSaving(async () => {
      const result = await updatePlayGeneralSettingsAction({
        input: values,
        playId,
      });

      if (result.status === "error") {
        setError(result.message);
        return;
      }

      setSaved(values);
      setError(null);
      toast.success(result.message);
    });
  };

  return (
    <DetailSectionCard id="general" title="General">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <SettingsFieldLabel htmlFor={`${id}-name`} edited={edited("name")}>
              Play name
            </SettingsFieldLabel>
            <Input
              id={`${id}-name`}
              required
              maxLength={200}
              value={values.name}
              onChange={(event) => change("name", event.target.value)}
            />
          </Field>
          <Field>
            <SettingsFieldLabel
              htmlFor={`${id}-trainer`}
              edited={edited("trainerName")}
            >
              Trainer name
            </SettingsFieldLabel>
            <Input
              id={`${id}-trainer`}
              maxLength={TRAINER_NAME_MAX_LENGTH}
              value={values.trainerName}
              placeholder="Not recorded"
              onChange={(event) => change("trainerName", event.target.value)}
            />
          </Field>
          <Field>
            <SettingsFieldLabel
              htmlFor={`${id}-started`}
              edited={edited("startedOn")}
            >
              Started on
            </SettingsFieldLabel>
            <DatePicker
              id={`${id}-started`}
              label="Started on"
              value={values.startedOn}
              onValueChange={(day) => change("startedOn", day)}
            />
          </Field>
          <Field role="group" aria-labelledby={`${id}-playtime`}>
            <SettingsFieldLabel edited={playtimeEdited}>
              <span id={`${id}-playtime`}>Playtime</span>
            </SettingsFieldLabel>
            <PlayPlaytimeFields
              hours={values.playtimeHours}
              minutes={values.playtimeMinutes}
              onHoursChange={(value) => change("playtimeHours", value)}
              onMinutesChange={(value) => change("playtimeMinutes", value)}
            />
          </Field>
        </div>

        <SettingsRow
          className="mt-4"
          title={
            <>
              <EditedMark edited={edited("statusId")}>Status</EditedMark>
            </>
          }
          titleId={`${id}-status`}
          description="Where this Play stands. Status changes join its History."
        >
          {/* Five side by side don't fit a phone, so there it's a row each. */}
          {isPhone ? (
            <PlayStatusRadioGroup
              aria-labelledby={`${id}-status`}
              statuses={data.statuses}
              value={values.statusId}
              onValueChange={(statusId) => change("statusId", statusId)}
            />
          ) : (
            <SegmentedControl
              ariaLabel="Status"
              variant="segment"
              value={String(values.statusId)}
              onValueChange={(value) => change("statusId", Number(value))}
              options={data.statuses.map((status) => ({
                label: status.name,
                value: String(status.id),
              }))}
            />
          )}
        </SettingsRow>

        {error ? <FieldError className="mt-3">{error}</FieldError> : null}

        {isDirty ? (
          <UnsavedChangesFooter
            isSaving={isSaving}
            onCancel={() => {
              setValues(saved);
              setError(null);
            }}
          />
        ) : null}
      </form>
    </DetailSectionCard>
  );
};
