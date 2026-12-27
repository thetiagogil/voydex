import { getPrebuiltDataPath } from "@/platform/prebuilt-data/prebuilt-data";

/*
 * Search's pre-built file under /codex-data/ (`npm run codex:build` writes
 * it from the game data files): every name search finds in the game data,
 * in one small file read when search first opens. Your Plays and Plans
 * come from the device database instead.
 */
export const searchFiles = {
  names: () => getPrebuiltDataPath("search"),
};

/* A form as search shows it: its picture is named by its slug. */
export type SearchNamesForm = {
  name: string;
  slug: string;
  /* Its types, each by its place in the file's `types`. */
  types: number[];
};

export type SearchNamesPokemon = {
  /* Its other forms (Alolan, Mega, a cap), which find the species too. */
  forms: SearchNamesForm[];
  name: string;
  number: number;
  /* The form the species is drawn as. */
  picture: string;
  slug: string;
  types: number[];
};

/* A base version group, as the Codex's Games lists it. */
export type SearchNamesGame = {
  /* Its expansions' names (The Isle of Armor), which find it too. */
  expansions: string[];
  games: { name: string; slug: string }[];
  name: string;
  region: string | null;
  slug: string;
  year: number | null;
};

export type SearchNamesPokedex = {
  /* How many Pokémon it lists. */
  count: number;
  /* The base version group whose page holds it. */
  game: string;
  name: string;
  slug: string;
};

export type SearchNamesFile = {
  games: SearchNamesGame[];
  pokedexes: SearchNamesPokedex[];
  pokemon: SearchNamesPokemon[];
  /* The types, in the games' order. */
  types: { name: string; slug: string }[];
};
