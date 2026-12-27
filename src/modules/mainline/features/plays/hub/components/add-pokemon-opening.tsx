"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import { loadMainlinePlayAddPokemonContextAction } from "@/modules/mainline/features/plays/hub/client/add-pokemon-context-action";
import {
  useSheetFocus,
  type FocusWhenGone,
} from "@/modules/mainline/features/plays/hub/client/use-sheet-focus";
import type { MainlinePlayAddPokemonData } from "@/modules/mainline/features/plays/hub/types";
import {
  AddPokemonSheet,
  type AddPokemonPreset,
} from "@/modules/mainline/features/plays/shared/components/add-pokemon-sheet";

/* One opening of the sheet; a new pick is a new opening, read afresh. */
type Opening = {
  data: MainlinePlayAddPokemonData;
  id: number;
  isOpen: boolean;
  playId: string;
  preset: AddPokemonPreset | null;
};

/*
 * Add Pokémon over the page you are on, away from the Play's Roster (the
 * Codex's "Add to a Play", the phone's +): `open` reads the Play's team
 * and rules, then opens the sheet; `sheet` is the sheet to render. Adding
 * keeps you where you are, and its toast offers the Play's Roster;
 * cancelling leaves nothing changed. Where adding takes away what opened it
 * (Overview's open slot), `getFocusWhenGone` says where focus goes instead.
 */
export const useAddPokemonOpening = ({
  getFocusWhenGone,
}: { getFocusWhenGone?: FocusWhenGone } = {}) => {
  const { finalFocus, noteOpener } = useSheetFocus(getFocusWhenGone);
  const [opening, setOpening] = useState<Opening | null>(null);
  const [isOpening, startOpening] = useTransition();

  const open = (playId: string, preset: AddPokemonPreset | null = null) => {
    /* One is already opening: what opened it stays usable so focus stays put. */
    if (isOpening) return;

    noteOpener();
    startOpening(async () => {
      let result: Awaited<
        ReturnType<typeof loadMainlinePlayAddPokemonContextAction>
      >;

      try {
        result = await loadMainlinePlayAddPokemonContextAction({ playId });
      } catch {
        toast.error("Unable to open this Play. Try again.");
        return;
      }

      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      setOpening((current) => ({
        data: result.data,
        id: (current?.id ?? 0) + 1,
        isOpen: true,
        playId,
        preset,
      }));
    });
  };

  const sheet = opening ? (
    <AddPokemonSheet
      key={opening.id}
      finalFocus={finalFocus}
      mechanics={opening.data.mechanics}
      onOpenChange={(isOpen) =>
        setOpening((current) => current && { ...current, isOpen })
      }
      open={opening.isOpen}
      playId={opening.playId}
      preset={opening.preset}
      reserveCount={opening.data.reserveCount}
      rosterHref={appRoutes.mainlinePlayTeam(opening.playId)}
      ruleChecks={opening.data.ruleChecks}
      teamCount={opening.data.teamCount}
    />
  ) : null;

  return { isOpening, open, sheet };
};
