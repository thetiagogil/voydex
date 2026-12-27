import { z } from "zod";

import { readLocalClaims } from "@/platform/local-db/local-claims";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import { playIdSchema } from "@/modules/mainline/features/plays/shared/utils/play-input-schemas";
import {
  gameMechanics,
  resolveGameMechanics,
  supportsGameMechanic,
} from "@/modules/reference/features/games/domain/game-mechanics";
import {
  parseInput,
  positiveIntegerSchema,
} from "@/shared/utils/input-schemas";

import { readTeamMemberEditorOptions } from "@/modules/mainline/features/plays/shared/client/team-member-editor-options-reader";
import type { TeamMemberEditorOptions } from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";
import { readReachesGigantamax } from "@/modules/reference/features/pokemon/server/battle-form-reader";

export type PokemonBuildOptionsResult =
  | {
      /* It reaches a Gigantamax form here, so its Factor is offered. */
      canGigantamax: boolean;
      options: TeamMemberEditorOptions;
      status: "success";
    }
  | { message: string; status: "error" };

const pokemonBuildOptionsInputSchema = z.object({
  playId: playIdSchema,
  formId: positiveIntegerSchema("That Pokémon isn't in this Play's Pokédex."),
  speciesId: positiveIntegerSchema(
    "That Pokémon isn't in this Play's Pokédex.",
  ),
});

/*
 * Add Pokémon loads what the picked form can record in the Play's exact
 * game once it is picked, the same choices Edit offers.
 * It only reads, as the signed-in owner.
 */
export const loadPokemonBuildOptionsAction = async (input: {
  formId: number;
  playId: string;
  speciesId: number;
}): Promise<PokemonBuildOptionsResult> => {
  try {
    const { formId, playId, speciesId } = parseInput(
      pokemonBuildOptionsInputSchema,
      input,
    );
    const supabase = await getLocalQueryClient();
    const claimsResult = await readLocalClaims(supabase);

    if (!claimsResult?.data?.claims?.sub) {
      throw new Error("You must be logged in to add Pokémon.");
    }

    const playResult = await supabase
      .schema("views")
      .from("mainline_play_summary")
      .select("game_id, generation_id, version_group_id")
      .eq("play_id", playId)
      .maybeSingle();
    const play = playResult.data;

    if (
      playResult.error ||
      !play?.game_id ||
      !play.generation_id ||
      !play.version_group_id
    ) {
      throw new Error("This Play isn't available.");
    }

    const mechanics = resolveGameMechanics({
      gameId: play.game_id,
      generationId: play.generation_id,
      versionGroupId: play.version_group_id,
    });
    const [options, canGigantamax] = await Promise.all([
      readTeamMemberEditorOptions(supabase, {
        formId,
        gameId: play.game_id,
        generationId: play.generation_id,
        mechanics,
        playId,
        speciesId,
        versionGroupId: play.version_group_id,
      }),
      supportsGameMechanic(mechanics, gameMechanics.dynamax)
        ? readReachesGigantamax(supabase, formId)
        : false,
    ]);

    return { canGigantamax, options, status: "success" };
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Unable to load what this Pokémon can record.",
      status: "error",
    };
  }
};
