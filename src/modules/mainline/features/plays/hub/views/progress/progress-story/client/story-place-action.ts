import { z } from "zod";

import { playIdSchema } from "@/modules/mainline/features/plays/shared/utils/play-input-schemas";
import { readLocalClaims } from "@/platform/local-db/local-claims";
import { notifyLocalSave } from "@/platform/local-db/local-db-context";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import {
  parseInput,
  positiveIntegerSchema,
} from "@/shared/utils/input-schemas";

export type StoryPlacesPassedResult = {
  message: string;
  status: "error" | "success";
};

/* A version group's roadmap never holds more steps than this. */
const MAX_STEPS = 999;
const stepIdsMessage = "Between 1 and 999 valid places are required.";

const storyPlacesPassedSchema = z.object({
  passed: z.boolean({ error: "A valid passed state is required." }),
  playId: playIdSchema,
  stepIds: z
    .array(positiveIntegerSchema(stepIdsMessage), { error: stepIdsMessage })
    .transform((stepIds) => [...new Set(stepIds)])
    .refine((stepIds) => stepIds.length > 0 && stepIds.length <= MAX_STEPS, {
      error: stepIdsMessage,
    }),
});

/*
 * Ticks places of a Play's Story route as passed, or takes the ticks off
 * (#725). A tick is a row for the place's roadmap step, and the database
 * refuses a step that isn't a place of the Play's game. A place ticked
 * already stays as it was.
 */
export const setStoryPlacesPassed = async (input: {
  passed: boolean;
  playId: string;
  stepIds: number[];
}): Promise<StoryPlacesPassedResult> => {
  try {
    const { passed, playId, stepIds } = parseInput(
      storyPlacesPassedSchema,
      input,
    );
    const supabase = await getLocalQueryClient();
    const claimsResult = await readLocalClaims(supabase);

    if (!claimsResult?.data?.claims?.sub) {
      throw new Error("You must be signed in to update the Story.");
    }

    const table = supabase
      .schema("gameplay")
      .from("mainline_play_roadmap_step_progress");
    const result = passed
      ? await table.upsert(
          stepIds.map((stepId) => ({
            play_id: playId,
            roadmap_step_id: stepId,
          })),
          { ignoreDuplicates: true, onConflict: "play_id,roadmap_step_id" },
        )
      : await table
          .delete()
          .eq("play_id", playId)
          .in("roadmap_step_id", stepIds);

    if (result.error) {
      throw new Error(result.error.message);
    }

    notifyLocalSave();

    return { message: "Places updated.", status: "success" };
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Unable to update the places.",
      status: "error",
    };
  }
};
