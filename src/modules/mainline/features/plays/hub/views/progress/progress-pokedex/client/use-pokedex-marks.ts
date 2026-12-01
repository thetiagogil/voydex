"use client";

import { toast } from "sonner";

import { useOptimisticMarks } from "@/modules/mainline/features/plays/shared/client/use-optimistic-marks";

import { getPokedexEntryState } from "../data/pokedex-progress-model";
import type {
  MainlinePlayProgressPokedexData,
  PokedexProgressState,
} from "../types";
import {
  updatePokedexSpeciesProgress,
  updatePokedexSpeciesProgressBulk,
} from "./pokedex-progress-action";

/* Each species once, at its furthest state across the Play's Pokédexes. */
const buildInitialProgressState = (data: MainlinePlayProgressPokedexData) => {
  const stateBySpeciesId = new Map<number, PokedexProgressState>();

  for (const entry of data.scopes.flatMap((scope) => scope.entries)) {
    const current = stateBySpeciesId.get(entry.speciesId);

    if (
      !current ||
      entry.state === "caught" ||
      (entry.state === "seen" && current === "missing")
    ) {
      stateBySpeciesId.set(entry.speciesId, entry.state);
    }
  }

  return stateBySpeciesId;
};

/*
 * Marking a Play's Pokédex, the same from its page and from the phone's +:
 * a mark shows at once while it saves, and a species already saving or
 * already in that state is left alone. Several at once say so in a toast.
 * Marks saved from the other place show here once the data is read again.
 */
export const usePokedexMarks = (
  data: MainlinePlayProgressPokedexData,
  playId: string,
) => {
  const {
    isPending: isSpeciesPending,
    mark,
    valueById: stateBySpeciesId,
  } = useOptimisticMarks(() => buildInitialProgressState(data), data);

  const updateSpeciesStates = async (
    requestedSpeciesIds: number[],
    state: PokedexProgressState,
  ) => {
    const entriesBySpeciesId = new Map(
      data.scopes
        .flatMap((scope) => scope.entries)
        .map((entry) => [entry.speciesId, entry] as const),
    );
    const previous = new Map<number, PokedexProgressState>();

    for (const speciesId of new Set(requestedSpeciesIds)) {
      const entry = entriesBySpeciesId.get(speciesId);

      if (!entry || isSpeciesPending(speciesId)) {
        continue;
      }

      const previousState = getPokedexEntryState(entry, stateBySpeciesId);

      if (previousState !== state) {
        previous.set(speciesId, previousState);
      }
    }

    const speciesIds = [...previous.keys()];

    if (!speciesIds.length) {
      return;
    }

    const result = await mark({
      fallbackError: "Unable to update Pokédex progress.",
      next: new Map(speciesIds.map((speciesId) => [speciesId, state])),
      previous,
      save: () =>
        speciesIds.length === 1
          ? updatePokedexSpeciesProgress({
              playId,
              speciesId: speciesIds[0],
              state,
            })
          : updatePokedexSpeciesProgressBulk({ playId, speciesIds, state }),
    });

    if (result && speciesIds.length > 1) {
      toast.success(result.message);
    }
  };

  return { isSpeciesPending, stateBySpeciesId, updateSpeciesStates };
};
