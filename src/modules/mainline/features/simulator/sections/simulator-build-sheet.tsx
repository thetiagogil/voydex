"use client";

import { useState } from "react";

import { getSimulatorName } from "@/modules/mainline/features/simulator/data/simulator-battle";
import {
  getEvError,
  getIvError,
  parseSpread,
  statNames,
  sumSpread,
  toSpreadFields,
  type SpreadFields,
} from "@/modules/mainline/features/simulator/data/simulator-spread";
import type {
  SimulatorFacts,
  SimulatorPokemon,
  SimulatorSide,
} from "@/modules/mainline/features/simulator/types";
import {
  usePlanMemberOptions,
  type PlanMemberOptionsState,
  type PlannerContext,
} from "@/modules/mainline/public-simulator-sources";
import { toItemOptions } from "@/modules/mainline/shared/components/item-options";
import { toMoveSlotOptions } from "@/modules/mainline/shared/components/move-slot-select";
import {
  PokemonFields,
  type PokemonFieldChoices,
  type PokemonFieldChoicesState,
} from "@/modules/mainline/shared/components/pokemon-fields";
import { pokemonSheetHead } from "@/modules/mainline/shared/components/pokemon-sheet-head";
import type { PokemonFieldValues } from "@/modules/mainline/shared/types";
import { emptyPokemonFieldValues } from "@/modules/mainline/shared/utils/pokemon-field-values";
import {
  battleStats,
  type BattleTraining,
} from "@/modules/reference/features/battle-estimate/domain/battle-training";
import { toNatureOptions } from "@/modules/reference/features/pokemon/components/nature-options";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { SlotPicker } from "@/shared/components/choices/slot-picker";
import {
  NumberStepper,
  parseStepperValue,
} from "@/shared/components/fields/number-stepper";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { Button } from "@/shared/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import {
  InputGroup,
  InputGroupInput,
} from "@/shared/components/ui/input-group";

type SimulatorBuildSheetProps = {
  /* The level it takes while its own isn't set. */
  assumedLevel: number;
  context: PlannerContext;
  facts: SimulatorFacts;
  /* Which of the side's Pokémon. */
  index: number;
  onClose: () => void;
  onRemove: () => void;
  /* The Pokémon as edited, and the place it moves to. */
  onSave: (changes: Partial<SimulatorPokemon>, place: number) => void;
  open: boolean;
  side: SimulatorSide;
  /* "Your side" or "Their side". */
  sideTitle: string;
  training: BattleTraining;
};

/* The sheet's fields: what someone typed or picked, until Save. */
type BuildDraft = {
  build: PokemonFieldValues;
  evs: SpreadFields;
  ivs: SpreadFields;
  level: string;
  place: number;
};

const toIdText = (id: number | null) => (id === null ? "" : String(id));
const toId = (value: string) => (value ? Number(value) : null);

const toDraft = (pokemon: SimulatorPokemon, place: number): BuildDraft => ({
  build: {
    ...emptyPokemonFieldValues,
    abilityId: toIdText(pokemon.abilityId),
    heldItemId: toIdText(pokemon.heldItemId),
    moveIds: pokemon.moveIds.map(toIdText) as PokemonFieldValues["moveIds"],
    natureId: toIdText(pokemon.natureId),
  },
  evs: toSpreadFields(pokemon.evs),
  ivs: toSpreadFields(pokemon.ivs),
  level: toIdText(pokemon.level),
  place,
});

/*
 * What the build offers: the abilities and natures come with the page
 * (`known`), held items and moves load with the sheet. A move or an item an
 * opponent has that this Pokémon couldn't get in the game stays in the list
 * by its own name.
 */
const toChoices = (
  state: PlanMemberOptionsState,
  known: Pick<PokemonFieldChoices, "abilities" | "natures">,
  pokemon: SimulatorPokemon,
  facts: SimulatorFacts,
): PokemonFieldChoicesState => {
  if (state.status !== "ready") return { ...state, choices: known };

  const { heldItems, moves, movesOnDevice } = state.options;
  const ownMoves = pokemon.moveIds.flatMap((id) =>
    id !== null && !moves.some((move) => move.id === id)
      ? [{ label: facts.moveById.get(id)?.name ?? "A move", value: String(id) }]
      : [],
  );
  const itemId = pokemon.heldItemId;
  const ownItem =
    itemId !== null && !heldItems.some((item) => item.id === itemId)
      ? [
          {
            label: facts.itemNameById.get(itemId) ?? "An item",
            value: String(itemId),
          },
        ]
      : [];

  return {
    choices: {
      ...known,
      heldItems: [...toItemOptions(heldItems, "held"), ...ownItem],
      moves: [...toMoveSlotOptions(moves), ...ownMoves],
      movesOnDevice,
    },
    status: "ready",
  };
};

/* Six small numbers, one for each stat, empty where none is set. */
const SpreadSection = ({
  aside,
  error,
  fields,
  id,
  max,
  onChange,
  title,
}: {
  aside: string;
  error: string | null;
  fields: SpreadFields;
  id: string;
  max: number;
  onChange: (fields: SpreadFields) => void;
  title: string;
}) => (
  <SheetSection title={title} aside={aside}>
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
      {battleStats.map((stat) => (
        <Field key={stat} className="gap-1.5">
          <FieldLabel htmlFor={`${id}-${stat}`} className="whitespace-nowrap">
            <span className="sr-only">{title} </span>
            {statNames[stat]}
          </FieldLabel>
          <InputGroup size="sm" className="px-0">
            <InputGroupInput
              id={`${id}-${stat}`}
              type="number"
              inputMode="numeric"
              min={0}
              max={max}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              placeholder="–"
              value={fields[stat]}
              onChange={(event) =>
                onChange({ ...fields, [stat]: event.target.value })
              }
              className="[appearance:textfield] px-2 text-center font-bold tabular-nums max-md:h-11 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
          </InputGroup>
        </Field>
      ))}
    </div>
    {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
  </SheetSection>
);

/*
 * One Pokémon of a side: where it stands, its level, its build and its
 * training. Anything left open says what the battle takes instead. Changes
 * wait until Save, and closing with some unsaved asks first.
 */
export const SimulatorBuildSheet = ({
  assumedLevel,
  context: {
    abilityEffects,
    buildFields,
    natures,
    pokemon: pool,
    versionGroup,
  },
  facts,
  index,
  onClose,
  onRemove,
  onSave,
  open,
  side,
  sideTitle,
  training,
}: SimulatorBuildSheetProps) => {
  const pokemon = side.pokemon[index];
  const [saved] = useState(() => toDraft(pokemon, index));
  const [draft, setDraft] = useState(saved);
  const [isDiscardOpen, setIsDiscardOpen] = useState(false);
  const options = usePlanMemberOptions({
    enabled: true,
    formId: pokemon.formId,
    speciesId: pokemon.speciesId,
    versionGroupSlug: versionGroup.slug,
  });
  const form = facts.formById.get(pokemon.formId);

  if (!form) return null;

  const name = getSimulatorName(pokemon, form);
  const change = (changes: Partial<BuildDraft>) =>
    setDraft((current) => ({ ...current, ...changes }));
  const isDirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const level = parseStepperValue(draft.level);
  const levelError =
    draft.level.trim() && (level === null || level < 1 || level > 100)
      ? "A level is a whole number from 1 to 100."
      : null;
  const ivError = training.ivMax ? getIvError(draft.ivs, training.ivMax) : null;
  const evError = training.evs ? getEvError(draft.evs, training.evs) : null;
  const evs = training.evs ? parseSpread(draft.evs, training.evs.max) : null;
  const hasError = Boolean(levelError ?? ivError ?? evError);
  const known = pool.find((one) => one.formId === pokemon.formId);
  const abilities = known
    ? known.abilities.map((ability) => ({
        info: abilityEffects[ability.id],
        label: ability.hidden ? `${ability.name} (hidden)` : ability.name,
        value: String(ability.id),
      }))
    : form.abilityIds.map((id) => ({
        info: abilityEffects[id],
        label: facts.abilityNameById.get(id) ?? "Ability",
        value: String(id),
      }));
  const requestClose = () => (isDirty ? setIsDiscardOpen(true) : onClose());
  const save = () => {
    const { build } = draft;

    onSave(
      {
        abilityId: toId(build.abilityId),
        evs: evs ?? pokemon.evs,
        heldItemId: toId(build.heldItemId),
        ivs: training.ivMax
          ? (parseSpread(draft.ivs, training.ivMax) ?? pokemon.ivs)
          : pokemon.ivs,
        level,
        moveIds: build.moveIds.map(toId),
        natureId: toId(build.natureId),
      },
      draft.place,
    );
    onClose();
  };

  return (
    <OverlaySheet
      open={open}
      onOpenChange={(next) => {
        if (!next) requestClose();
      }}
      tall
      title={name}
      description={`${sideTitle}, number ${index + 1}`}
      meta={
        <PokemonTypeList
          types={form.types}
          badgeDisplay="icon-label"
          badgeSize="sm"
          className="flex flex-wrap gap-1.5"
        />
      }
      headBleed
      head={pokemonSheetHead({
        imageUrl: form.imageUrl,
        name,
        type: form.types[0]?.slug ?? null,
      })}
      footer={
        <>
          <Button
            type="button"
            variant="destructive"
            className="mr-auto"
            onClick={() => {
              onRemove();
              onClose();
            }}
          >
            Remove
          </Button>
          <Button type="button" disabled={!isDirty || hasError} onClick={save}>
            Save
          </Button>
        </>
      }
    >
      <div className="grid gap-6">
        <SheetSection
          title="Level"
          aside={
            draft.level.trim() ? undefined : `Level ${assumedLevel} until set`
          }
        >
          <NumberStepper
            id="simulator-level"
            label="Level"
            decreaseLabel="One level down"
            increaseLabel="One level up"
            min={1}
            max={100}
            value={draft.level}
            onStep={(value) => change({ level: String(value) })}
            onValueChange={(value) => change({ level: value })}
          />
          {levelError ? <FieldError>{levelError}</FieldError> : null}
        </SheetSection>

        <PokemonFields
          change={(field, value) =>
            change({ build: { ...draft.build, [field]: value } })
          }
          emptyLabel="Not set"
          emptyMoveLabel="No move"
          id="simulator-build"
          offers={{
            abilityId: buildFields.ability,
            heldItemId: buildFields.heldItem,
            moveIds: true,
            natureId: buildFields.nature,
          }}
          state={toChoices(
            options,
            {
              abilities,
              natures: toNatureOptions(
                natures.map((nature) => ({
                  decreased: nature.decreased_stat,
                  id: nature.id,
                  increased: nature.increased_stat,
                  name: nature.name,
                })),
              ),
            },
            pokemon,
            facts,
          )}
          values={draft.build}
        />

        {training.ivMax ? (
          <SpreadSection
            id="simulator-iv"
            title="IVs"
            aside={`0 to ${training.ivMax}, or 15 when empty`}
            error={ivError}
            fields={draft.ivs}
            max={training.ivMax}
            onChange={(ivs) => change({ ivs })}
          />
        ) : null}
        {training.evs ? (
          <SpreadSection
            id="simulator-ev"
            title="EVs"
            aside={`${evs ? sumSpread(evs) : 0} of ${training.evs.total}`}
            error={evError}
            fields={draft.evs}
            max={training.evs.max}
            onChange={(next) => change({ evs: next })}
          />
        ) : null}

        {side.pokemon.length > 1 ? (
          <SheetSection title="Order" aside="Number 1 comes out first">
            <SlotPicker
              ariaLabel="Move to place"
              selected={draft.place}
              onPick={(place) => change({ place })}
              groups={[
                {
                  slots: side.pokemon.map((other, place) => {
                    const otherForm = facts.formById.get(other.formId);
                    const otherName = otherForm
                      ? getSimulatorName(other, otherForm)
                      : "Pokémon";

                    return {
                      image: { name: otherName, url: otherForm?.imageUrl },
                      label:
                        place === index
                          ? `Place ${place + 1}`
                          : `Move to place ${place + 1}, swapping with ${otherName}`,
                      mark: String(place + 1),
                      value: place,
                    };
                  }),
                },
              ]}
            />
          </SheetSection>
        ) : null}
      </div>

      <ConfirmDialog
        open={isDiscardOpen}
        onOpenChange={setIsDiscardOpen}
        title="Discard your changes?"
        description={`You changed ${name} without saving. Closing now keeps it as it was.`}
        cancelLabel="Keep editing"
        confirmLabel="Discard changes"
        onConfirm={onClose}
      />
    </OverlaySheet>
  );
};
