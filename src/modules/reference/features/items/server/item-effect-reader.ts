import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

/*
 * What held items do in these version groups where it isn't what the item's
 * own row says (Charcoal is 10% in Gold and Silver), by item; a failed read
 * throws.
 */
export const readItemVersionGroupEffects = async (
  supabase: ServerSupabaseClient,
  versionGroupIds: readonly number[],
): Promise<Map<number, string>> => {
  if (!versionGroupIds.length) {
    return new Map();
  }

  const { data, error } = await supabase
    .schema("reference")
    .from("item_version_group_effects")
    .select("effect_summary, item_id")
    .in("version_group_id", [...versionGroupIds]);

  if (error) {
    throw new Error("Unable to load what items do in this game.");
  }

  return new Map((data ?? []).map((row) => [row.item_id, row.effect_summary]));
};
