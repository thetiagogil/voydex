"use client";

import { useId, useState, useTransition } from "react";
import { toast } from "sonner";

import { pokemonSheetHead } from "@/modules/mainline/shared/components/pokemon-sheet-head";
import { OverlaySheet } from "@/shared/components/overlay-sheet";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { Button } from "@/shared/components/ui/button";
import { FieldError } from "@/shared/components/ui/field";
import { Spinner } from "@/shared/components/ui/spinner";

import { useTeamMemberEditorOptions } from "../../client/use-team-member-editor-options";
import { updateMainlinePlayPokemonAction } from "../../client/team-member-mutation-actions";
import {
  getTeamMemberEditorChanges,
  getTeamMemberEditorOptionName,
  getTeamMemberEditorSupport,
  getTeamMemberEditorValues,
  toUpdateTeamMemberInput,
  type TeamMemberEditorField,
  type TeamMemberEditorValues,
} from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";
import { getTeamMemberPlaceLabel } from "../../utils/team-member-display";
import { TeamMemberEditorActions } from "./team-member-editor-actions";
import { TeamMemberEditorDetailsStep } from "./team-member-editor-details-step";
import { TeamMemberEditorMovesStep } from "./team-member-editor-moves-step";
import { TeamMemberEditorNotesStep } from "./team-member-editor-notes-step";
import { TeamMemberEditorReview } from "./team-member-editor-review";
import { TeamMemberEditorWhereStep } from "./team-member-editor-where-step";
import { TeamMemberEditorWhoStep } from "./team-member-editor-who-step";
import { FactRow } from "@/shared/components/fact-row";
import { LevelMark } from "@/modules/reference/features/pokemon/components/level-mark";

/*
 * Edit Pokémon (v3 `editor`): a side sheet over the Roster (a bottom sheet
 * on phones). Who, Forms, Slot, Details, Moves and Notes, then Review changes before
 * Save. Only what the Play's game records is offered. Evolve, Change form,
 * Replace and Retire act straight away from the head; a pick in Slot only
 * previews the move, which Save applies after the fields; Delete record is
 * for mistakes.
 */
export const TeamMemberEditorSheet = ({
  canGigantamax,
  mechanics,
  member,
  onMove,
  onOpenChange,
  onReplace,
  open,
  playId,
  roster,
}: {
  /* It reaches a Gigantamax form, so the Gigantamax Factor is offered. */
  canGigantamax: boolean;
  mechanics: GameMechanicsProfile;
  member: MainlinePlayTeamMember;
  onMove: (playPokemonId: string, toSlot: number) => void;
  onOpenChange: (open: boolean) => void;
  /* Opens the species picker to choose who takes its place. */
  onReplace: () => void;
  open: boolean;
  playId: string;
  roster: readonly MainlinePlayTeamMember[];
}) => {
  const id = useId();
  const initial = getTeamMemberEditorValues(member);
  const [values, setValues] = useState(initial);
  const [isReviewing, setIsReviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /*
   * Each opening starts from what is saved now: a drag on the roster, an
   * Undo or a save since the last opening must not leave a stale draft
   * (a slot it no longer sits in would read as a change).
   */
  const [wasOpen, setWasOpen] = useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);

    if (open) {
      setValues(initial);
      setIsReviewing(false);
      setError(null);
    }
  }
  const [isSaving, startSaving] = useTransition();
  const playPokemonId = member.play_pokemon_id ?? "";
  const name = getPlayTeamMemberName(member);
  const { options, state: optionsState } = useTeamMemberEditorOptions({
    formId: member.form_id,
    open,
    playId,
    playPokemonId,
  });
  const supports = getTeamMemberEditorSupport(mechanics, {
    canGigantamax,
    hasGigantamaxFactor: member.has_gigantamax_factor === true,
  });

  const nameOf = (field: TeamMemberEditorField, value: string) =>
    getTeamMemberEditorOptionName({ initial, member, options }, field, value);

  const changes = getTeamMemberEditorChanges(initial, values, nameOf);
  const edited = (field: TeamMemberEditorField) =>
    changes.some((change) => change.field === field);

  const change = <TField extends TeamMemberEditorField>(
    field: TField,
    value: TeamMemberEditorValues[TField],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    setError(null);
  };

  const revert = (field: TeamMemberEditorField) => {
    setValues((current) => ({ ...current, [field]: initial[field] }));
  };

  const close = (nextOpen: boolean) => {
    if (isSaving) {
      return;
    }

    onOpenChange(nextOpen);

    if (!nextOpen) {
      setValues(initial);
      setIsReviewing(false);
      setError(null);
    }
  };

  const save = () => {
    const hasFieldChanges = changes.some((item) => item.field !== "slot");
    const toSlot = edited("slot") ? Number(values.slot) : null;

    startSaving(async () => {
      try {
        if (hasFieldChanges) {
          const result = await updateMainlinePlayPokemonAction({
            changes: toUpdateTeamMemberInput(values, supports),
            playId,
            playPokemonId,
          });

          if (result.status === "error") {
            setError(result.message);
            return;
          }

          toast.success(
            `${values.nickname.trim() || member.species_name} saved`,
          );
        }

        onOpenChange(false);
        setIsReviewing(false);

        /* The move is its own save, with its own toast and Undo. */
        if (toSlot !== null) {
          onMove(playPokemonId, toSlot);
        }
      } catch (saveError) {
        setError(
          saveError instanceof Error
            ? saveError.message
            : "Unable to save those changes.",
        );
      }
    });
  };

  const placeLabel = getTeamMemberPlaceLabel(member);
  const primaryTypeSlug =
    member.primaryType && isPokemonTypeSlug(member.primaryType.slug)
      ? member.primaryType.slug
      : null;

  const stepProps = { change, edited, id, values };
  const details = (
    <form
      id={`${id}-form`}
      className="grid gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <TeamMemberEditorWhoStep
        {...stepProps}
        member={member}
        supportsGender={supports.gender}
        supportsGigantamax={supports.gigantamax}
      />
      <TeamMemberEditorWhereStep
        member={member}
        onPick={(slot) => change("slot", String(slot))}
        roster={roster}
        slot={Number(values.slot)}
      />
      <TeamMemberEditorDetailsStep
        {...stepProps}
        member={member}
        optionsState={optionsState}
        supports={supports}
      />
      {options ? (
        <TeamMemberEditorMovesStep
          change={change}
          edited={edited}
          member={member}
          options={options}
          values={values}
        />
      ) : null}
      <TeamMemberEditorNotesStep {...stepProps} />
    </form>
  );

  return (
    <OverlaySheet
      open={open}
      onOpenChange={close}
      size="lg"
      description={placeLabel}
      title={name}
      meta={
        <div className="grid gap-2">
          <FactRow
            as="p"
            className="text-ink-2 copy-note"
            facts={[
              /* What is saved, like the name above it, never the unsaved form. */
              member.species_name,
              member.level ? <LevelMark>{member.level}</LevelMark> : null,
            ]}
          />
          <PokemonTypeList
            primaryType={member.primaryType}
            secondaryType={member.secondaryType}
            badgeDisplay="icon-label"
            badgeSize="sm"
            className="flex gap-1.5"
          />
        </div>
      }
      headBleed
      head={pokemonSheetHead({
        imageUrl: getPlayTeamMemberImageUrl(member),
        name,
        type: primaryTypeSlug,
        actions: (
          <TeamMemberEditorActions
            member={member}
            options={options}
            onDone={() => close(false)}
            onReplace={onReplace}
            playId={playId}
          />
        ),
      })}
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            className="mr-auto"
            disabled={!changes.length}
            onClick={() => setIsReviewing((current) => !current)}
          >
            {changes.length
              ? `${isReviewing ? "Hide" : "Review"} ${changes.length} ${changes.length === 1 ? "change" : "changes"}`
              : "No changes yet"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={isSaving}
            onClick={() => close(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={`${id}-form`}
            disabled={isSaving || !changes.length}
            aria-busy={isSaving}
          >
            {isSaving ? <Spinner data-icon="inline-start" /> : null}
            Save
          </Button>
        </>
      }
    >
      {/* Review hides the form, but Save still submits it. */}
      <div hidden={isReviewing}>{details}</div>
      {isReviewing ? (
        <TeamMemberEditorReview changes={changes} id={id} onRevert={revert} />
      ) : null}
      {error ? <FieldError className="mt-4">{error}</FieldError> : null}
    </OverlaySheet>
  );
};
