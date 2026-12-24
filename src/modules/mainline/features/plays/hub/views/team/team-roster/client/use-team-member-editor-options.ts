"use client";

import { useEffect, useState } from "react";

import { useLocalDataRevision } from "@/platform/local-db/local-db-context";
import type { TeamMemberEditorOptions } from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";

import { loadTeamMemberEditorOptionsAction } from "./team-member-editor-options-action";

export type TeamMemberEditorOptionsState =
  | { status: "loading" }
  | { message: string; status: "error" }
  | { options: TeamMemberEditorOptions; status: "ready" };

/*
 * What a Pokémon's editor offers (natures, abilities, items, moves, where it
 * can evolve), read each time it opens, again once it evolves or changes
 * form (`formId`), and once the game's moves come in, if they weren't on
 * the device. Both ways its sheet edits (as a form, or saving at once)
 * share it.
 */
export const useTeamMemberEditorOptions = ({
  formId,
  open,
  playId,
  playPokemonId,
}: {
  formId: number | null;
  open: boolean;
  playId: string;
  playPokemonId: string;
}) => {
  const [state, setState] = useState<TeamMemberEditorOptionsState>({
    status: "loading",
  });
  const options = state.status === "ready" ? state.options : null;
  const movesRevision = useLocalDataRevision(
    options !== null && !options.movesOnDevice,
  );

  useEffect(() => {
    if (!open || !playPokemonId) {
      return;
    }

    let isCurrent = true;

    void loadTeamMemberEditorOptionsAction({ playId, playPokemonId }).then(
      (result) => {
        if (!isCurrent) {
          return;
        }

        setState(
          result.status === "error"
            ? { message: result.message, status: "error" }
            : { options: result.options, status: "ready" },
        );
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [formId, movesRevision, open, playId, playPokemonId]);

  return { options, state };
};
