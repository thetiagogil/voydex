"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getTeamMemberEditorChanges,
  getTeamMemberEditorOptionName,
  getTeamMemberEditorValues,
  toUpdateTeamMemberInput,
  type TeamMemberEditorField,
  type TeamMemberEditorOptions,
  type TeamMemberEditorSupport,
  type TeamMemberEditorValues,
} from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";

import { updateMainlinePlayPokemonAction } from "./team-member-mutation-actions";

/*
 * Editing a Pokémon as a form (tablets and computers): nothing is saved
 * until Save, and its changes can be reviewed and taken back first. A pick
 * in Slot is a change like any other, which Save applies after the fields
 * as a move of its own.
 */
export const useTeamMemberDraftEdit = ({
  isActive,
  member,
  onMove,
  onSaved,
  options,
  playId,
  supports,
}: {
  /* The form shows. */
  isActive: boolean;
  member: MainlinePlayTeamMember;
  onMove: (playPokemonId: string, toSlot: number) => void;
  /* Everything is saved but the move, which says so itself. */
  onSaved: () => void;
  options: TeamMemberEditorOptions | null;
  playId: string;
  supports: TeamMemberEditorSupport;
}) => {
  const playPokemonId = member.play_pokemon_id ?? "";
  const initial = getTeamMemberEditorValues(member);
  const [values, setValues] = useState(initial);
  const [isReviewing, setIsReviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();
  /*
   * Each time the form shows it starts from what is saved now: a drag on
   * the roster, an Undo or a save since the last time must not leave a
   * stale draft (a slot it no longer sits in would read as a change).
   */
  const [wasActive, setWasActive] = useState(isActive);

  if (isActive !== wasActive) {
    setWasActive(isActive);

    if (isActive) {
      setValues(initial);
      setIsReviewing(false);
      setError(null);
    }
  }

  const changes = getTeamMemberEditorChanges(initial, values, (field, value) =>
    getTeamMemberEditorOptionName({ initial, member, options }, field, value),
  );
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

        onSaved();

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

  return {
    change,
    changes,
    edited,
    error,
    isReviewing,
    isSaving,
    revert,
    save,
    toggleReview: () => setIsReviewing((current) => !current),
    values,
  };
};
