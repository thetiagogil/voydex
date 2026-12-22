import type { BattleFormLink } from "@/modules/reference/features/pokemon/data/battle-mechanics";
import type { PokemonCategory } from "@/modules/reference/features/pokemon/utils/pokemon-category";
import type { FormClass } from "@/modules/reference/features/pokemon/domain/form-classes";
import type {
  Ability,
  AbilityAttribute,
  AvailabilityMethod,
  EggGroup,
  EncounterWay,
  GrowthRate,
  EvolutionMethod,
  Game,
  Generation,
  LearnMethod,
  Location,
  Move,
  MoveAttribute,
  Pokedex,
  PokedexEntry,
  PokemonPokedexText,
  PokemonAttributes,
  PokemonVersionGroupAttributes,
  PokemonTrainingAttributes,
  PokemonEncounter,
  PokemonEvolutionEdge,
  PokemonForm,
  PokemonSpecies,
  ResolvedPokemonAvailability,
  ResolvedPokemonLearnset,
  Type,
  VersionGroup,
} from "@/modules/reference/shared/database-types";

/* What a Legendary or Mythical species is called. */
export type LegendaryRarity = "Legendary" | "Mythical";

export type PokemonTypePair = {
  primaryType: Type | null;
  secondaryType: Type | null;
};

export type PokedexPokemonBrowseReference = {
  id: number;
  name: string;
  slug: string;
};

export type PokedexPokemonBrowseCard = {
  category: PokemonCategory;
  /* The version group its entry opens in: the first of its own generation. */
  detailVersionGroupSlug: string;
  id: number;
  imageUrl: string | null;
  introducedGeneration: PokedexPokemonBrowseReference | null;
  name: string;
  nationalNumber: number;
  primaryType: PokedexPokemonBrowseReference | null;
  secondaryType: PokedexPokemonBrowseReference | null;
  slug: string;
};

export type PokemonDetailMenuGroup = {
  key: string;
  kind: string;
  name: string;
};

export type PokemonDetailMenuPokemon = {
  id: number;
  imageAlt: string;
  imageUrl: string | null;
  name: string;
  nationalNumber: number;
  pokedexGroup: PokemonDetailMenuGroup | null;
  pokedexNumber: number | null;
  primaryType: PokedexPokemonBrowseReference | null;
  secondaryType: PokedexPokemonBrowseReference | null;
  slug: string;
};

export type PokemonDetailMenuPage = {
  nextOffset: number | null;
  pokemon: PokemonDetailMenuPokemon[];
  total: number;
};

export type PokedexPageFilters = {
  generation: string;
  query: string;
  type: string;
};

export type PokedexPageData = {
  filters: PokedexPageFilters;
  generations: Generation[];
  pokemon: PokedexPokemonBrowseCard[];
  /* Each generation's home region, by generation slug: "Kanto" for Generation I. */
  regionNameByGenerationSlug: Record<string, string>;
  types: Type[];
};

export type PokemonFormSummary = {
  attributesByGeneration: PokemonAttributes[];
  form: PokemonForm;
  latestAttributes: PokemonAttributes | null;
  typePair: PokemonTypePair;
  introducedGeneration: Generation | null;
};

export type PokemonGenerationFormSummary = {
  attributes: PokemonAttributes | null;
  form: PokemonForm;
  typePair: PokemonTypePair;
  introducedGeneration: Generation | null;
};

export type PokemonAvailabilitySummary = {
  availability: ResolvedPokemonAvailability;
  game: Game | null;
  method: AvailabilityMethod | null;
  targetVersionGroup: VersionGroup | null;
  sourceVersionGroup: VersionGroup | null;
};

/* One place a form is met in one game (or every version of its group), one way. */
export type PokemonEncounterSummary = {
  encounter: PokemonEncounter;
  game: Game | null;
  location: Location;
  /* Where the place falls in its group's story, from 1. */
  storyOrder: number;
  versionGroup: VersionGroup;
  way: EncounterWay;
};

export type PokemonPokedexSummary = {
  entry: PokedexEntry;
  pokedex: Pokedex | null;
};

export type PokemonLearnsetSummary = {
  attributes: MoveAttribute | null;
  game: Game | null;
  learnset: ResolvedPokemonLearnset;
  method: LearnMethod | null;
  move: Move;
  sourceVersionGroup: VersionGroup | null;
  targetVersionGroup: VersionGroup | null;
  type: Type | null;
};

export type PokemonGenerationDetail = {
  availability: PokemonAvailabilitySummary[];
  /* Its battle forms, shown only in the games that have their mechanic. */
  battleForms: BattleFormLink[];
  forms: PokemonGenerationFormSummary[];
  /* Where its forms are met in the generation's games. */
  encounters: PokemonEncounterSummary[];
  games: Game[];
  generation: Generation;
  learnsets: PokemonLearnsetSummary[];
  pokedexEntries: PokemonPokedexSummary[];
  versionGroups: VersionGroup[];
};

export type PokemonEvolutionFormSummary = {
  form: PokemonForm;
  latestAttributes: PokemonAttributes | null;
  typePair: PokemonTypePair;
};

export type PokemonEvolutionSpeciesSummary = {
  defaultForm: PokemonForm | null;
  forms: PokemonEvolutionFormSummary[];
  introducedGeneration: Generation | null;
  latestAttributes: PokemonAttributes | null;
  species: PokemonSpecies;
  typePair: PokemonTypePair;
};

/* A thing an evolution names (an item, a type), by its name and slug. */
export type PokemonEvolutionNamedThing = { name: string; slug: string };

export type PokemonEvolutionEdgeSummary = {
  edge: PokemonEvolutionEdge;
  fromForm: PokemonForm | null;
  fromSpecies: PokemonSpecies | null;
  /* The item it holds: traded holding a Metal Coat, levelled holding an Oval Stone. */
  heldItem: PokemonEvolutionNamedThing | null;
  introducedGeneration: Generation | null;
  /* The item used on it: a Thunder Stone. */
  item: PokemonEvolutionNamedThing | null;
  /* The move it must know, with that move's type. */
  knownMove: { name: string; type: PokemonEvolutionNamedThing | null } | null;
  /* The type of move it must know (a Fairy-type move for Sylveon). */
  knownType: PokemonEvolutionNamedThing | null;
  method: EvolutionMethod | null;
  toForm: PokemonForm | null;
  toSpecies: PokemonSpecies | null;
};

/* A family member a version group hands out: one form, or the species when formId is null. */
export type PokemonEvolutionAvailability = {
  formId: number | null;
  speciesId: number;
  versionGroupId: number;
};

export type PokemonEvolutionFamilySummary = {
  availability: PokemonEvolutionAvailability[];
  edges: PokemonEvolutionEdgeSummary[];
  species: PokemonEvolutionSpeciesSummary[];
};

export type PokemonDetailData = {
  abilities: Ability[];
  abilityAttributes: AbilityAttribute[];
  /* The base stats single games changed for the species' forms. */
  baseStatOverrides: PokemonVersionGroupAttributes[];
  defaultForm: PokemonFormSummary | null;
  eggGroups: EggGroup[];
  /* Every version group, expansions included, to place a game in release order. */
  versionGroups: VersionGroup[];
  growthRates: GrowthRate[];
  /* The species' training values, one row per form at every version group that changed one. */
  trainingAttributes: PokemonTrainingAttributes[];
  evolutionFamily: PokemonEvolutionFamilySummary;
  species: PokemonSpecies;
  forms: PokemonFormSummary[];
  /* Each form's class by form id (see `resolveFormClasses`); null for a default with only battle forms. */
  formClassById: Record<number, FormClass | null>;
  generationDetails: PokemonGenerationDetail[];
  /* Every generation, in order, for the entry's pills (those it isn't in show disabled). */
  generations: Generation[];
  availability: PokemonAvailabilitySummary[];
  /* Where the species' forms are met, every game. */
  encounters: PokemonEncounterSummary[];
  learnsets: PokemonLearnsetSummary[];
  pokedexEntries: PokemonPokedexSummary[];
  /* What each game's Pokédex says about the species' forms, one row per form and version. */
  pokedexTexts: PokemonPokedexText[];
};
