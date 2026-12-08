import { notifyLocalSave } from "@/platform/local-db/local-db-context";
import { z } from "zod";

import { readLocalClaims } from "@/platform/local-db/local-claims";
import { updatePlayHeaderField } from "@/modules/mainline/features/plays/shared/client/play-general-settings-command";
import { playIdSchema } from "@/modules/mainline/features/plays/shared/utils/play-input-schemas";
import type { PlayHeaderChange } from "@/modules/mainline/features/plays/shared/utils/play-general-settings";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import { parseInput } from "@/shared/utils/input-schemas";

export type PlayHeaderActionResult = {
  message: string;
  status: "error" | "success";
};

const playHeaderChangeSchema = z.discriminatedUnion("field", [
  z.object({
    field: z.literal("name"),
    name: z.string({ error: "Give the Play a name." }),
  }),
  z.object({
    field: z.literal("status"),
    statusId: z.number({ error: "Pick one of the statuses." }),
  }),
  z.object({
    field: z.literal("trainer"),
    trainerName: z.string({
      error: "A trainer name can be 120 characters at most.",
    }),
  }),
  z.object({
    field: z.literal("playtime"),
    hours: z.string({ error: "Hours must be a whole number." }),
    minutes: z.string({ error: "Minutes must be a whole number." }),
  }),
]);

/*
 * One fact about a Play, changed on its own: the Play head's status,
 * trainer or playtime, or a Plays row's name or status. The rest of its
 * General settings stay as they are.
 */
export const updatePlayHeaderFieldAction = async ({
  change,
  playId,
}: {
  change: PlayHeaderChange;
  playId: string;
}): Promise<PlayHeaderActionResult> => {
  try {
    const headerChange = parseInput(playHeaderChangeSchema, change);
    const id = parseInput(playIdSchema, playId);
    const supabase = await getLocalQueryClient();
    const claimsResult = await readLocalClaims(supabase);
    const userId = claimsResult?.data?.claims?.sub;

    if (!userId) {
      throw new Error("You must be logged in to change a Play.");
    }

    const playResult = await supabase
      .schema("gameplay")
      .from("mainline_plays")
      .select("id")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (playResult.error || !playResult.data) {
      throw new Error("This Play isn't available.");
    }

    await updatePlayHeaderField(supabase, {
      change: headerChange,
      play: playResult.data,
    });
    notifyLocalSave();

    return { message: "Saved", status: "success" };
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Unable to save this change.",
      status: "error",
    };
  }
};
