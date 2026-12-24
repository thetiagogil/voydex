import { z } from "zod";

import { getSignedInTrainerId } from "@/modules/mainline/shared/client/signed-in-trainer";
import {
  getLearnableMoveIds,
  readFormLearnsetRows,
  readHeldItemOptions,
  readMoveOptions,
  type BuildItemOption,
  type BuildMoveOption,
} from "@/modules/mainline/shared/client/build-option-readers";
import {
  gameMechanics,
  resolveVersionGroupMechanics,
  supportsGameMechanic,
  type GameMechanicsProfile,
} from "@/modules/reference/features/games/domain/game-mechanics";
import {
  hasAnyBattleMechanic,
  type BattleReference,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { readBattleReference } from "@/modules/reference/features/pokemon/server/battle-form-reader";
import {
  ensureVersionGroupData,
  readGameMovesOnDevice,
  readVersionGroupOnDevice,
} from "@/platform/local-db/game-downloads";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import {
  parseInput,
  positiveIntegerSchema,
  slugSchema,
} from "@/shared/utils/input-schemas";

export type PlanMemberOptions = {
  /* Its battle forms and Z-Moves here; null when the game has none. */
  battle: {
    mechanics: GameMechanicsProfile;
    reference: BattleReference;
  } | null;
  /* Empty when the version group has no held items. */
  heldItems: BuildItemOption[];
  /* What it can learn in every game of the version group. */
  moves: BuildMoveOption[];
  /* False while the game's moves aren't on the device yet. */
  movesOnDevice: boolean;
};

export type PlanMemberOptionsResult =
  | { options: PlanMemberOptions; status: "success" }
  | { message: string; status: "error" };

const planMemberOptionsInputSchema = z.object({
  formId: positiveIntegerSchema("That Pokémon isn't one Voydex knows."),
  speciesId: positiveIntegerSchema("That Pokémon isn't one Voydex knows."),
  versionGroupSlug: slugSchema("That Pokémon isn't one Voydex knows."),
});

/*
 * The slot sheet loads a planned Pokémon's held items, moves and battle
 * forms when it opens. A Plan is for a whole version group, so a move counts only
 * when every game in it teaches it, and held items only when the group's
 * capability profile has them.
 */
export const loadPlanMemberOptionsAction = async (input: {
  formId: number;
  speciesId: number;
  versionGroupSlug: string;
}): Promise<PlanMemberOptionsResult> => {
  try {
    const { formId, speciesId, versionGroupSlug } = parseInput(
      planMemberOptionsInputSchema,
      input,
    );

    const supabase = await getLocalQueryClient();

    await getSignedInTrainerId(supabase);

    const groupResult = await supabase
      .schema("reference")
      .from("version_groups")
      .select("id, generation_id, parent_version_group_id")
      .eq("slug", versionGroupSlug)
      .maybeSingle();

    if (groupResult.error) {
      throw new Error("Unable to read the Plan's game.");
    }

    const group = groupResult.data;

    if (!group || group.parent_version_group_id !== null) {
      throw new Error("Pick a game for the Plan.");
    }

    /*
     * The Planner opens from its pre-built file, before its game downloads.
     * Offline, a game not on the device yet has no moves or held items to
     * offer: the picker says they come with the internet.
     */
    try {
      await ensureVersionGroupData(group.id);
    } catch (error) {
      if (navigator.onLine || (await readVersionGroupOnDevice(group.id))) {
        throw error;
      }

      return {
        options: {
          battle: null,
          heldItems: [],
          moves: [],
          movesOnDevice: false,
        },
        status: "success",
      };
    }

    const [gamesResult, addOnsResult, learnsets, movesOnDevice] =
      await Promise.all([
        supabase
          .schema("reference")
          .from("games")
          .select("id")
          .eq("version_group_id", group.id),
        /* A Plan covers the game and its add-ons, as the Planner's pool does. */
        supabase
          .schema("reference")
          .from("version_groups")
          .select("id")
          .eq("parent_version_group_id", group.id),
        readFormLearnsetRows(supabase, {
          formId,
          versionGroupId: group.id,
        }),
        readGameMovesOnDevice(group.id),
      ]);

    if (gamesResult.error || addOnsResult.error) {
      throw new Error("Unable to read the Plan's game.");
    }

    const familyVersionGroupIds = [
      group.id,
      ...(addOnsResult.data ?? []).map((addOn) => addOn.id),
    ];

    const gameIds = (gamesResult.data ?? []).map((game) => game.id);
    const mechanics = resolveVersionGroupMechanics({
      gameIds,
      generationId: group.generation_id,
      versionGroupId: group.id,
    });
    const [heldItems, moves, reference] = await Promise.all([
      supportsGameMechanic(mechanics, gameMechanics.heldItems)
        ? readHeldItemOptions(supabase, {
            gameIds,
            versionGroupIds: familyVersionGroupIds,
          })
        : [],
      readMoveOptions(supabase, {
        generationId: group.generation_id,
        learnedBy: { formId, gameIds, versionGroupId: group.id },
        moveIds: getLearnableMoveIds(learnsets, gameIds),
        versionGroupId: group.id,
      }),
      hasAnyBattleMechanic(mechanics)
        ? readBattleReference(supabase, {
            formIds: [formId],
            generationId: group.generation_id,
            mechanics,
            speciesIds: [speciesId],
            versionGroupId: group.id,
          })
        : null,
    ]);

    return {
      options: {
        battle: reference ? { mechanics, reference } : null,
        heldItems,
        moves,
        movesOnDevice,
      },
      status: "success",
    };
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Unable to load its held items and moves.",
      status: "error",
    };
  }
};
