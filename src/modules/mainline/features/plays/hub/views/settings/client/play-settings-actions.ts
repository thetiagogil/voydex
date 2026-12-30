import { notifyLocalSave } from "@/platform/local-db/local-db-context";
import { z } from "zod";

import { playTrackingSchema, type PlayTracking } from "@/config/play-tracking";
import { readLocalClaims } from "@/platform/local-db/local-claims";
import { playIdSchema } from "@/modules/mainline/features/plays/shared/utils/play-input-schemas";
import {
  libraryNameMaxLength,
  parseLibraryName,
} from "@/modules/mainline/shared/utils/library-names";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import {
  parseInput,
  positiveIntegerSchema,
  uuidSchema,
} from "@/shared/utils/input-schemas";

import type { PlayRuleSelection } from "@/modules/mainline/shared/data/challenge-rule-options";
import { playRuleSelectionSchema } from "@/modules/mainline/shared/utils/play-rule-input";

import type { PlaySettingsChoice } from "../types";
import type { PlayGeneralSettingsInput } from "@/modules/mainline/features/plays/shared/utils/play-general-settings";
import {
  findOrCreateChallengeRule,
  findOrCreateTag,
} from "@/modules/mainline/shared/client/library-choice-commands";
import {
  deleteMainlinePlay,
  readOwnedPlay,
  updatePlayChallengeRules,
  updatePlayExpansions,
  updatePlayTags,
  updatePlayTracking,
} from "./play-settings-commands";
import { updatePlayGeneralSettings } from "@/modules/mainline/features/plays/shared/client/play-general-settings-command";

export type PlaySettingsActionResult = {
  message: string;
  status: "error" | "success";
};

export type PlaySettingsCreateResult =
  | { choice: PlaySettingsChoice; message: string; status: "success" }
  | { message: string; status: "error" };

const expansionIdsSchema = z.array(
  positiveIntegerSchema("Pick expansions from the list."),
  { error: "Pick expansions from the list." },
);
const rulesSchema = z.array(playRuleSelectionSchema, {
  error: "Pick rules from the list.",
});
const tagIdsSchema = z.array(uuidSchema("Pick tags from the list."), {
  error: "Pick tags from the list.",
});

const success = (message: string): PlaySettingsActionResult => ({
  message,
  status: "success",
});

const failure = (
  error: unknown,
  fallback: string,
): { message: string; status: "error" } => ({
  message: error instanceof Error ? error.message : fallback,
  status: "error",
});

/* The owner's client and the Play's game, or an error the form can show. */
const getOwnedPlay = async (rawPlayId: string) => {
  const playId = parseInput(playIdSchema, rawPlayId);
  const supabase = await getLocalQueryClient();
  const claimsResult = await readLocalClaims(supabase);
  const userId = claimsResult?.data?.claims?.sub;

  if (!userId) {
    throw new Error("You must be logged in to change Play settings.");
  }

  const play = await readOwnedPlay(supabase, { playId, userId });

  return { play, supabase, userId };
};

/* General: name, trainer, start day, playtime and status. */
export const updatePlayGeneralSettingsAction = async ({
  input,
  playId,
}: {
  input: PlayGeneralSettingsInput;
  playId: string;
}): Promise<PlaySettingsActionResult> => {
  try {
    const { play, supabase } = await getOwnedPlay(playId);

    await updatePlayGeneralSettings(supabase, { input, play });
    notifyLocalSave();

    return success("General settings saved");
  } catch (error) {
    return failure(error, "Unable to save these settings.");
  }
};

/* Expansions you own: the game's optional content scopes this Play tracks. */
export const updatePlayExpansionsAction = async ({
  playId,
  versionGroupIds,
}: {
  playId: string;
  versionGroupIds: number[];
}): Promise<PlaySettingsActionResult> => {
  try {
    const expansionIds = parseInput(expansionIdsSchema, versionGroupIds);
    const { play, supabase } = await getOwnedPlay(playId);

    await updatePlayExpansions(supabase, {
      play,
      versionGroupIds: expansionIds,
    });
    notifyLocalSave();

    return success("Tracking saved");
  } catch (error) {
    return failure(error, "Unable to save tracking.");
  }
};

/* Tracking: Story and Collectibles on or off, and the Pokédex mode. */
export const updatePlayTrackingAction = async ({
  playId,
  tracking,
}: {
  playId: string;
  tracking: PlayTracking;
}): Promise<PlaySettingsActionResult> => {
  try {
    const parsed = parseInput(playTrackingSchema, tracking);
    const { play, supabase } = await getOwnedPlay(playId);

    await updatePlayTracking(supabase, { play, tracking: parsed });
    notifyLocalSave();

    return success("Tracking saved");
  } catch (error) {
    return failure(error, "Unable to save tracking.");
  }
};

/*
 * Challenge rules: which of the available rules this Play keeps, with its
 * values for their options (Monotype's type).
 */
export const updatePlayChallengeRulesAction = async ({
  playId,
  rules,
}: {
  playId: string;
  rules: PlayRuleSelection[];
}): Promise<PlaySettingsActionResult> => {
  try {
    const pickedRules = parseInput(rulesSchema, rules);
    const { supabase } = await getOwnedPlay(playId);

    await updatePlayChallengeRules(supabase, {
      playId,
      rules: pickedRules,
    });
    notifyLocalSave();

    return success("Challenge rules saved");
  } catch (error) {
    return failure(error, "Unable to save the challenge rules.");
  }
};

/*
 * A custom challenge rule of your own, or the one you can already pick by
 * that name. Picking it for this Play is the section's save.
 */
export const createPlayChallengeRuleAction = async ({
  name,
  playId,
}: {
  name: string;
  playId: string;
}): Promise<PlaySettingsCreateResult> => {
  try {
    const ruleName = parseLibraryName(name, {
      label: "rule",
      maximum: libraryNameMaxLength.rule,
    });
    const { supabase, userId } = await getOwnedPlay(playId);
    const { choice, created } = await findOrCreateChallengeRule(supabase, {
      name: ruleName,
      userId,
    });

    return {
      choice,
      message: created ? "Rule added" : "Rule picked",
      status: "success",
    };
  } catch (error) {
    return failure(error, "Unable to add that rule.");
  }
};

/*
 * A tag of your own, or the one you already have by that name. Picking it
 * for this Play is the section's save.
 */
export const createPlayTagAction = async ({
  name,
  playId,
}: {
  name: string;
  playId: string;
}): Promise<PlaySettingsCreateResult> => {
  try {
    const tagName = parseLibraryName(name, {
      label: "tag",
      maximum: libraryNameMaxLength.tag,
    });
    const { supabase, userId } = await getOwnedPlay(playId);
    const { choice, created } = await findOrCreateTag(supabase, {
      name: tagName,
      userId,
    });

    return {
      choice,
      message: created ? "Tag added" : "Tag picked",
      status: "success",
    };
  } catch (error) {
    return failure(error, "Unable to add that tag.");
  }
};

/* Tags: which of your tags this Play wears. */
export const updatePlayTagsAction = async ({
  playId,
  tagIds,
}: {
  playId: string;
  tagIds: string[];
}): Promise<PlaySettingsActionResult> => {
  try {
    const pickedTagIds = parseInput(tagIdsSchema, tagIds);
    const { supabase, userId } = await getOwnedPlay(playId);

    await updatePlayTags(supabase, { playId, tagIds: pickedTagIds, userId });
    notifyLocalSave();

    return success("Tags saved");
  } catch (error) {
    return failure(error, "Unable to save the tags.");
  }
};

/* Deletes the Play and everything recorded in it; it can't be undone. */
export const deletePlayAction = async ({
  playId,
}: {
  playId: string;
}): Promise<PlaySettingsActionResult> => {
  try {
    const { supabase, userId } = await getOwnedPlay(playId);

    await deleteMainlinePlay(supabase, { playId, userId });
    notifyLocalSave({ removes: true });

    return success("Play deleted");
  } catch (error) {
    return failure(error, "Unable to delete this Play.");
  }
};
