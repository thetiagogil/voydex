import { notifyLocalSave } from "@/platform/local-db/local-db-context";

import { readLocalClaims } from "@/platform/local-db/local-claims";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import { safeParseInput, uuidSchema } from "@/shared/utils/input-schemas";

export type PlanArchiveResult =
  { status: "success" } | { message: string; status: "error" };

/*
 * Archive a Plan, or restore it. One row's archive date: an archived
 * Plan stays readable and keeps the Plays that follow it, but can't be
 * changed until it's restored.
 */
export const setPlanArchivedAction = async (
  planId: unknown,
  archived: boolean,
): Promise<PlanArchiveResult> => {
  const parsed = safeParseInput(
    uuidSchema("That Plan couldn't be found."),
    planId,
  );

  if (!parsed.ok) {
    return { message: parsed.message, status: "error" };
  }

  const supabase = await getLocalQueryClient();
  const claimsResult = await readLocalClaims(supabase);
  const userId = claimsResult?.data?.claims?.sub;

  if (!userId) {
    return { message: "Log in to change a Plan.", status: "error" };
  }

  const failure = archived
    ? "Unable to archive the Plan right now. Try again."
    : "Unable to restore the Plan right now. Try again.";
  const result = await supabase
    .schema("planning")
    .from("mainline_team_plans")
    .update({ archived_at: archived ? new Date().toISOString() : null })
    .eq("id", parsed.data)
    .eq("user_id", userId)
    .select("id");

  if (result.error) {
    return { message: failure, status: "error" };
  }

  if (!result.data.length) {
    return { message: "That Plan couldn't be found.", status: "error" };
  }

  notifyLocalSave({ removes: true });

  return { status: "success" };
};
