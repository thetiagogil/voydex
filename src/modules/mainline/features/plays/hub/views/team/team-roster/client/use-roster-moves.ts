"use client";

import { useOptimistic, useTransition } from "react";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  applyRosterMove,
  describeRosterMove,
  getRosterMove,
} from "@/modules/mainline/features/plays/shared/utils/roster-moves";

import type { ChangeReport } from "../data/team-member-quick-edit";
import { moveMainlinePlayPokemonAction } from "./team-member-mutation-actions";
import { toastReport } from "./use-sheet-change-report";

/*
 * Moving a Pokémon to another slot, wherever its sheet is open: `roster` is
 * the Play's, redrawn at once while a move saves, and `moveMember` saves it
 * and says so (in a toast, or the sheet's footer) with Undo.
 */
export const useRosterMoves = (
  playId: string,
  savedRoster: MainlinePlayTeamMember[],
) => {
  const [roster, showMove] = useOptimistic(
    savedRoster,
    (current, move: { playPokemonId: string; toSlot: number }) =>
      applyRosterMove(current, move.playPokemonId, move.toSlot),
  );
  const [isMoving, startMoving] = useTransition();

  /* Saves a move; the roster shows it at once and settles when it lands. */
  const saveMove = (
    playPokemonId: string,
    toSlot: number,
    onSaved: () => void,
    report: ChangeReport,
  ) => {
    startMoving(async () => {
      showMove({ playPokemonId, toSlot });
      const result = await moveMainlinePlayPokemonAction({
        playId,
        playPokemonId,
        toSlot,
      });

      if (result.status === "error") {
        report.failed(result.message);
        return;
      }

      onSaved();
    });
  };

  /*
   * A drop, the form's Slot once saved, or the phone sheet's Move; its
   * Undo (in the toast, or the sheet's footer) moves it back.
   */
  const moveMember = (
    playPokemonId: string,
    toSlot: number,
    report: ChangeReport = toastReport,
  ) => {
    const member = roster.find(
      (candidate) => candidate.play_pokemon_id === playPokemonId,
    );
    const fromSlot = member?.slot;
    const move = getRosterMove(roster, playPokemonId, toSlot);

    if (!member || !fromSlot || move.kind === "stay") {
      return;
    }

    if (move.kind === "blocked") {
      report.failed(move.reason);
      return;
    }

    saveMove(
      playPokemonId,
      toSlot,
      () =>
        report.saved(describeRosterMove(member, move), () =>
          saveMove(
            playPokemonId,
            fromSlot,
            () => report.saved("Moved back"),
            report,
          ),
        ),
      report,
    );
  };

  return { isMoving, moveMember, roster };
};
