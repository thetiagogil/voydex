import { z } from "zod";

import { readLocalClaims } from "@/platform/local-db/local-claims";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import { playIdSchema } from "@/modules/mainline/features/plays/shared/utils/play-input-schemas";
import { parseInput } from "@/shared/utils/input-schemas";

import {
  readMainlinePlayPokemonChoices,
  type PokemonChoices,
} from "@/modules/mainline/features/plays/shared/client/pokemon-choices-reader";

export type PokemonChoicesActionResult =
  | ({
      status: "success";
      /* The Play's game, for a Pokémon's Codex entry in it. */
      versionGroupSlug: string | null;
    } & PokemonChoices)
  | { message: string; status: "error" };

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/* A slug that isn't one is ignored: the sheet then opens without a preset. */
const optionalSlugSchema = z
  .unknown()
  .transform((value) =>
    typeof value === "string" && slugPattern.test(value) ? value : null,
  );

const pokemonChoicesInputSchema = z.object({
  playId: playIdSchema,
  speciesSlug: optionalSlugSchema,
  formSlug: optionalSlugSchema,
});

/*
 * The Add Pokémon sheet loads its choices when it opens, so the Roster
 * itself stays light. A Server Action because the sheet is a Client
 * Component; it only reads, as the signed-in owner.
 */
export const loadMainlinePlayPokemonChoicesAction = async (input: {
  formSlug?: string | null;
  playId: string;
  speciesSlug?: string | null;
}): Promise<PokemonChoicesActionResult> => {
  try {
    const { formSlug, playId, speciesSlug } = parseInput(
      pokemonChoicesInputSchema,
      input,
    );

    const supabase = await getLocalQueryClient();
    const claimsResult = await readLocalClaims(supabase);
    const userId = claimsResult?.data?.claims?.sub;

    if (!userId) {
      throw new Error("You must be logged in to add Pokémon.");
    }

    const playResult = await supabase
      .schema("views")
      .from("mainline_play_summary")
      .select("generation_id, version_group_slug")
      .eq("play_id", playId)
      .eq("user_id", userId)
      .maybeSingle();

    if (playResult.error || !playResult.data) {
      throw new Error("This Play isn't available.");
    }

    const preset = speciesSlug ? { formSlug, speciesSlug } : null;
    const choices = await readMainlinePlayPokemonChoices(supabase, {
      generationId: playResult.data.generation_id,
      playId,
      preset,
    });

    return {
      status: "success",
      versionGroupSlug: playResult.data.version_group_slug,
      ...choices,
    };
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Unable to load Pokémon.",
      status: "error",
    };
  }
};
