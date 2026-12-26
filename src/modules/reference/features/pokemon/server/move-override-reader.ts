import type { MoveVersionGroupOverrides } from "@/modules/reference/shared/database-types";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

/*
 * What each version group changes about these moves, its figures and its own
 * words for what they do; a failed read throws.
 */
export const readMoveVersionGroupOverrides = async (
  supabase: ServerSupabaseClient,
  {
    moveIds,
    versionGroupId,
  }: { moveIds: number[]; versionGroupId?: number | null },
): Promise<MoveVersionGroupOverrides> => {
  if (!moveIds.length || versionGroupId === null) {
    return { attributes: [], effects: [] };
  }

  const reference = supabase.schema("reference");
  let attributes = reference
    .from("move_version_group_attributes")
    .select("*")
    .in("move_id", moveIds);
  let effects = reference
    .from("move_version_group_effects")
    .select("effect_summary, move_id, version_group_id")
    .in("move_id", moveIds);

  if (versionGroupId !== undefined) {
    attributes = attributes.eq("version_group_id", versionGroupId);
    effects = effects.eq("version_group_id", versionGroupId);
  }

  const [attributesResult, effectsResult] = await Promise.all([
    attributes,
    effects,
  ]);

  if (attributesResult.error || effectsResult.error) {
    throw new Error("Unable to load version-specific move details.");
  }

  return {
    attributes: attributesResult.data ?? [],
    effects: effectsResult.data ?? [],
  };
};
