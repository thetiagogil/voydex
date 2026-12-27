"use client";

import { useState, type ReactNode } from "react";

import {
  MoveSlotGrid,
  type MoveSlotOption,
} from "@/modules/mainline/shared/components/move-slot-select";
import type {
  PokemonField,
  PokemonFieldValues,
} from "@/modules/mainline/shared/types";
import { typedMetPlaceValue } from "@/modules/mainline/shared/utils/met-place";
import { getPlaceIcon } from "@/modules/mainline/shared/utils/place-icon";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { GenderIcon } from "@/modules/reference/features/pokemon/components/gender-icon";
import { CheckboxCard } from "@/shared/components/choices/checkbox-card";
import { EditedMark } from "@/shared/components/fields/edited-mark";
import { FieldGrid } from "@/shared/components/fields/field-grid";
import {
  SelectControl,
  type SelectControlOption,
} from "@/shared/components/fields/select-control";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Spinner } from "@/shared/components/ui/spinner";
import { Textarea } from "@/shared/components/ui/textarea";

/* The fields a place has, out of all a Pokémon can have; the rest are left out. */
export type PokemonFieldOffers = Partial<Record<PokemonField, boolean>>;

/*
 * What the lists hold. One still missing hasn't loaded: a Plan knows its
 * abilities and natures before its held items and moves.
 */
export type PokemonFieldChoices = {
  abilities?: SelectControlOption[];
  balls?: SelectControlOption[];
  heldItems?: SelectControlOption[];
  /* The game's places, where it is found first; none leaves it typed. */
  metPlaces?: SelectControlOption[];
  moves?: MoveSlotOption[];
  /* False while the game's moves haven't downloaded. */
  movesOnDevice?: boolean;
  natures?: SelectControlOption[];
  teraTypes?: SelectControlOption[];
};

export type PokemonFieldChoicesState =
  | { choices: PokemonFieldChoices; status: "loading" | "ready" }
  | { choices: PokemonFieldChoices; message: string; status: "error" };

/* The empty choice's value in a select; the fields hold "" for it. */
const noneValue = "none";

const notEdited = () => false;

const LabelledField = ({
  children,
  edited,
  htmlFor,
  label,
}: {
  children: ReactNode;
  edited: boolean;
  htmlFor: string;
  label: string;
}) => (
  <Field>
    <FieldLabel htmlFor={htmlFor}>
      <EditedMark edited={edited}>{label}</EditedMark>
    </FieldLabel>
    {children}
  </Field>
);

/*
 * Every fact of a Pokémon you can fill in, the same in every sheet: one on
 * your team, one you add and one you plan. Each place says which fields it
 * has (`offers`: what it can keep and its game records). A field it lacks
 * leaves no gap, as the next one takes its place, and a section with none
 * left goes with its title. The order never changes: who it is, where it
 * sits (`place`), its moves, which change most while you play, its details
 * two to a row and your notes.
 */
export const PokemonFields = ({
  afterMoves,
  change,
  edited = notEdited,
  emptyLabel = "Not recorded",
  emptyMoveLabel,
  focusLevel = false,
  id,
  nicknamePlaceholder,
  notesPlaceholder,
  offers,
  pattern,
  place,
  state,
  teraTypeLocked = false,
  values,
}: {
  /* Under the moves: what a battle form or a Z-Crystal turns them into. */
  afterMoves?: ReactNode;
  change: <TField extends PokemonField>(
    field: TField,
    value: PokemonFieldValues[TField],
  ) => void;
  /* Marks a field that differs from what is saved. */
  edited?: (field: PokemonField) => boolean;
  /* An empty choice: "Not recorded" in a Play, "Any" on a Plan. */
  emptyLabel?: string;
  emptyMoveLabel?: string;
  /* Opens with the level focused: what is left to type once one is picked. */
  focusLevel?: boolean;
  /* The sheet's `useId`, the prefix of every field id. */
  id: string;
  nicknamePlaceholder?: string;
  notesPlaceholder?: string;
  offers: PokemonFieldOffers;
  /* Another field of who it is, before the nickname: its pattern. */
  pattern?: ReactNode;
  /* Where it sits: slots, or the team and the reserve. */
  place?: ReactNode;
  state: PokemonFieldChoicesState;
  /* A form whose Tera Type never changes shows it, not to pick. */
  teraTypeLocked?: boolean;
  values: PokemonFieldValues;
}) => {
  const { choices } = state;
  /* "Somewhere else" is picked and its name not typed yet. */
  const [typesMetPlace, setTypesMetPlace] = useState(false);

  const choiceField = (
    field:
      "abilityId" | "ballItemId" | "heldItemId" | "natureId" | "teraTypeId",
    label: string,
    options: SelectControlOption[] | undefined,
    {
      disabled = false,
      itemKind,
    }: { disabled?: boolean; itemKind?: "ball" | "held" } = {},
  ) =>
    offers[field] && options?.length ? (
      <LabelledField
        key={field}
        edited={edited(field)}
        htmlFor={`${id}-${field}`}
        label={label}
      >
        <SelectControl
          id={`${id}-${field}`}
          ariaLabel={label}
          disabled={disabled}
          placeholder={emptyLabel}
          value={values[field] || noneValue}
          onValueChange={(value) =>
            change(field, value === noneValue ? "" : value)
          }
          options={[
            {
              icon: itemKind ? (
                <ItemIcon kind={itemKind} name={emptyLabel} />
              ) : undefined,
              label: emptyLabel,
              value: noneValue,
            },
            ...options,
          ]}
        />
      </LabelledField>
    ) : null;

  const textField = (
    field: "level" | "metLevel" | "nickname",
    label: string,
    input: Omit<
      React.ComponentProps<typeof Input>,
      "id" | "onChange" | "value"
    >,
  ) =>
    offers[field] ? (
      <LabelledField
        key={field}
        edited={edited(field)}
        htmlFor={`${id}-${field}`}
        label={label}
      >
        <Input
          id={`${id}-${field}`}
          value={values[field]}
          onChange={(event) => change(field, event.target.value)}
          {...input}
        />
      </LabelledField>
    ) : null;

  /* Beside a labelled field it lines up with the control, not the label. */
  const checkField = (
    field: "hasGigantamaxFactor" | "isShiny",
    label: string,
  ) =>
    offers[field] ? (
      <CheckboxCard
        key={field}
        size="compact"
        className="self-end"
        id={`${id}-${field}`}
        title={<EditedMark edited={edited(field)}>{label}</EditedMark>}
        checked={values[field]}
        onCheckedChange={(checked) => change(field, checked === true)}
      />
    ) : null;

  const levelInput = {
    inputMode: "numeric",
    max: 100,
    min: 1,
    placeholder: "Not recorded",
    type: "number",
  } as const;

  const whoFields = [
    pattern,
    textField("nickname", "Nickname", {
      autoComplete: "off",
      maxLength: 100,
      placeholder: nicknamePlaceholder,
    }),
    textField("level", "Level", { ...levelInput, autoFocus: focusLevel }),
    checkField("isShiny", "Shiny"),
    checkField("hasGigantamaxFactor", "Can Gigantamax"),
  ].filter(Boolean);

  const genderOptions = (
    ["unknown", "male", "female", "genderless"] as const
  ).map((gender) => ({
    icon: <GenderIcon gender={gender} />,
    label: {
      female: "Female",
      genderless: "Genderless",
      male: "Male",
      unknown: emptyLabel,
    }[gender],
    value: gender,
  }));

  /*
   * Where it was met: a place of the game picked from the list, or
   * "Somewhere else" and its name typed in a field of its own. Without the
   * game's places it is typed.
   */
  const [metPlaceId, metPlaceName] = values.metLocation;
  const picksMetPlace = Boolean(choices.metPlaces?.length);
  /* Until the places load there is no telling a list from a typed field. */
  const metPlacesLoad = state.status === "loading" && !choices.metPlaces;
  const metPlaceInput = (label: string) => (
    <LabelledField
      key="metLocationName"
      edited={edited("metLocation")}
      htmlFor={`${id}-metLocationName`}
      label={label}
    >
      <Input
        id={`${id}-metLocationName`}
        maxLength={200}
        placeholder={picksMetPlace ? "Such as Poké Transfer" : "Not recorded"}
        value={metPlaceName}
        onChange={(event) => {
          /* Emptied while typing, it stays a place typed by hand. */
          setTypesMetPlace(true);
          change("metLocation", ["", event.target.value]);
        }}
      />
    </LabelledField>
  );
  const metFields =
    !offers.metLocation || metPlacesLoad
      ? []
      : picksMetPlace
        ? [
            <LabelledField
              key="metLocation"
              edited={edited("metLocation")}
              htmlFor={`${id}-metLocation`}
              label="Met location"
            >
              <SelectControl
                id={`${id}-metLocation`}
                ariaLabel="Met location"
                placeholder={emptyLabel}
                searchPlaceholder="Search places"
                value={
                  metPlaceId ||
                  (metPlaceName || typesMetPlace
                    ? typedMetPlaceValue
                    : noneValue)
                }
                onValueChange={(value) => {
                  const typed = value === typedMetPlaceValue;

                  setTypesMetPlace(typed);

                  if (!typed) {
                    change("metLocation", [
                      value === noneValue ? "" : value,
                      "",
                    ]);
                  } else if (metPlaceId) {
                    change("metLocation", ["", ""]);
                  }
                }}
                options={[
                  { label: emptyLabel, value: noneValue },
                  /* Each place wears the mark of its kind, as milestones do. */
                  ...(choices.metPlaces ?? []).map((option) => ({
                    ...option,
                    icon: (
                      <AppIcon icon={getPlaceIcon(option.label)} size="md" />
                    ),
                  })),
                  {
                    description: "Type the place yourself",
                    group: "Not on the list",
                    icon: <AppIcon icon={appIcons.actions.edit} size="md" />,
                    label: "Somewhere else",
                    value: typedMetPlaceValue,
                  },
                ]}
              />
            </LabelledField>,
            !metPlaceId && (metPlaceName || typesMetPlace)
              ? metPlaceInput("Place name")
              : null,
          ]
        : [metPlaceInput("Met location")];

  const detailFields = [
    choiceField("abilityId", "Ability", choices.abilities),
    choiceField("natureId", "Nature", choices.natures),
    offers.gender ? (
      <LabelledField
        key="gender"
        edited={edited("gender")}
        htmlFor={`${id}-gender`}
        label="Gender"
      >
        <SelectControl
          id={`${id}-gender`}
          ariaLabel="Gender"
          placeholder={emptyLabel}
          searchable={false}
          value={values.gender}
          onValueChange={(value) => {
            const gender = genderOptions.find(
              (option) => option.value === value,
            );

            if (gender) change("gender", gender.value);
          }}
          options={genderOptions}
        />
      </LabelledField>
    ) : null,
    choiceField("heldItemId", "Held item", choices.heldItems, {
      itemKind: "held",
    }),
    choiceField("teraTypeId", "Tera Type", choices.teraTypes, {
      disabled: teraTypeLocked,
    }),
    choiceField("ballItemId", "Poké Ball", choices.balls, {
      itemKind: "ball",
    }),
    ...metFields,
    textField("metLevel", "Met level", levelInput),
  ].filter(Boolean);

  /* What still loads (or failed to) says so once, in the first part it holds up. */
  const waiting =
    state.status === "loading" ? (
      <div className="grid place-items-center py-6">
        <Spinner
          aria-label="Loading what it can have"
          className="text-progress"
        />
      </div>
    ) : state.status === "error" ? (
      <EmptyState variant="bare" title={state.message} />
    ) : null;
  const detailsWait =
    waiting !== null &&
    ((offers.abilityId && !choices.abilities) ||
      (offers.natureId && !choices.natures) ||
      (offers.heldItemId && !choices.heldItems) ||
      (offers.teraTypeId && !choices.teraTypes) ||
      (offers.ballItemId && !choices.balls) ||
      (offers.metLocation && metPlacesLoad));
  const movesWait = waiting !== null && offers.moveIds && !choices.moves;
  const waitsIn = movesWait ? "moves" : detailsWait ? "details" : null;

  const who = whoFields.length ? (
    <SheetSection title="Who">
      <FieldGrid>{whoFields}</FieldGrid>
    </SheetSection>
  ) : null;

  const details =
    detailFields.length || waitsIn === "details" ? (
      <SheetSection title="Details" aside="Optional">
        {detailFields.length ? <FieldGrid>{detailFields}</FieldGrid> : null}
        {waitsIn === "details" ? waiting : null}
      </SheetSection>
    ) : null;

  const moves =
    offers.moveIds && (choices.moves || waitsIn === "moves") ? (
      <>
        <SheetSection
          title={<EditedMark edited={edited("moveIds")}>Moves</EditedMark>}
          aside="Optional"
        >
          {choices.moves ? (
            <MoveSlotGrid
              emptyLabel={emptyMoveLabel}
              movesOnDevice={choices.movesOnDevice}
              values={values.moveIds.map((moveId) => moveId || null)}
              onValueChange={(index, value) => {
                const next = [
                  ...values.moveIds,
                ] as PokemonFieldValues["moveIds"];
                next[index] = value ?? "";
                change("moveIds", next);
              }}
              options={choices.moves}
            />
          ) : (
            waiting
          )}
        </SheetSection>
        {afterMoves}
      </>
    ) : null;

  return (
    <>
      {who}
      {place}
      {moves}
      {details}
      {offers.notes ? (
        <SheetSection
          title={<EditedMark edited={edited("notes")}>Notes</EditedMark>}
          aside="Optional"
        >
          <Textarea
            id={`${id}-notes`}
            aria-label="Notes"
            maxLength={5000}
            rows={3}
            placeholder={notesPlaceholder}
            value={values.notes}
            onChange={(event) => change("notes", event.target.value)}
          />
        </SheetSection>
      ) : null}
    </>
  );
};
