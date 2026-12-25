import {
  getMetStageIds,
  toMetPlaces,
  type MetPlace,
} from "@/modules/mainline/shared/utils/met-place";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

/*
 * The places of a Play's game where a Pokémon can be met, for its "Met
 * location" list: every place of the game and the add-ons the Play
 * includes, with how this Pokémon or an earlier stage of it is met there.
 */
export const readMetPlaces = async (
  supabase: ServerSupabaseClient,
  {
    gameId,
    speciesId,
    versionGroupIds,
  }: {
    gameId: number;
    speciesId: number;
    /* The Play's game first, then its add-ons. */
    versionGroupIds: number[];
  },
): Promise<MetPlace[]> => {
  const [placesResult, speciesResult] = await Promise.all([
    supabase
      .schema("reference")
      .from("location_version_groups")
      .select("location_id, sort_order, version_group_id, locations(name)")
      .in("version_group_id", versionGroupIds),
    supabase
      .schema("reference")
      .from("pokemon_species")
      .select("evolution_family_id")
      .eq("id", speciesId)
      .maybeSingle(),
  ]);

  if (placesResult.error || speciesResult.error || !speciesResult.data) {
    throw new Error("Unable to load what this Pokémon can record.");
  }

  const familyResult = await supabase
    .schema("reference")
    .from("pokemon_species")
    .select("id, name")
    .eq("evolution_family_id", speciesResult.data.evolution_family_id);

  if (familyResult.error) {
    throw new Error("Unable to load what this Pokémon can record.");
  }

  const family = familyResult.data ?? [];
  const edgesResult = await supabase
    .schema("reference")
    .from("pokemon_evolution_edges")
    .select("from_species_id, to_species_id")
    .in(
      "to_species_id",
      family.map((species) => species.id),
    );

  if (edgesResult.error) {
    throw new Error("Unable to load what this Pokémon can record.");
  }

  /* It was met as itself or as a stage before it, never as a later one. */
  const stageIds = getMetStageIds(
    speciesId,
    (edgesResult.data ?? []).map((edge) => ({
      fromSpeciesId: edge.from_species_id,
      toSpeciesId: edge.to_species_id,
    })),
  );
  const stageNames = new Map(
    family.map((species) => [species.id, species.name]),
  );
  const encountersResult = await supabase
    .schema("reference")
    .from("pokemon_encounters")
    .select(
      "game_id, level_max, level_min, location_id, species_id, encounter_ways(name, sort_order)",
    )
    .in("species_id", stageIds)
    .in("version_group_id", versionGroupIds);

  if (encountersResult.error) {
    throw new Error("Unable to load what this Pokémon can record.");
  }

  return toMetPlaces({
    encounters: (encountersResult.data ?? []).map((row) => ({
      gameId: row.game_id,
      levelMax: row.level_max,
      levelMin: row.level_min,
      locationId: row.location_id,
      stageName:
        row.species_id === speciesId
          ? null
          : (stageNames.get(row.species_id) ?? null),
      wayName: row.encounter_ways?.name ?? "",
      waySortOrder: row.encounter_ways?.sort_order ?? 0,
    })),
    gameId,
    places: (placesResult.data ?? []).flatMap((row) =>
      row.locations
        ? [
            {
              locationId: row.location_id,
              name: row.locations.name,
              sortOrder: row.sort_order,
              versionGroupId: row.version_group_id,
            },
          ]
        : [],
    ),
    versionGroupIds,
  });
};
