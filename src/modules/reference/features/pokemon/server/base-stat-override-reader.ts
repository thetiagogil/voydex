import type { PokemonVersionGroupAttributes } from "@/modules/reference/shared/database-types";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

/*
 * The base stats games changed for themselves: one game's, or every game's
 * for a species. They are few, so a game's are read whole. A failed read
 * throws.
 */
export const readBaseStatOverrides = async (
  supabase: ServerSupabaseClient,
  scope: { versionGroupId: number | null } | { speciesId: number },
): Promise<PokemonVersionGroupAttributes[]> => {
  if ("versionGroupId" in scope && scope.versionGroupId === null) {
    return [];
  }

  const query = supabase
    .schema("reference")
    .from("pokemon_version_group_attributes")
    .select("*");
  const result = await ("speciesId" in scope
    ? query.eq("species_id", scope.speciesId)
    : query.eq("version_group_id", scope.versionGroupId ?? -1));

  if (result.error) {
    throw new Error("Unable to load version-specific base stats.");
  }

  return result.data ?? [];
};
