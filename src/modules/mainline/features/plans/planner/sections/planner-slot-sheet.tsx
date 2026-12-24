"use client";

import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { ButtonLink } from "@/shared/components/actions/button-link";
import { useRef, useState } from "react";

import { useIsMobile } from "@/shared/hooks/use-mobile";

import { appRoutes } from "@/config/routes";
import type { PlannerSlots } from "@/modules/mainline/features/plans/planner/client/use-planner-team";
import type {
  PlanMember,
  PlannerBuildFields,
  PlannerPokemon,
  PlannerVersionGroup,
} from "@/modules/mainline/features/plans/types";
import { usePlanMemberOptions } from "@/modules/mainline/features/plans/planner/client/use-plan-member-options";
import {
  fromPlanFieldValues,
  getPlanMemberBattle,
  toPlanFieldChoices,
  toPlanFieldValues,
} from "@/modules/mainline/features/plans/planner/utils/plan-build-values";
import {
  BattleFormNote,
  BattleMovesSection,
} from "@/modules/mainline/shared/components/battle-form-note";
import { PokemonFields } from "@/modules/mainline/shared/components/pokemon-fields";
import { useBattleFormPick } from "@/modules/mainline/shared/components/use-battle-form-pick";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import {
  getShownPlanSlot,
  type ShownPlanSlot,
} from "@/modules/mainline/features/plans/planner/utils/plan-shown-slot";
import { pokemonSheetHead } from "@/modules/mainline/shared/components/pokemon-sheet-head";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { toNatureOptions } from "@/modules/reference/features/pokemon/components/nature-options";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { SlotPicker } from "@/shared/components/choices/slot-picker";
import { Button } from "@/shared/components/ui/button";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";

type PlannerSlotSheetProps = {
  /* What each ability does in the version group, by its id. */
  abilityEffects: Record<number, string>;
  buildFields: PlannerBuildFields;
  byId: Map<number, PlannerPokemon>;
  index: number | null;
  natures: {
    decreased_stat: string | null;
    id: number;
    increased_stat: string | null;
    name: string;
  }[];
  onClose: () => void;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
  onSwap: (index: number) => void;
  /* A locked Plan's sheet reads; this asks to unlock it. */
  onUnlock: () => void;
  onUpdate: (index: number, changes: Partial<PlanMember>) => void;
  /* While the Plan is locked: every field reads, nothing changes. */
  readOnly: boolean;
  slots: PlannerSlots;
  versionGroup: PlannerVersionGroup;
};

/*
 * v3's slot sheet (`targetSheet`): one planned Pokémon, in the fields every
 * Pokémon sheet shares. A Plan keeps its slot, the ability, nature, gender
 * and held item the version group lets you choose, four moves and a note
 * (its role, or why it's here). Its battle forms show from its head.
 * Changes wait in the sheet until Save; closing with some unsaved asks
 * first. On a locked Plan it reads, with Unlock to edit in Save's place.
 */
export const PlannerSlotSheet = ({
  abilityEffects,
  buildFields,
  byId,
  index,
  natures,
  onClose,
  onMove,
  onRemove,
  onSwap,
  onUnlock,
  onUpdate,
  readOnly,
  slots,
  versionGroup,
}: PlannerSlotSheetProps) => {
  const isOpen = index !== null && Boolean(slots[index]);
  /* Stays mounted so it slides in and out with the slot it showed. */
  const [shown, setShown] = useState<ShownPlanSlot | null>(null);
  /* The sheet's own edits and the slot it moves to, until Save. */
  const [draft, setDraft] = useState<Partial<PlanMember>>({});
  const [draftSlot, setDraftSlot] = useState<number | null>(null);
  const [draftFor, setDraftFor] = useState<number | null>(null);
  const [isDiscardOpen, setIsDiscardOpen] = useState(false);
  /*
   * The slot Save moved the Pokémon to. Its card is drawn anew there, so
   * focus follows it instead of falling back to the top of the page.
   */
  const movedTo = useRef<number | null>(null);
  /*
   * On a phone the slot picker waits behind Move, so the Pokémon and its
   * details come first.
   */
  const isPhone = useIsMobile();
  const [moveOpenFor, setMoveOpenFor] = useState<number | null>(null);
  const nextShown = getShownPlanSlot(shown, index, slots);

  if (nextShown !== shown) {
    setShown(nextShown);
  }

  /* A sheet opened on another slot, or opened again, starts clean. */
  const openedFor = isOpen ? index : null;

  if (openedFor !== draftFor) {
    setDraftFor(openedFor);
    setDraft({});
    setDraftSlot(null);
  }

  const savedMember = shown?.member ?? null;
  const member = savedMember ? { ...savedMember, ...draft } : null;
  const pokemon = member ? byId.get(member.formId) : undefined;
  const memberOptions = usePlanMemberOptions({
    enabled: isOpen && pokemon !== undefined,
    formId: member?.formId ?? 0,
    speciesId: member?.speciesId ?? 0,
    versionGroupSlug: versionGroup.slug,
  });
  const battle = member ? getPlanMemberBattle(member, memberOptions) : null;
  const { battleForm, formMenu } = useBattleFormPick(
    pokemon
      ? {
          getFormImageUrl: (form) => getPokemonFormImageUrl(form, "sm"),
          imageUrl: pokemon.imageUrl,
          key: `${openedFor}:${pokemon.formId}`,
          name: pokemon.name,
          typeSlugs: pokemon.types.map((type) => type.slug),
        }
      : null,
    battle,
  );

  if (!shown || !member || !pokemon) {
    return null;
  }

  const slotIndex = shown.index;
  const targetSlot = draftSlot ?? slotIndex;
  const isDirty = Object.keys(draft).length > 0 || targetSlot !== slotIndex;
  const change = (changes: Partial<PlanMember>) =>
    setDraft((current) => ({ ...current, ...changes }));
  const save = () => {
    if (Object.keys(draft).length) onUpdate(slotIndex, draft);
    if (targetSlot !== slotIndex) {
      movedTo.current = targetSlot;
      onMove(slotIndex, targetSlot);
    }
    onClose();
  };
  /* Closing with unsaved changes asks first. */
  const requestClose = () => {
    if (isDirty) {
      setIsDiscardOpen(true);
      return;
    }

    onClose();
  };

  const isSlotShown =
    !isPhone || moveOpenFor === slotIndex || targetSlot !== slotIndex;
  /* The head pictures the battle form it shows; the fields stay its own. */
  const shownTypes = battleForm
    ? [battleForm.primaryType, battleForm.secondaryType].filter(
        (type) => type !== null,
      )
    : pokemon.types;
  const primaryType = shownTypes[0]?.slug;

  return (
    <OverlaySheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) requestClose();
      }}
      finalFocus={() => {
        const slot = movedTo.current;

        movedTo.current = null;

        return slot === null
          ? true
          : document.querySelector<HTMLElement>(
              `[data-planner-slot="${slot}"] button`,
            );
      }}
      description={`Plan slot ${slotIndex + 1}`}
      title={pokemon.name}
      meta={
        <PokemonTypeList
          types={shownTypes}
          badgeDisplay="icon-label"
          badgeSize="sm"
          className="flex flex-wrap gap-1.5"
        />
      }
      headBleed
      head={pokemonSheetHead({
        formMenu,
        imageUrl: battleForm
          ? getPokemonFormImageUrl(battleForm)
          : pokemon.imageUrl,
        name: pokemon.name,
        type:
          primaryType && isPokemonTypeSlug(primaryType) ? primaryType : null,
        actions: (
          <div className="flex flex-wrap gap-2">
            {readOnly ? null : (
              <Button
                type="button"
                variant="secondary"
                onClick={() => onSwap(slotIndex)}
              >
                <AppIcon icon={appIcons.actions.search} inline="start" />
                Swap Pokémon
              </Button>
            )}
            {isPhone && !readOnly && !isSlotShown ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setMoveOpenFor(slotIndex)}
              >
                <AppIcon icon={appIcons.actions.move} inline="start" />
                Move
              </Button>
            ) : null}
            <ButtonLink
              href={appRoutes.codexPokemonEntry(
                versionGroup.slug,
                pokemon.speciesSlug,
              )}
              variant="secondary"
            >
              <AppIcon icon={appIcons.modules.codex} inline="start" />
              Open in Codex
            </ButtonLink>
          </div>
        ),
      })}
      footer={
        readOnly ? (
          <Button type="button" className="ml-auto" onClick={onUnlock}>
            <AppIcon icon={appIcons.actions.unlock} inline="start" />
            Unlock to edit
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="destructive"
              className="mr-auto"
              onClick={() => {
                onRemove(slotIndex);
                onClose();
              }}
            >
              Remove from Plan
            </Button>
            <Button type="button" disabled={!isDirty} onClick={save}>
              Save
            </Button>
          </>
        )
      }
    >
      {/* Locked, every field reads and none changes. */}
      <fieldset disabled={readOnly} className="m-0 min-w-0 border-0 p-0">
        <div className="grid gap-6">
          {battleForm ? (
            <BattleFormNote
              battleForm={battleForm}
              showsAbility={buildFields.ability}
            />
          ) : null}
          <PokemonFields
            afterMoves={
              <BattleMovesSection battle={battle} battleForm={battleForm} />
            }
            change={(field, value) =>
              change(fromPlanFieldValues({ [field]: value }))
            }
            emptyLabel="Any"
            emptyMoveLabel="Any move"
            id="plan-slot"
            notesPlaceholder="Its role, or why this one"
            offers={{
              abilityId: buildFields.ability,
              gender: buildFields.gender,
              heldItemId: buildFields.heldItem,
              moveIds: true,
              natureId: buildFields.nature,
              notes: true,
            }}
            place={
              isSlotShown ? (
                <SheetSection title="Slot" aside="Where it sits in the team">
                  <SlotPicker
                    ariaLabel="Move to slot"
                    selected={targetSlot}
                    onPick={setDraftSlot}
                    groups={[
                      {
                        slots: slots.map((other, otherIndex) => {
                          const isHere = otherIndex === targetSlot;
                          /* Every slot shows who sits in it, this one included. */
                          const slotPokemon = other
                            ? byId.get(other.formId)
                            : undefined;
                          const otherPokemon = isHere ? undefined : slotPokemon;

                          return {
                            image: slotPokemon
                              ? {
                                  name: slotPokemon.name,
                                  url: slotPokemon.imageUrl,
                                }
                              : null,
                            label: isHere
                              ? `Slot ${otherIndex + 1}`
                              : otherPokemon
                                ? `Move to slot ${otherIndex + 1}, swapping with ${otherPokemon.name}`
                                : `Move to slot ${otherIndex + 1}`,
                            mark: String(otherIndex + 1),
                            value: otherIndex,
                          };
                        }),
                      },
                    ]}
                  />
                </SheetSection>
              ) : null
            }
            state={toPlanFieldChoices(
              memberOptions,
              {
                abilities: pokemon.abilities.map((ability) => ({
                  info: abilityEffects[ability.id],
                  label: ability.hidden
                    ? `${ability.name} (hidden)`
                    : ability.name,
                  value: String(ability.id),
                })),
                natures: toNatureOptions(
                  natures.map((nature) => ({
                    decreased: nature.decreased_stat,
                    id: nature.id,
                    increased: nature.increased_stat,
                    name: nature.name,
                  })),
                ),
              },
              member.moveIds,
            )}
            values={toPlanFieldValues(member)}
          />
        </div>
      </fieldset>

      <ConfirmDialog
        open={isDiscardOpen}
        onOpenChange={setIsDiscardOpen}
        title="Discard your changes?"
        description={`You changed ${pokemon.name} without saving. Closing now keeps it as it was.`}
        cancelLabel="Keep editing"
        confirmLabel="Discard changes"
        onConfirm={onClose}
      />
    </OverlaySheet>
  );
};
