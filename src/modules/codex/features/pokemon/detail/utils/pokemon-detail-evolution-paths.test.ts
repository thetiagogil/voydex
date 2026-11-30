import { describe, expect, it } from "vitest";

import {
  edge,
  family,
  species,
} from "./pokemon-detail-evolution-test-fixtures";
import { getPokemonDetailEvolutionPaths } from "./pokemon-detail-evolution-paths";

/* Each path as the species names it walks through. */
const namesOf = (paths: ReturnType<typeof getPokemonDetailEvolutionPaths>) =>
  paths.map((path) => path.steps.map((step) => step.pokemon.species.name));

describe("getPokemonDetailEvolutionPaths", () => {
  it("walks a line from its first stage to its last", () => {
    const bulbasaur = species(1, "Bulbasaur");
    const ivysaur = species(2, "Ivysaur");
    const venusaur = species(3, "Venusaur");
    const edges = [edge(bulbasaur, ivysaur), edge(ivysaur, venusaur)];

    const paths = getPokemonDetailEvolutionPaths({
      activeSpeciesId: 2,
      edges,
      family: family([venusaur, bulbasaur, ivysaur], edges),
    });

    expect(namesOf(paths)).toEqual([["Bulbasaur", "Ivysaur", "Venusaur"]]);
    expect(paths[0].edges).toEqual(edges);
    expect(paths[0].steps.at(-1)?.edgesToNext).toEqual([]);
  });

  it("gives a branch its own path, in National Dex order", () => {
    const oddish = species(43, "Oddish");
    const gloom = species(44, "Gloom");
    const vileplume = species(45, "Vileplume");
    const bellossom = species(182, "Bellossom");
    /* Bellossom's edge first, so the order comes from the Dex, not the input. */
    const edges = [
      edge(gloom, bellossom),
      edge(oddish, gloom),
      edge(gloom, vileplume),
    ];

    const paths = getPokemonDetailEvolutionPaths({
      activeSpeciesId: 43,
      edges,
      family: family([oddish, gloom, vileplume, bellossom], edges),
    });

    expect(namesOf(paths)).toEqual([
      ["Oddish", "Gloom", "Vileplume"],
      ["Oddish", "Gloom", "Bellossom"],
    ]);
  });

  it("keeps two ways into the same Pokémon as one step", () => {
    const magneton = species(82, "Magneton");
    const magnezone = species(462, "Magnezone");
    const stone = edge(magneton, magnezone, { sort_order: 2 });
    const place = edge(magneton, magnezone, { sort_order: 1 });

    const paths = getPokemonDetailEvolutionPaths({
      activeSpeciesId: 82,
      edges: [stone, place],
      family: family([magneton, magnezone], [stone, place]),
    });

    expect(namesOf(paths)).toEqual([["Magneton", "Magnezone"]]);
    expect(paths[0].steps[0].edgesToNext).toEqual([stone, place]);
  });

  it("leaves out an edge to a Pokémon outside the family", () => {
    const pichu = species(172, "Pichu");
    const pikachu = species(25, "Pikachu");
    const stranger = species(26, "Raichu");
    const edges = [edge(pichu, pikachu), edge(pikachu, stranger)];

    const paths = getPokemonDetailEvolutionPaths({
      activeSpeciesId: 25,
      edges,
      family: family([pichu, pikachu], edges),
    });

    expect(namesOf(paths)).toEqual([["Pichu", "Pikachu"]]);
  });

  it("shows a Pokémon that doesn't evolve on its own", () => {
    const tauros = species(128, "Tauros");

    const paths = getPokemonDetailEvolutionPaths({
      activeSpeciesId: 128,
      edges: [],
      family: family([tauros], []),
    });

    expect(namesOf(paths)).toEqual([["Tauros"]]);
  });

  it("starts a loop at the open Pokémon and never walks it twice", () => {
    /* Forms that change back and forth: every form is someone's target. */
    const first = species(10, "Shape A");
    const second = species(11, "Shape B");
    const edges = [edge(first, second), edge(second, first)];

    const paths = getPokemonDetailEvolutionPaths({
      activeSpeciesId: 11,
      edges,
      family: family([first, second], edges),
    });

    expect(namesOf(paths)).toEqual([["Shape B", "Shape A"]]);
  });
});
