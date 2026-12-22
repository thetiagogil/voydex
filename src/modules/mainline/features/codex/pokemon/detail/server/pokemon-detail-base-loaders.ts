import type { BattleFormLink } from "@/modules/reference/features/pokemon/data/battle-mechanics";
import type { FormClass } from "@/modules/reference/features/pokemon/domain/form-classes";
import { readSpeciesBattleFormLinks } from "@/modules/reference/features/pokemon/server/battle-form-reader";
import { readBaseStatOverrides } from "@/modules/reference/features/pokemon/server/base-stat-override-reader";
import { readFormClassById } from "@/modules/reference/features/pokemon/server/form-class-reader";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import type {
  AvailabilityMethod,
  Game,
  Generation,
  LearnMethod,
  PokedexEntry,
  PokemonAttributes,
  PokemonEncounter,
  PokemonForm,
  PokemonSpecies,
  PokemonVersionGroupAttributes,
  ResolvedPokemonAvailability,
  Type,
  VersionGroup,
} from "@/modules/reference/types";
import { loadPokemonDetailLearnsetRows } from "@/modules/mainline/features/codex/pokemon/detail/server/pokemon-detail-learnset-row-loaders";

export type PokemonDetailBaseRows = {
  availabilityMethods: AvailabilityMethod[];
  games: Game[];
  generations: Generation[];
  learnMethods: LearnMethod[];
  species: PokemonSpecies;
  types: Type[];
  versionGroups: VersionGroup[];
};

export type PokemonDetailSpeciesRows = {
  attributes: PokemonAttributes[];
  /*
   * The base stats single games changed for the species' forms. An entry
   * kept for offline use by an earlier release has none.
   */
  baseStatOverrides?: PokemonVersionGroupAttributes[];
  battleFormLinks: BattleFormLink[];
  availabilityRows: ResolvedPokemonAvailability[];
  /* Where the species' forms are met, every game. */
  encounterRows: PokemonEncounter[];
  familySpecies: PokemonSpecies[];
  formClassById: Map<number, FormClass>;
  forms: PokemonForm[];
  learnsetRows: Awaited<ReturnType<typeof loadPokemonDetailLearnsetRows>>;
  pokedexEntries: PokedexEntry[];
};

const POKEMON_DETAIL_ENCOUNTER_PAGE_SIZE = 1000;

/* Every place the species is met, paged past the API's row cap (Magikarp has hundreds). */
const loadPokemonDetailEncounterRows = async (
  supabase: ServerSupabaseClient,
  speciesId: number,
): Promise<PokemonEncounter[]> => {
  const rows: PokemonEncounter[] = [];
  let from = 0;

  while (true) {
    const to = from + POKEMON_DETAIL_ENCOUNTER_PAGE_SIZE - 1;
    const result = await supabase
      .schema("reference")
      .from("pokemon_encounters")
      .select("*")
      .eq("species_id", speciesId)
      .order("id", { ascending: true })
      .range(from, to);

    if (result.error) {
      throw new Error("Unable to load where the Pokémon is found.");
    }

    const pageRows = result.data ?? [];

    rows.push(...pageRows);

    if (pageRows.length < POKEMON_DETAIL_ENCOUNTER_PAGE_SIZE) {
      return rows;
    }

    from += POKEMON_DETAIL_ENCOUNTER_PAGE_SIZE;
  }
};

export const loadPokemonDetailBaseRows = async (
  supabase: ServerSupabaseClient,
  slug: string,
): Promise<PokemonDetailBaseRows | null> => {
  const [
    speciesResult,
    typesResult,
    generationsResult,
    gamesResult,
    availabilityMethodsResult,
    learnMethodsResult,
    versionGroupsResult,
  ] = await Promise.all([
    supabase
      .schema("reference")
      .from("pokemon_species")
      .select("*")
      .eq("slug", slug)
      .maybeSingle(),
    supabase
      .schema("reference")
      .from("types")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .schema("reference")
      .from("generations")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .schema("reference")
      .from("games")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .schema("reference")
      .from("availability_methods")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .schema("reference")
      .from("learn_methods")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .schema("reference")
      .from("version_groups")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  if (speciesResult.error) {
    throw new Error("Unable to load Pokémon species.");
  }

  if (!speciesResult.data) {
    return null;
  }

  if (
    typesResult.error ||
    generationsResult.error ||
    gamesResult.error ||
    availabilityMethodsResult.error ||
    learnMethodsResult.error
  ) {
    throw new Error("Unable to load Pokémon reference data.");
  }

  if (versionGroupsResult.error) {
    throw new Error("Unable to load version groups.");
  }

  return {
    availabilityMethods: availabilityMethodsResult.data ?? [],
    games: gamesResult.data ?? [],
    generations: generationsResult.data ?? [],
    learnMethods: learnMethodsResult.data ?? [],
    species: speciesResult.data,
    types: typesResult.data ?? [],
    versionGroups: versionGroupsResult.data ?? [],
  };
};

export const loadPokemonDetailSpeciesRows = async (
  supabase: ServerSupabaseClient,
  species: PokemonSpecies,
): Promise<PokemonDetailSpeciesRows> => {
  const [
    formsResult,
    attributesResult,
    availabilityResult,
    encounterRows,
    learnsetRows,
    pokedexEntriesResult,
    familySpeciesResult,
    battleFormLinks,
    formClassById,
    baseStatOverrides,
  ] = await Promise.all([
    supabase
      .schema("reference")
      .from("pokemon_forms")
      .select("*")
      .eq("species_id", species.id)
      .order("form_order", { ascending: true }),
    supabase
      .schema("reference")
      .from("pokemon_attributes")
      .select("*")
      .eq("species_id", species.id)
      .order("generation_start_id", { ascending: false }),
    supabase
      .schema("views")
      .from("reference_resolved_pokemon_availability")
      .select("*")
      .eq("species_id", species.id)
      .order("target_version_group_id", { ascending: true }),
    loadPokemonDetailEncounterRows(supabase, species.id),
    loadPokemonDetailLearnsetRows(supabase, species.id),
    supabase
      .schema("reference")
      .from("pokedex_entries")
      .select("*")
      .eq("species_id", species.id)
      .order("pokedex_id", { ascending: true }),
    supabase
      .schema("reference")
      .from("pokemon_species")
      .select("*")
      .eq("evolution_family_id", species.evolution_family_id)
      .order("national_number", { ascending: true }),
    readSpeciesBattleFormLinks(supabase, species.id),
    readFormClassById(supabase, [species.id]),
    readBaseStatOverrides(supabase, { speciesId: species.id }),
  ]);

  if (
    formsResult.error ||
    attributesResult.error ||
    availabilityResult.error ||
    familySpeciesResult.error
  ) {
    throw new Error("Unable to load Pokémon detail data.");
  }

  if (pokedexEntriesResult.error) {
    throw new Error("Unable to load Pokémon Pokédex entries.");
  }

  return {
    attributes: attributesResult.data ?? [],
    baseStatOverrides,
    battleFormLinks,
    availabilityRows: availabilityResult.data ?? [],
    encounterRows,
    familySpecies: familySpeciesResult.data?.length
      ? familySpeciesResult.data
      : [species],
    formClassById,
    forms: formsResult.data ?? [],
    learnsetRows,
    pokedexEntries: pokedexEntriesResult.data ?? [],
  };
};
