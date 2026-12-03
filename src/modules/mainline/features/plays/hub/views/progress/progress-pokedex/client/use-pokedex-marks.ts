"use client";

import { toast } from "sonner";

import { useOptimisticMarks } from "@/modules/mainline/features/plays/shared/client/use-optimistic-marks";

import {
  getPokedexEntryState,
  getPokedexMarkChangeMessage,
} from "../data/pokedex-progress-model";
import type { PokedexProgressRecord } from "../data/pokedex-progress-records";
import type {
  MainlinePlayProgressPokedexData,
  PokedexProgressState,
} from "../types";
import {
  restorePokedexSpeciesProgress,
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
 * already in that state is left alone. Marking one is silent. Taking a mark
 * away, and a whole range either way (`rangeLabel`), says so in a toast with
 * Undo, which puts back what was recorded with its dates.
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
    /* A range's Mark all or Unmark all, named by its range ("001 – 060"). */
    rangeLabel?: string,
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

    let previousRecords: PokedexProgressRecord[] = [];
    const result = await mark({
      fallbackError: "Unable to update Pokédex progress.",
      next: new Map(speciesIds.map((speciesId) => [speciesId, state])),
      previous,
      save: async () => {
        const saved = await (speciesIds.length === 1
          ? updatePokedexSpeciesProgress({
              playId,
              speciesId: speciesIds[0],
              state,
            })
          : updatePokedexSpeciesProgressBulk({ playId, speciesIds, state }));

        previousRecords = saved.previousRecords ?? [];

        return saved;
      },
    });

    if (!result) {
      return;
    }

    const tapped = entriesBySpeciesId.get(speciesIds[0]);
    const message = getPokedexMarkChangeMessage({
      name:
        speciesIds.length === 1
          ? (tapped?.displayFormName ?? tapped?.speciesName)
          : undefined,
      nextState: state,
      previousStates: [...previous.values()],
      rangeLabel,
    });

    if (message) {
      toast.success(message, {
        action: {
          label: "Undo",
          onClick: () => {
            void mark({
              fallbackError: "Unable to bring back Pokédex progress.",
              next: previous,
              previous: new Map(
                speciesIds.map((speciesId) => [speciesId, state]),
              ),
              save: () =>
                restorePokedexSpeciesProgress({
                  playId,
                  records: previousRecords,
                  speciesIds,
                }),
            });
          },
        },
      });
    }
  };

  return { isSpeciesPending, stateBySpeciesId, updateSpeciesStates };
};
