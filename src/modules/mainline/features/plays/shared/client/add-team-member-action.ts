import { notifyLocalSave } from "@/platform/local-db/local-db-context";
import { z } from "zod";

import { readLocalClaims } from "@/platform/local-db/local-claims";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import { playIdSchema } from "@/modules/mainline/features/plays/shared/utils/play-input-schemas";
import {
  parseInput,
  positiveIntegerSchema,
} from "@/shared/utils/input-schemas";

import {
  mainlineTeamRosterStates,
  MainlineTeamValidationError,
  validateUpdateMainlinePlayPokemon,
  type UpdateMainlinePlayPokemonInput,
} from "@/modules/mainline/features/plays/shared/utils/team-member-validation";
import { assertAddedBuildOffered } from "@/modules/mainline/features/plays/shared/client/add-team-member-build-check";
import { addMainlinePlayPokemon } from "@/modules/mainline/features/plays/shared/client/add-team-member-command";
import { createMainlineTeamRepository } from "@/modules/mainline/features/plays/shared/client/team-repository";
import { updatePlayPokemon } from "@/modules/mainline/features/plays/shared/client/team-member-update-command";
import {
  findOpenRosterSlot,
  type TeamMemberActionResult,
} from "@/modules/mainline/features/plays/shared/client/team-member-action-support";

export type AddTeamMemberInput = {
  /* Everything its sheet holds, null where it was not recorded. */
  details: UpdateMainlinePlayPokemonInput;
  formId: number;
  playId: string;
  placement: "reserve" | "team";
  speciesId: number;
};

const addTeamMemberInputSchema = z.object({
  playId: playIdSchema,
  placement: z.enum(["reserve", "team"], {
    error: "Pick the team or the reserve.",
  }),
  speciesId: positiveIntegerSchema(
    "That Pokémon isn't in this Play's Pokédex.",
  ),
  formId: positiveIntegerSchema("That Pokémon isn't in this Play's Pokédex."),
});

/* What `add_mainline_play_pokemon` doesn't take: Edit's save records it. */
const hasMoreDetails = (details: UpdateMainlinePlayPokemonInput) =>
  details.ballItemId !== null ||
  details.gender !== "unknown" ||
  details.hasGigantamaxFactor ||
  details.metLevel !== null ||
  details.metLocation !== null ||
  details.metLocationId !== null ||
  details.notes !== null ||
  details.teraTypeId !== null;

/*
 * Add Pokémon (v3 `addMonSheet`): a species of the Play's Pokédexes joins
 * the first open slot of the team or the reserve through
 * `add_mainline_play_pokemon`, and the moment joins History. The slot is
 * picked here, so two quick adds can't both claim the same one. The facts
 * that call doesn't take (its ball, where you met it) follow through the
 * save Edit uses. If they can't be saved it is taken off again, so an add
 * never lands half recorded.
 */
export const addMainlinePlayPokemonAction = async (
  rawInput: AddTeamMemberInput,
): Promise<TeamMemberActionResult> => {
  try {
    const input = parseInput(
      addTeamMemberInputSchema,
      rawInput,
      (message) => new MainlineTeamValidationError(message),
    );
    const details = validateUpdateMainlinePlayPokemon(rawInput.details);
    const supabase = await getLocalQueryClient();
    const claimsResult = await readLocalClaims(supabase);

    if (!claimsResult?.data?.claims?.sub) {
      throw new Error("You must be logged in to add Pokémon.");
    }

    const [entryResult] = await Promise.all([
      supabase
        .schema("views")
        .from("mainline_play_pokedex_detail")
        .select("species_id")
        .eq("play_id", input.playId)
        .eq("species_id", input.speciesId)
        .limit(1),
      assertAddedBuildOffered(supabase, {
        build: {
          abilityId: details.abilityId,
          heldItemId: details.heldItemId,
          moveIds: details.moveIds,
          natureId: details.natureId,
        },
        formId: input.formId,
        playId: input.playId,
      }),
    ]);

    if (entryResult.error || !entryResult.data?.length) {
      throw new Error("That Pokémon isn't in this Play's Pokédex.");
    }

    const slot = await findOpenRosterSlot(supabase, {
      placement: input.placement,
      playId: input.playId,
    });
    const result = await addMainlinePlayPokemon({
      input: {
        abilityId: details.abilityId,
        formId: input.formId,
        heldItemId: details.heldItemId,
        isShiny: details.isShiny,
        level: details.level,
        moveIds: details.moveIds,
        natureId: details.natureId,
        nickname: details.nickname,
        playId: input.playId,
        rosterStateId:
          input.placement === "team"
            ? mainlineTeamRosterStates.active
            : mainlineTeamRosterStates.reserve,
        slot,
        speciesId: input.speciesId,
      },
      repository: createMainlineTeamRepository(supabase),
    });

    if (hasMoreDetails(details)) {
      try {
        await updatePlayPokemon(supabase, {
          input: details,
          playId: input.playId,
          playPokemonId: result.playPokemonId,
          pokemon: { form_id: input.formId, species_id: input.speciesId },
        });
      } catch (error) {
        const removal = await supabase
          .schema("gameplay")
          .rpc("remove_mainline_play_pokemon", {
            p_play_pokemon_id: result.playPokemonId,
            p_remove_added_moment: true,
          });

        if (removal.error) {
          /* It stays, so the roster shows it as it was added. */
          notifyLocalSave();
          throw new Error(
            "It was added, but some of its details weren't saved. Edit it to add them.",
            { cause: error },
          );
        }

        throw error;
      }
    }

    notifyLocalSave();

    return {
      message:
        input.placement === "team"
          ? "added to the team"
          : "added to the reserve",
      playPokemonId: result.playPokemonId,
      status: "success",
    };
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Unable to add that Pokémon.",
      status: "error",
    };
  }
};
