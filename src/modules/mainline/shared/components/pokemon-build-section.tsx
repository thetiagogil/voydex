"use client";

import {
  MoveSlotGrid,
  type MoveSlotOption,
} from "@/modules/mainline/shared/components/move-slot-select";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { EmptyState } from "@/shared/components/empty-state";
import { ItemIcon } from "@/shared/components/item-icon";
import { SegmentedControl } from "@/shared/components/segmented-control";
import {
  SelectControl,
  type SelectControlOption,
} from "@/shared/components/select-control";
import { SheetSection } from "@/shared/components/sheet-section";
import { TextLink } from "@/shared/components/text-link";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Spinner } from "@/shared/components/ui/spinner";

/* A build as the fields hold it: ids as text, "" when none is picked. */
export type PokemonBuildValues = {
  abilityId: string;
  gender: PokemonBuildGender;
  heldItemId: string;
  /* Always four slots, in order; "" for an empty one. */
  moveIds: readonly string[];
  natureId: string;
};

/* "genderless" can be saved, though the switch offers only the three. */
export type PokemonBuildGender = "any" | "female" | "genderless" | "male";

/* Which of the build's fields the game has; moves are always offered. */
export type PokemonBuildOffers = {
  ability: boolean;
  gender: boolean;
  heldItem: boolean;
  nature: boolean;
};

/* What each field lists, once loaded. */
export type PokemonBuildChoices = {
  abilities: SelectControlOption[];
  heldItems: SelectControlOption[];
  moves: MoveSlotOption[];
  /* False while the game's moves haven't downloaded. */
  movesOnDevice: boolean;
  natures: SelectControlOption[];
};

export type PokemonBuildChoicesState =
  | { status: "loading" }
  | { message: string; status: "error" }
  | { choices: PokemonBuildChoices; status: "ready" };

/* Whether a build has anything picked, so it stays open and offers Remove. */
export const hasPokemonBuild = (values: PokemonBuildValues) =>
  Boolean(
    values.abilityId ||
    values.natureId ||
    values.heldItemId ||
    values.gender !== "any" ||
    values.moveIds.some(Boolean),
  );

/*
 * Fields side by side that share the row: each fills its share, wraps when
 * narrower than 15rem, and one alone takes the whole width.
 */
const fieldRowClassName =
  "flex flex-wrap gap-4 *:min-w-[min(100%,15rem)] *:flex-1";

/* The empty choice's value in a select; the build holds "" for it. */
const noneValue = "none";
const toSelect = (value: string) => value || noneValue;
const fromSelect = (value: string) => (value === noneValue ? "" : value);

const toList = (words: string[]) =>
  words.join(", ").replace(/, ([^,]*)$/, " and $1");

/*
 * A Pokémon's build in a sheet, the same in a Play's Add Pokémon and a
 * Plan's slot: an "Add build details" row that opens, in place, the
 * ability, nature, gender and held item the game lets you choose and four
 * moves. Nothing else in the sheet moves. Once anything is picked it stays
 * open, with Remove build to clear it. A Plan reads "Any" (no wish), a
 * Play "Not recorded".
 */
export const PokemonBuildSection = ({
  choices,
  emptyLabel,
  emptyMoveLabel,
  gameName,
  id,
  offers,
  onChange,
  onOpen,
  onRemove,
  open,
  readOnly = false,
  values,
}: {
  choices: PokemonBuildChoicesState;
  /* The empty choice of a select: "Any" on a Plan, "Not recorded" in a Play. */
  emptyLabel: string;
  emptyMoveLabel: string;
  /*
   * The game or version group, for "What Sword / Shield lets you choose";
   * null until it is known.
   */
  gameName: string | null;
  /* The sheet's prefix for every field id. */
  id: string;
  offers: PokemonBuildOffers;
  onChange: (changes: Partial<PokemonBuildValues>) => void;
  onOpen: () => void;
  /* Clears every field and folds the build again. */
  onRemove: () => void;
  open: boolean;
  readOnly?: boolean;
  values: PokemonBuildValues;
}) => {
  const hasBuild = hasPokemonBuild(values);
  const offered = [
    offers.ability && "ability",
    offers.nature && "nature",
    offers.gender && "gender",
    offers.heldItem && "held item",
    "moves",
  ].filter((value): value is string => Boolean(value));
  const missing = [
    !offers.ability && "abilities",
    !offers.nature && "natures",
    !offers.heldItem && "held items",
  ].filter((value): value is string => Boolean(value));

  if (!open && !hasBuild) {
    return readOnly ? null : (
      <button
        type="button"
        onClick={onOpen}
        className="empty-slot hover:bg-hover focus-ring flex items-center gap-3 rounded-sm px-4 py-3 text-left"
      >
        <AppIcon icon={appIcons.actions.create} size="md" />
        <span>
          <b className="text-ink copy-strong block">Add build details</b>
          <span className="text-ink-2 copy-meta">
            Optional: {toList(offered)}
          </span>
        </span>
      </button>
    );
  }

  const emptyOption = { label: emptyLabel, value: noneValue };

  const fields =
    choices.status === "loading" ? (
      <div className="grid place-items-center py-4">
        <Spinner
          aria-label="Loading what it can have"
          className="text-progress"
        />
      </div>
    ) : choices.status === "error" ? (
      <EmptyState variant="bare" title={choices.message} />
    ) : (
      <>
        {(offers.ability && choices.choices.abilities.length) ||
        (offers.nature && choices.choices.natures.length) ? (
          <div className={fieldRowClassName}>
            {offers.ability && choices.choices.abilities.length ? (
              <Field>
                <FieldLabel htmlFor={`${id}-ability`}>Ability</FieldLabel>
                <SelectControl
                  id={`${id}-ability`}
                  ariaLabel="Ability"
                  placeholder={emptyLabel}
                  value={toSelect(values.abilityId)}
                  onValueChange={(value) =>
                    onChange({ abilityId: fromSelect(value) })
                  }
                  options={[emptyOption, ...choices.choices.abilities]}
                />
              </Field>
            ) : null}
            {offers.nature && choices.choices.natures.length ? (
              <Field>
                <FieldLabel htmlFor={`${id}-nature`}>Nature</FieldLabel>
                <SelectControl
                  id={`${id}-nature`}
                  ariaLabel="Nature"
                  placeholder={emptyLabel}
                  value={toSelect(values.natureId)}
                  onValueChange={(value) =>
                    onChange({ natureId: fromSelect(value) })
                  }
                  options={[emptyOption, ...choices.choices.natures]}
                />
              </Field>
            ) : null}
          </div>
        ) : null}
        {offers.gender ? (
          <Field className="w-auto max-w-full min-w-0 justify-self-start">
            <FieldLabel>Gender</FieldLabel>
            <SegmentedControl
              ariaLabel="Gender"
              variant="segment"
              value={values.gender}
              onValueChange={(value) =>
                onChange({ gender: value as PokemonBuildGender })
              }
              options={[
                { label: "Any", value: "any" },
                { label: "Male", value: "male" },
                { label: "Female", value: "female" },
              ]}
            />
          </Field>
        ) : null}
        {offers.heldItem ? (
          <Field>
            <FieldLabel htmlFor={`${id}-held-item`}>Held item</FieldLabel>
            <SelectControl
              id={`${id}-held-item`}
              ariaLabel="Held item"
              placeholder={emptyLabel}
              value={toSelect(values.heldItemId)}
              onValueChange={(value) =>
                onChange({ heldItemId: fromSelect(value) })
              }
              options={[
                {
                  ...emptyOption,
                  icon: <ItemIcon kind="held" name={emptyLabel} />,
                },
                ...choices.choices.heldItems,
              ]}
            />
          </Field>
        ) : null}
        <fieldset className="grid gap-2">
          <legend className="copy-strong mb-2">Moves</legend>
          <MoveSlotGrid
            emptyLabel={emptyMoveLabel}
            movesOnDevice={choices.choices.movesOnDevice}
            values={values.moveIds.map((moveId) => moveId || null)}
            onValueChange={(index, next) => {
              const moveIds = [...values.moveIds];
              moveIds[index] = next ?? "";
              onChange({ moveIds });
            }}
            options={choices.choices.moves}
          />
        </fieldset>
      </>
    );

  return (
    <SheetSection
      title="Build"
      aside={gameName ? `What ${gameName} lets you choose` : "Optional"}
    >
      {fields}
      {missing.length ? (
        <p className="text-ink-3 copy-meta first-letter:uppercase">
          {toList(missing)} don&apos;t exist in {gameName ?? "this game"}, so
          they aren&apos;t offered.
        </p>
      ) : null}
      {hasBuild && !readOnly ? (
        <TextLink standalone className="justify-self-start" onClick={onRemove}>
          Remove build
        </TextLink>
      ) : null}
    </SheetSection>
  );
};
