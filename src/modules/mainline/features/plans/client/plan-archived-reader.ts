import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

/*
 * Whether a Plan is archived, read before a change an archived Plan
 * refuses; null when there is no such Plan. Throws when it can't be read.
 */
export const readPlanIsArchived = async (
  supabase: ServerSupabaseClient,
  planId: string,
) => {
  const { data, error } = await supabase
    .schema("views")
    .from("mainline_team_plan_summary")
    .select("archived_at")
    .eq("team_plan_id", planId)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to read the Plan.");
  }

  return data ? data.archived_at !== null : null;
};
