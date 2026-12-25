import { describe, expect, it } from "vitest";

import type { PlannerPokemon } from "@/modules/mainline/features/plans/types";

import {
  getPlannerExtrasNote,
  getPlannerFormTip,
  getPlannerPokemonNames,
  matchesPoolFilters,
} from "./planner-pool-model";

describe("the note on what a game gives beyond its Pokédexes", () => {
  it("names the one Pokédex listed when the National one has the rest", () => {
    expect(
      getPlannerExtrasNote({
        hasNationalPokedex: true,
        listedPokedexNames: ["Sinnoh Pokedex"],
      }),
    ).toBe("outside the Sinnoh Pokédex");
  });

  it("says the National Pokédex has them when several are listed", () => {
    expect(
      getPlannerExtrasNote({
        hasNationalPokedex: true,
        listedPokedexNames: [
          "Central Kalos Pokedex",
          "Coastal Kalos Pokedex",
          "Mountain Kalos Pokedex",
        ],
      }),
    ).toBe("only in the National Pokédex");
  });

  it("says no Pokédex has them in a game with no National Pokédex", () => {
    expect(
      getPlannerExtrasNote({
        hasNationalPokedex: false,
        listedPokedexNames: [
          "Paldea Pokedex",
          "Kitakami Pokedex",
          "Blueberry Pokedex",
        ],
      }),
    ).toBe("outside the Pokédex");
  });
});

describe("the Planner's names", () => {
  const pikachu = getPlannerPokemonNames(
    { name: "Pikachu" },
    { is_default: true, name: "Pikachu" },
  );
  const floette = getPlannerPokemonNames(
    { name: "Floette" },
    { is_default: false, name: "Floette (Eternal Flower)" },
  );
  const raichu = getPlannerPokemonNames(
    { name: "Raichu" },
    { is_default: false, name: "Alolan Raichu" },
  );

  it("names a base form by its species, with no hover note", () => {
    expect(pikachu).toEqual({ name: "Pikachu", speciesName: "Pikachu" });
    expect(getPlannerFormTip(pikachu)).toBeNull();
  });

  it("shows a named form's species and keeps its own name for the hover", () => {
    expect(floette).toEqual({
      name: "Floette (Eternal Flower)",
      speciesName: "Floette",
    });
    expect(getPlannerFormTip(floette)).toBe("Floette (Eternal Flower)");
  });

  it("shows a regional form's species and keeps its own name for the hover", () => {
    expect(raichu).toEqual({ name: "Alolan Raichu", speciesName: "Raichu" });
    expect(getPlannerFormTip(raichu)).toBe("Alolan Raichu");
  });
});

describe("matchesPoolFilters", () => {
  const filters = { dex: "", fullyEvolved: false, query: "", type: "" };
  const pokemon = (name: string, speciesName: string) =>
    ({
      isFullyEvolved: true,
      name,
      speciesName,
      types: [{ name: "Psychic", slug: "psychic" }],
    }) as PlannerPokemon;
  const female = pokemon("Meowstic (Female)", "Meowstic");
  const raichu = pokemon("Alolan Raichu", "Raichu");
  const floette = pokemon("Floette (Eternal Flower)", "Floette");

  it("finds a form by its own name, not only its species'", () => {
    expect(matchesPoolFilters(female, { ...filters, query: "female" })).toBe(
      true,
    );
    expect(matchesPoolFilters(raichu, { ...filters, query: "Alolan" })).toBe(
      true,
    );
    expect(matchesPoolFilters(floette, { ...filters, query: "eternal" })).toBe(
      true,
    );
    expect(matchesPoolFilters(raichu, { ...filters, query: "raichu" })).toBe(
      true,
    );
    expect(matchesPoolFilters(raichu, { ...filters, query: "eternal" })).toBe(
      false,
    );
  });
});
