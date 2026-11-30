import { describe, expect, it } from "vitest";

import type {
  GamePokedexData,
  GamePokedexPokemon,
} from "@/modules/reference/types";

import {
  defaultGamePokedexFilters,
  filterGamePokedexPokemon,
  getGamePokedexStatColumns,
  getSearchableGamePokedexPokemon,
  hasActiveGamePokedexFilters,
  sortGamePokedexPokemon,
} from "./game-pokedex-browser-model";

const entry = (
  regional: number,
  national: number,
  name: string,
  types: string[],
  abilities: string[] = [],
) =>
  ({
    abilities: abilities.map((ability) => ({ ability: { name: ability } })),
    entry: { pokedex_number: regional },
    species: { name, national_number: national },
    typePair: {
      primaryType: { slug: types[0] },
      secondaryType: types[1] ? { slug: types[1] } : null,
    },
  }) as unknown as GamePokedexPokemon;

/* Five entries of the Galar Pokédex, in its own order. */
const galar = getSearchableGamePokedexPokemon([
  entry(1, 810, "Grookey", ["grass"], ["Overgrow"]),
  entry(25, 25, "Pikachu", ["electric"], ["Static"]),
  entry(195, 133, "Eevee", ["normal"], ["Run Away", "Adaptability"]),
  entry(78, 832, "Dubwool", ["normal"], ["Fluffy"]),
  entry(338, 6, "Charizard", ["fire", "flying"], ["Blaze"]),
]);

const names = (pokemon: GamePokedexPokemon[]) =>
  pokemon.map((one) => one.species.name);

describe("getGamePokedexStatColumns", () => {
  const columns = (generation: number) =>
    getGamePokedexStatColumns({
      generation: { sort_order: generation },
    } as GamePokedexData).map((column) => column.label);

  it("shows Generation I's single Special stat", () => {
    expect(columns(1)).toEqual(["HP", "Atk", "Def", "Special", "Spe"]);
  });

  it("splits Special in two from Generation II on", () => {
    expect(columns(2)).toEqual(["HP", "Atk", "Def", "SpA", "SpD", "Spe"]);
  });
});

describe("filterGamePokedexPokemon", () => {
  const search = (query: string, type = "") =>
    names(filterGamePokedexPokemon(galar, { query, type }));

  it("finds a Pokémon by name, either number with or without its mark, or an ability", () => {
    expect(search("  PIKA ")).toEqual(["Pikachu"]);
    expect(search("#006")).toEqual(["Charizard"]);
    expect(search("338")).toEqual(["Charizard"]);
    expect(search("#195")).toEqual(["Eevee"]);
    expect(search("adaptability")).toEqual(["Eevee"]);
  });

  it("filters by either of a Pokémon's types", () => {
    expect(search("", "flying")).toEqual(["Charizard"]);
    expect(search("", "normal")).toEqual(["Eevee", "Dubwool"]);
    expect(search("dub", "normal")).toEqual(["Dubwool"]);
  });

  it("shows everything with no search and no type", () => {
    expect(search("")).toHaveLength(galar.length);
  });
});

describe("sortGamePokedexPokemon", () => {
  it("keeps the game's own order by default", () => {
    expect(names(sortGamePokedexPokemon(galar, "regional"))).toEqual([
      "Grookey",
      "Pikachu",
      "Eevee",
      "Dubwool",
      "Charizard",
    ]);
  });

  it("sorts by National Dex number or by name, without changing the list", () => {
    expect(names(sortGamePokedexPokemon(galar, "national"))).toEqual([
      "Charizard",
      "Pikachu",
      "Eevee",
      "Grookey",
      "Dubwool",
    ]);
    expect(names(sortGamePokedexPokemon(galar, "name"))).toEqual([
      "Charizard",
      "Dubwool",
      "Eevee",
      "Grookey",
      "Pikachu",
    ]);
    expect(names(galar)[0]).toBe("Grookey");
  });
});

describe("hasActiveGamePokedexFilters", () => {
  it("counts a search of only spaces as no search", () => {
    expect(hasActiveGamePokedexFilters(defaultGamePokedexFilters)).toBe(false);
    expect(hasActiveGamePokedexFilters({ query: "   ", type: "" })).toBe(false);
    expect(hasActiveGamePokedexFilters({ query: "", type: "fire" })).toBe(true);
  });
});
