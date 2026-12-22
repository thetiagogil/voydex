"use client";

import { useEffect, useRef } from "react";

import {
  MoveSlotGrid,
  type MoveSlotOption,
} from "@/modules/mainline/shared/components/move-slot-select";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { FieldGrid } from "@/shared/components/fields/field-grid";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import {
  SelectControl,
  type SelectControlOption,
} from "@/shared/components/fields/select-control";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { TextLink } from "@/shared/components/actions/text-link";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/shared/components/ui/field";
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

/*
 * What each field lists, once loaded. Abilities and natures come here when
 * they load with the rest (a Play), or as `known` when the sheet has them
 * already (a Plan).
 */
export type PokemonBuildChoices = {
  abilities?: SelectControlOption[];
  heldItems: SelectControlOption[];
  moves: MoveSlotOption[];
  /* False while the game's moves haven't downloaded. */
  movesOnDevice: boolean;
  natures?: SelectControlOption[];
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
  known,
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
  /*
   * Abilities and natures the sheet has before the rest loads: they show at
   * once, and stay when the held items and moves fail to load.
   */
  known?: Pick<Required<PokemonBuildChoices>, "abilities" | "natures">;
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
  /*
   * Opening the build takes focus to it, and Remove build back to the row
   * that opens it, since the control pressed goes away.
   */
  const sectionRef = useRef<HTMLDivElement>(null);
  const openRowRef = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<"open-row" | "section" | null>(null);
  const isOpen = open || hasBuild;

  useEffect(() => {
    const target =
      focusNext.current === "section"
        ? sectionRef.current
        : focusNext.current === "open-row"
          ? openRowRef.current
          : null;

    if (target) {
      focusNext.current = null;
      target.focus();
    }
  }, [isOpen]);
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

  if (!isOpen) {
    return readOnly ? null : (
      <button
        ref={openRowRef}
        type="button"
        onClick={() => {
          focusNext.current = "section";
          onOpen();
        }}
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
  const loaded = choices.status === "ready" ? choices.choices : null;
  /* Null until they are known: they then wait with the rest. */
  const abilities = known?.abilities ?? loaded?.abilities ?? null;
  const natures = known?.natures ?? loaded?.natures ?? null;
  const showsAbility = offers.ability && Boolean(abilities?.length);
  const showsNature = offers.nature && Boolean(natures?.length);

  const abilityField =
    showsAbility && abilities ? (
      <Field>
        <FieldLabel htmlFor={`${id}-ability`}>Ability</FieldLabel>
        <SelectControl
          id={`${id}-ability`}
          ariaLabel="Ability"
          placeholder={emptyLabel}
          value={toSelect(values.abilityId)}
          onValueChange={(value) => onChange({ abilityId: fromSelect(value) })}
          options={[emptyOption, ...abilities]}
        />
      </Field>
    ) : null;
  const natureField =
    showsNature && natures ? (
      <Field>
        <FieldLabel htmlFor={`${id}-nature`}>Nature</FieldLabel>
        <SelectControl
          id={`${id}-nature`}
          ariaLabel="Nature"
          placeholder={emptyLabel}
          value={toSelect(values.natureId)}
          onValueChange={(value) => onChange({ natureId: fromSelect(value) })}
          options={[emptyOption, ...natures]}
        />
      </Field>
    ) : null;
  /* A switch among fields is a field: it fills its column, 48px tall. */
  const genderField = offers.gender ? (
    <Field>
      <FieldLabel>Gender</FieldLabel>
      <SegmentedControl
        ariaLabel="Gender"
        variant="segment"
        fullWidth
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
  ) : null;
  const heldItemField =
    loaded && offers.heldItem ? (
      <Field>
        <FieldLabel htmlFor={`${id}-held-item`}>Held item</FieldLabel>
        <SelectControl
          id={`${id}-held-item`}
          ariaLabel="Held item"
          placeholder={emptyLabel}
          value={toSelect(values.heldItemId)}
          onValueChange={(value) => onChange({ heldItemId: fromSelect(value) })}
          options={[
            {
              ...emptyOption,
              icon: <ItemIcon kind="held" name={emptyLabel} />,
            },
            ...loaded.heldItems,
          ]}
        />
      </Field>
    ) : null;

  /*
   * Ability and Nature, then Gender and Held item, two to a row: what the
   * sheet already knows shows at once, what loads waits under it.
   */
  const fields = (
    <>
      {abilityField || natureField || genderField || heldItemField ? (
        <FieldGrid>
          {abilityField}
          {natureField}
          {genderField}
          {heldItemField}
        </FieldGrid>
      ) : null}
      {choices.status === "loading" ? (
        <div className="grid place-items-center py-4">
          <Spinner
            aria-label="Loading what it can have"
            className="text-progress"
          />
        </div>
      ) : choices.status === "error" ? (
        <EmptyState variant="bare" title={choices.message} />
      ) : (
        <FieldSet>
          <FieldLegend variant="label">Moves</FieldLegend>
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
        </FieldSet>
      )}
    </>
  );

  return (
    /* Focus lands here when the build opens, never shown as a ring. */
    <div ref={sectionRef} tabIndex={-1} className="grid outline-none">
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
          <TextLink
            standalone
            className="justify-self-start"
            onClick={() => {
              focusNext.current = "open-row";
              onRemove();
            }}
          >
            Remove build
          </TextLink>
        ) : null}
      </SheetSection>
    </div>
  );
};
