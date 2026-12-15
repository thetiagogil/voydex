"use client";

import { SheetSection } from "@/shared/components/sheet-section";
import { Link } from "@/shared/components/link";
import { useState } from "react";

import { useIsMobile } from "@/shared/hooks/use-mobile";

import { appRoutes } from "@/config/routes";
import type { PlannerSlots } from "@/modules/mainline/features/plans/planner/client/use-planner-team";
import { emptyPlanMoveSlots } from "@/modules/mainline/features/plans/types";
import type {
  PlanMember,
  PlanMoveSlots,
  PlannerBuildFields,
  PlannerPokemon,
  PlannerVersionGroup,
} from "@/modules/mainline/features/plans/types";
import {
  usePlanMemberOptions,
  type PlanMemberOptionsState,
} from "@/modules/mainline/features/plans/planner/client/use-plan-member-options";
import {
  hasPokemonBuild,
  PokemonBuildSection,
  type PokemonBuildChoicesState,
  type PokemonBuildValues,
} from "@/modules/mainline/shared/components/pokemon-build-section";
import { toItemOptions } from "@/modules/mainline/shared/components/item-options";
import { toMoveSlotOptions } from "@/modules/mainline/shared/components/move-slot-select";
import type { SelectControlOption } from "@/shared/components/select-control";
import {
  getShownPlanSlot,
  type ShownPlanSlot,
} from "@/modules/mainline/features/plans/planner/utils/plan-shown-slot";
import { pokemonSheetHead } from "@/modules/mainline/shared/components/pokemon-sheet-head";
import { OverlaySheet } from "@/shared/components/overlay-sheet";
import { toNatureOptions } from "@/modules/reference/features/pokemon/components/nature-options";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { SlotPicker } from "@/shared/components/slot-picker";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";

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

/* A planned Pokémon's build as the shared build fields hold it. */
const toBuildValues = (member: PlanMember): PokemonBuildValues => ({
  abilityId: member.abilityId ? String(member.abilityId) : "",
  gender: member.gender ?? "any",
  heldItemId: member.heldItemId ? String(member.heldItemId) : "",
  moveIds: member.moveIds.map((moveId) =>
    moveId === null ? "" : String(moveId),
  ),
  natureId: member.natureId ? String(member.natureId) : "",
});

const toId = (value: string) => (value ? Number(value) : null);

/* The build fields' changes as the Plan saves them. */
const fromBuildValues = (
  changes: Partial<PokemonBuildValues>,
): Partial<PlanMember> => ({
  ...(changes.abilityId === undefined
    ? {}
    : { abilityId: toId(changes.abilityId) }),
  ...(changes.natureId === undefined
    ? {}
    : { natureId: toId(changes.natureId) }),
  ...(changes.heldItemId === undefined
    ? {}
    : { heldItemId: toId(changes.heldItemId) }),
  ...(changes.gender === undefined
    ? {}
    : { gender: changes.gender === "any" ? null : changes.gender }),
  ...(changes.moveIds === undefined
    ? {}
    : { moveIds: changes.moveIds.map(toId) as PlanMoveSlots }),
});

/*
 * What the build lists: the form's abilities and the natures come with the
 * Planner, its held items and moves load with the build. A saved move its
 * learnset here no longer lists stays visible.
 */
const toBuildChoices = (
  state: PlanMemberOptionsState,
  {
    abilities,
    natures,
    savedMoveIds,
  }: {
    abilities: SelectControlOption[];
    natures: SelectControlOption[];
    savedMoveIds: PlanMember["moveIds"];
  },
): PokemonBuildChoicesState => {
  if (state.status !== "ready") return state;

  const { heldItems, moves, movesOnDevice } = state.options;
  const savedOnly = savedMoveIds.flatMap((moveId) =>
    moveId !== null && !moves.some((move) => move.id === moveId)
      ? [{ label: "A move not in its learnset here", value: String(moveId) }]
      : [],
  );

  return {
    choices: {
      abilities,
      heldItems: toItemOptions(heldItems, "held"),
      moves: [...toMoveSlotOptions(moves), ...savedOnly],
      movesOnDevice,
      natures,
    },
    status: "ready",
  };
};

/*
 * v3's slot sheet (`targetSheet`): one planned Pokémon. Move it to another
 * slot (swapping), give it a note (its role, or why it's here), and, if you like, a build: the
 * ability, nature, gender and held item the version group lets you choose
 * (offered only when its capability profile supports them) and four moves.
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
  const [buildOpenFor, setBuildOpenFor] = useState<number | null>(null);
  /* The sheet's own edits and the slot it moves to, until Save. */
  const [draft, setDraft] = useState<Partial<PlanMember>>({});
  const [draftSlot, setDraftSlot] = useState<number | null>(null);
  const [draftFor, setDraftFor] = useState<number | null>(null);
  const [isDiscardOpen, setIsDiscardOpen] = useState(false);
  /*
   * On a phone the slot picker waits behind Move, so the Pokémon and its
   * note come first.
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
  /* A build with anything in it stays open; an empty one opens on request. */
  const isBuildOpen = Boolean(
    shown &&
    member &&
    (buildOpenFor === shown.index || hasPokemonBuild(toBuildValues(member))),
  );
  /* Its held items and moves load once the build opens. */
  const memberOptions = usePlanMemberOptions({
    enabled: isBuildOpen,
    formId: member?.formId ?? 0,
    versionGroupSlug: versionGroup.slug,
  });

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
    if (targetSlot !== slotIndex) onMove(slotIndex, targetSlot);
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
  const primaryType = pokemon.types[0]?.slug;

  return (
    <OverlaySheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) requestClose();
      }}
      description={`Plan slot ${slotIndex + 1}`}
      title={pokemon.name}
      meta={
        <PokemonTypeList
          types={pokemon.types}
          badgeDisplay="icon-label"
          badgeSize="sm"
          className="flex flex-wrap gap-1.5"
        />
      }
      headBleed
      head={pokemonSheetHead({
        imageUrl: pokemon.imageUrl,
        name: pokemon.name,
        planned: true,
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
            <Link
              href={appRoutes.codexPokemonEntry(
                versionGroup.slug,
                pokemon.speciesSlug,
              )}
              className={buttonVariants({ variant: "secondary" })}
            >
              <AppIcon icon={appIcons.modules.codex} inline="start" />
              Open in Codex
            </Link>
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
          {isSlotShown ? (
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
          ) : null}

          <SheetSection
            title="Note"
            aside="Its role, or why this one"
            className="max-md:order-first"
          >
            <Textarea
              id="plan-slot-note"
              aria-label="Note"
              rows={2}
              maxLength={5000}
              value={member.notes ?? ""}
              placeholder="For example, a special sweeper that answers the Water gym"
              onChange={(event) =>
                change({ notes: event.currentTarget.value || null })
              }
            />
          </SheetSection>

          <PokemonBuildSection
            id="plan-slot"
            gameName={versionGroup.name}
            emptyLabel="Any"
            emptyMoveLabel="Any move"
            offers={{
              ability: buildFields.ability,
              gender: buildFields.gender,
              heldItem: buildFields.heldItem,
              nature: buildFields.nature,
            }}
            open={isBuildOpen}
            onOpen={() => setBuildOpenFor(slotIndex)}
            readOnly={readOnly}
            values={toBuildValues(member)}
            choices={toBuildChoices(memberOptions, {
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
              savedMoveIds: member.moveIds,
            })}
            onChange={(changes) => change(fromBuildValues(changes))}
            onRemove={() => {
              setBuildOpenFor(null);
              change({
                abilityId: null,
                gender: null,
                heldItemId: null,
                moveIds: emptyPlanMoveSlots(),
                natureId: null,
              });
            }}
          />
        </div>
      </fieldset>

      <AlertDialog open={isDiscardOpen} onOpenChange={setIsDiscardOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You changed {pokemon.name} without saving. Closing now keeps it as
              it was.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setIsDiscardOpen(false);
                onClose();
              }}
            >
              Discard changes
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </OverlaySheet>
  );
};
