import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

export type PlayStatusOption = { id: number; name: string; slug: string };

/* Every status a Play can have, in their order. */
export const readPlayStatuses = async (
  supabase: ServerSupabaseClient,
): Promise<PlayStatusOption[]> => {
  const result = await supabase
    .schema("gameplay")
    .from("mainline_play_statuses")
    .select("id, name, slug")
    .order("sort_order", { ascending: true });

  if (result.error) {
    throw new Error("Unable to load the Play statuses.");
  }

  return result.data ?? [];
};
