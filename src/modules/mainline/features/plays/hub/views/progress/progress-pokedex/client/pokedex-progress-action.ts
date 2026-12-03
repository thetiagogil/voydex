import { notifyLocalSave } from "@/platform/local-db/local-db-context";
import { z } from "zod";

import { readLocalClaims } from "@/platform/local-db/local-claims";
import { readPlayTracking } from "@/modules/mainline/features/plays/hub/client/play-tracking-reader";
import { playIdSchema } from "@/modules/mainline/features/plays/shared/utils/play-input-schemas";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import {
  parseInput,
  positiveIntegerSchema,
} from "@/shared/utils/input-schemas";

import { POKEDEX_PROGRESS_SECTION_SIZE } from "../data/pokedex-progress-model";
import {
  getKeptCaughtAt,
  getKeptSeenAt,
  type PokedexProgressRecord,
  splitCaughtOnlyUncatch,
} from "../data/pokedex-progress-records";
import type { PokedexProgressState } from "../types";

export type PokedexProgressActionResult = {
  message: string;
  /*
   * What was recorded for these Pokémon before the save, dates included, so
   * Undo can put it back as it was. One with no record had none.
   */
  previousRecords?: PokedexProgressRecord[];
  status: "error" | "success";
};

const speciesIdsMessage =
  "Between 1 and 60 valid Pokémon species are required.";

const speciesIdsSchema = z
  .array(positiveIntegerSchema(speciesIdsMessage), {
    error: speciesIdsMessage,
  })
  .transform((speciesIds) => [...new Set(speciesIds)])
  .refine(
    (speciesIds) =>
      speciesIds.length > 0 &&
      speciesIds.length <= POKEDEX_PROGRESS_SECTION_SIZE,
    { error: speciesIdsMessage },
  );

const pokedexProgressInputSchema = z.object({
  playId: playIdSchema,
  speciesIds: speciesIdsSchema,
  state: z.enum(
    ["missing", "seen", "caught"] satisfies PokedexProgressState[],
    {
      error: "Unknown Pokédex progress state.",
    },
  ),
});

const recordMessage = "A Pokédex record to bring back is not valid.";
/* A date as the device's database wrote it, in whichever form it reads it. */
const recordDateSchema = z
  .string({ error: recordMessage })
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    error: recordMessage,
  });

const pokedexProgressRestoreSchema = z.object({
  playId: playIdSchema,
  records: z.array(
    z.object({
      caught_at: recordDateSchema.nullable(),
      is_caught: z.boolean({ error: recordMessage }),
      is_seen: z.boolean({ error: recordMessage }),
      seen_at: recordDateSchema.nullable(),
      species_id: positiveIntegerSchema(recordMessage),
    }),
  ),
  speciesIds: speciesIdsSchema,
});

/*
 * Opens a Play's Pokédex for a write: the device's database, once it holds
 * a trainer and every one of the Pokémon is in the Play's Pokédex.
 */
const openPokedexProgress = async (playId: string, speciesIds: number[]) => {
  const supabase = await getLocalQueryClient();
  const claimsResult = await readLocalClaims(supabase);

  if (!claimsResult?.data?.claims?.sub) {
    throw new Error("You must be signed in to update Pokédex progress.");
  }

  const speciesResult = await supabase
    .schema("views")
    .from("mainline_play_pokedex_detail")
    .select("species_id")
    .eq("play_id", playId)
    .in("species_id", speciesIds);

  if (speciesResult.error) {
    throw new Error(speciesResult.error.message);
  }

  const availableSpeciesIds = new Set(
    speciesResult.data.map((entry) => entry.species_id),
  );

  if (speciesIds.some((speciesId) => !availableSpeciesIds.has(speciesId))) {
    throw new Error(
      "One or more Pokémon are not available in the Play's Pokédex.",
    );
  }

  const progressTable = () =>
    supabase.schema("gameplay").from("mainline_play_pokedex_species_progress");
  const clearRecords = async (clearedSpeciesIds: number[]) => {
    if (!clearedSpeciesIds.length) return;

    const deleteResult = await progressTable()
      .delete()
      .eq("play_id", playId)
      .in("species_id", clearedSpeciesIds);

    if (deleteResult.error) {
      throw new Error(deleteResult.error.message);
    }
  };

  return { clearRecords, progressTable, supabase };
};

const updatePokedexSpeciesProgressBatch = async (input: {
  playId: string;
  speciesIds: number[];
  state: string;
}): Promise<PokedexProgressActionResult> => {
  try {
    const {
      playId,
      speciesIds: uniqueSpeciesIds,
      state,
    } = parseInput(pokedexProgressInputSchema, input);

    const { clearRecords, progressTable, supabase } = await openPokedexProgress(
      playId,
      uniqueSpeciesIds,
    );
    const { pokedexMode } = await readPlayTracking(supabase, playId);
    const recordsResult = await progressTable()
      .select("caught_at, is_caught, is_seen, seen_at, species_id")
      .eq("play_id", playId)
      .in("species_id", uniqueSpeciesIds);

    if (recordsResult.error) {
      throw new Error(recordsResult.error.message);
    }

    const previousRecords: PokedexProgressRecord[] = recordsResult.data;

    if (state === "missing" && pokedexMode === "caught_only") {
      /*
       * Caught only has no Seen: un-catching clears the Pokémon, unless you
       * had marked it Seen before catching it.
       */
      const { clearedSpeciesIds, keptSeenSpeciesIds } =
        splitCaughtOnlyUncatch(previousRecords);

      await clearRecords(clearedSpeciesIds);

      if (keptSeenSpeciesIds.length) {
        const uncatchResult = await progressTable()
          .update({ caught_at: null, is_caught: false })
          .eq("play_id", playId)
          .in("species_id", keptSeenSpeciesIds);

        if (uncatchResult.error) {
          throw new Error(uncatchResult.error.message);
        }
      }
    } else if (state === "missing") {
      await clearRecords(uniqueSpeciesIds);
    } else {
      const recordedAt = new Date().toISOString();
      const recordBySpeciesId = new Map(
        previousRecords.map((record) => [record.species_id, record]),
      );
      const upsertResult = await progressTable().upsert(
        uniqueSpeciesIds.map((speciesId) => {
          const record = recordBySpeciesId.get(speciesId);

          return {
            caught_at:
              state === "caught" ? getKeptCaughtAt(record, recordedAt) : null,
            is_caught: state === "caught",
            is_seen: true,
            play_id: playId,
            seen_at: getKeptSeenAt(record, recordedAt),
            species_id: speciesId,
          };
        }),
        {
          onConflict: "play_id,species_id",
        },
      );

      if (upsertResult.error) {
        throw new Error(upsertResult.error.message);
      }
    }

    notifyLocalSave();

    return {
      message:
        uniqueSpeciesIds.length === 1
          ? "Pokédex progress updated."
          : `${uniqueSpeciesIds.length} Pokédex entries updated.`,
      previousRecords,
      status: "success",
    };
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Unable to update Pokédex progress.",
      status: "error",
    };
  }
};

export const updatePokedexSpeciesProgress = async ({
  playId,
  speciesId,
  state,
}: {
  playId: string;
  speciesId: number;
  state: string;
}): Promise<PokedexProgressActionResult> =>
  updatePokedexSpeciesProgressBatch({
    playId,
    speciesIds: [speciesId],
    state,
  });

export const updatePokedexSpeciesProgressBulk = async ({
  playId,
  speciesIds,
  state,
}: {
  playId: string;
  speciesIds: number[];
  state: string;
}): Promise<PokedexProgressActionResult> =>
  updatePokedexSpeciesProgressBatch({
    playId,
    speciesIds,
    state,
  });

/*
 * Undo for a Pokédex save: puts these Pokémon back as they were recorded
 * before it, with the dates they were first seen and caught, and clears the
 * ones that had no record.
 */
export const restorePokedexSpeciesProgress = async (input: {
  playId: string;
  records: PokedexProgressRecord[];
  speciesIds: number[];
}): Promise<PokedexProgressActionResult> => {
  try {
    const { playId, records, speciesIds } = parseInput(
      pokedexProgressRestoreSchema,
      input,
    );
    const { clearRecords, progressTable } = await openPokedexProgress(
      playId,
      speciesIds,
    );
    const restoredRecords = records.filter((record) =>
      speciesIds.includes(record.species_id),
    );
    const restoredSpeciesIds = new Set(
      restoredRecords.map((record) => record.species_id),
    );

    await clearRecords(
      speciesIds.filter((speciesId) => !restoredSpeciesIds.has(speciesId)),
    );

    if (restoredRecords.length) {
      const upsertResult = await progressTable().upsert(
        restoredRecords.map((record) => ({ ...record, play_id: playId })),
        { onConflict: "play_id,species_id" },
      );

      if (upsertResult.error) {
        throw new Error(upsertResult.error.message);
      }
    }

    notifyLocalSave();

    return { message: "Pokédex progress brought back.", status: "success" };
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Unable to bring back Pokédex progress.",
      status: "error",
    };
  }
};
