import type { ReferenceRow, ViewRow } from "@/shared/types/database-helpers";

export type Ability = ReferenceRow<"abilities">;
export type AbilityAttribute = ReferenceRow<"ability_attributes">;
export type AvailabilityMethod = ReferenceRow<"availability_methods">;
export type EggGroup = ReferenceRow<"egg_groups">;
export type EncounterWay = ReferenceRow<"encounter_ways">;

export type GrowthRate = ReferenceRow<"growth_rates">;
export type EvolutionMethod = ReferenceRow<"evolution_methods">;
export type Game = ReferenceRow<"games">;
export type GamePlatform = ReferenceRow<"game_platforms">;
export type GameType = ReferenceRow<"game_types">;
export type Generation = ReferenceRow<"generations">;
export type LearnMethod = ReferenceRow<"learn_methods">;
export type Location = ReferenceRow<"locations">;
export type LocationVersionGroup = ReferenceRow<"location_version_groups">;
export type Move = ReferenceRow<"moves">;
export type MoveAttribute = ReferenceRow<"move_attributes">;
export type MoveVersionGroupAttribute =
  ReferenceRow<"move_version_group_attributes">;
export type MoveVersionGroupEffect = Pick<
  ReferenceRow<"move_version_group_effects">,
  "effect_summary" | "move_id" | "version_group_id"
>;
/* What games change about moves against their generation rows. */
export type MoveVersionGroupOverrides = {
  attributes: MoveVersionGroupAttribute[];
  effects: MoveVersionGroupEffect[];
};
export type Nature = ReferenceRow<"natures">;
export type Platform = ReferenceRow<"platforms">;
export type Pokedex = ReferenceRow<"pokedex">;
export type PokedexEntry = ReferenceRow<"pokedex_entries">;
export type PokemonPokedexText = ReferenceRow<"pokemon_pokedex_texts">;
export type PokemonAttributes = ReferenceRow<"pokemon_attributes">;
export type PokemonVersionGroupAttributes =
  ReferenceRow<"pokemon_version_group_attributes">;

export type PokemonTrainingAttributes =
  ReferenceRow<"pokemon_training_attributes">;
export type PokemonAvailability = ReferenceRow<"pokemon_availability">;
export type PokemonEncounter = ReferenceRow<"pokemon_encounters">;
export type PokemonEvolutionEdge = ReferenceRow<"pokemon_evolution_edges">;
export type PokemonForm = ReferenceRow<"pokemon_forms">;
export type PokemonSpecies = ReferenceRow<"pokemon_species">;
export type Region = ReferenceRow<"regions">;
export type Type = ReferenceRow<"types">;
export type VersionGroup = ReferenceRow<"version_groups">;

export type ResolvedPokemonAvailability =
  ViewRow<"reference_resolved_pokemon_availability">;
export type ResolvedPokemonLearnset =
  ViewRow<"reference_resolved_pokemon_learnsets">;
