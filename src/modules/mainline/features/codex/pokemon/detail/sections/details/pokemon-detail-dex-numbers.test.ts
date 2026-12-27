import { describe, expect, it } from "vitest";

import type { PokemonDetailGenerationPokedexEntry } from "@/modules/mainline/features/codex/pokemon/detail/types";

import { getPokemonDetailDexNumbers } from "./pokemon-detail-dex-numbers";

const entry = (
  versionGroupSlug: string,
  name: string,
  number: number,
  sortOrder: number,
  kind = "regional",
) =>
  ({
    entry: { pokedex_number: number },
    pokedex: {
      name: `${name} Pokedex`,
      pokedex_kind: kind,
      slug: name.toLowerCase(),
      sort_order: sortOrder,
    },
    versionGroupSlug,
  }) as PokemonDetailGenerationPokedexEntry;

const versionGroups = [
  { name: "Pokémon Sun / Moon", slug: "sm" },
  { name: "Pokémon Ultra Sun / Ultra Moon", slug: "usum" },
];

const read = (pokedexEntries: PokemonDetailGenerationPokedexEntry[]) =>
  getPokemonDetailDexNumbers({ pokedexEntries, versionGroups }).map(
    ({ gameName, numbers }) => [
      gameName,
      ...numbers.map((number) => `${number.name} ${number.numberLabel}`),
    ],
  );

describe("getPokemonDetailDexNumbers", () => {
  it("lists the regional Pokédexes in order, without the National one", () => {
    expect(
      read([
        entry("sm", "Melemele", 35, 2),
        entry("sm", "Alola", 120, 1),
        entry("sm", "National", 4, 0, "national"),
      ]),
    ).toEqual([[null, "Alola #120", "Melemele #035"]]);
  });

  it("gives each game its own line when they number one Pokédex differently", () => {
    const [first, second] = read([
      entry("usum", "Alola", 130, 1),
      entry("usum", "Poni", 68, 3),
      entry("sm", "Alola", 107, 1),
    ]);

    expect(first?.slice(1)).toEqual(["Alola #107"]);
    expect(first?.[0]).toContain("Sun");
    expect(second?.slice(1)).toEqual(["Alola #130", "Poni #068"]);
    expect(second?.[0]).toContain("Ultra Sun");
  });

  it("repeats on each game's line a number they share", () => {
    expect(
      read([
        entry("sm", "Alola", 27, 1),
        entry("sm", "Akala", 11, 2),
        entry("usum", "Alola", 34, 1),
        entry("usum", "Akala", 11, 2),
      ]).map((line) => line.slice(1)),
    ).toEqual([
      ["Alola #027", "Akala #011"],
      ["Alola #034", "Akala #011"],
    ]);
  });

  it("says a number once when every game agrees on it", () => {
    expect(
      read([
        entry("sm", "Alola", 27, 1),
        entry("sm", "Akala", 11, 2),
        entry("usum", "Alola", 27, 1),
      ]),
    ).toEqual([[null, "Alola #027", "Akala #011"]]);
  });

  it("keeps the whole name of the New Pokédex", () => {
    expect(read([entry("sm", "New", 1, 1)])).toEqual([
      [null, "New Pokédex #001"],
    ]);
  });

  it("is empty for a Pokémon no regional Pokédex lists", () => {
    expect(read([entry("sm", "National", 4, 0, "national")])).toEqual([]);
  });
});
