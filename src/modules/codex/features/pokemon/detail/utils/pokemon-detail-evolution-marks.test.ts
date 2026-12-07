import { describe, expect, it } from "vitest";

import { getPokemonDetailEvolutionConditionDescription } from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-display";
import {
  getPokemonDetailEvolutionMarks,
  getPokemonDetailEvolutionRequirements,
} from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-marks";
import {
  edge,
  species,
} from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-test-fixtures";
import type { EvolutionMethod } from "@/modules/reference/types";

const from = species(1, "From");
const to = species(2, "To");
const method = (slug: string) => ({ slug }) as EvolutionMethod;

describe("getPokemonDetailEvolutionMarks", () => {
  it("shows the level", () => {
    expect(
      getPokemonDetailEvolutionMarks(edge(from, to, { minimum_level: 16 })),
    ).toEqual([{ kind: "level", level: 16 }]);
  });

  it("leads with a trade, then the item it holds", () => {
    const metalCoat = { name: "Metal Coat", slug: "metal-coat" };

    expect(
      getPokemonDetailEvolutionMarks(
        edge(from, to, {}, { heldItem: metalCoat, method: method("trade") }),
      ),
    ).toEqual([{ kind: "trade" }, { item: metalCoat, kind: "item" }]);
  });

  it("shows friendship and the time of day, a full moon as night", () => {
    expect(
      getPokemonDetailEvolutionMarks(
        edge(
          from,
          to,
          { time_of_day: "full-moon" },
          { method: method("friendship") },
        ),
      ),
    ).toEqual([{ kind: "friendship" }, { kind: "time", time: "night" }]);
  });

  it("shows a known move by its type, and two marks at most", () => {
    const rock = { name: "Rock", slug: "rock" };

    expect(
      getPokemonDetailEvolutionMarks(
        edge(
          from,
          to,
          { gender: "female", location_label: "Route 1", minimum_level: 20 },
          { knownMove: { name: "Ancient Power", type: rock } },
        ),
      ),
    ).toEqual([
      { kind: "level", level: 20 },
      { kind: "type", type: rock },
    ]);
  });

  it("marks anything else as other, for its tip to say", () => {
    expect(getPokemonDetailEvolutionMarks(edge(from, to))).toEqual([
      { kind: "other" },
    ]);
  });
});

describe("getPokemonDetailEvolutionConditionDescription", () => {
  it("joins two things it needs with and, never a semicolon", () => {
    expect(
      getPokemonDetailEvolutionConditionDescription(
        edge(from, to, { condition_summary: "friendship 220+; during night" }),
      ),
    ).toBe("Friendship 220+ and during night");
  });
});

describe("getPokemonDetailEvolutionRequirements", () => {
  it("puts each thing it needs on its own line, with its mark", () => {
    expect(
      getPokemonDetailEvolutionRequirements(
        edge(
          from,
          to,
          { condition_summary: "friendship 220+; during night" },
          { method: method("friendship") },
        ),
      ),
    ).toEqual([
      { mark: { kind: "friendship" }, text: "Friendship 220+" },
      { mark: { kind: "time", time: "night" }, text: "During night" },
    ]);
  });

  it("splits a trade from the item it holds", () => {
    const metalCoat = { name: "Metal Coat", slug: "metal-coat" };

    expect(
      getPokemonDetailEvolutionRequirements(
        edge(
          from,
          to,
          { condition_summary: "trade holding Metal Coat" },
          { heldItem: metalCoat, method: method("trade") },
        ),
      ),
    ).toEqual([
      { mark: { kind: "trade" }, text: "Trade" },
      { mark: { item: metalCoat, kind: "item" }, text: "Holding Metal Coat" },
    ]);
  });

  it("marks a level and leaves a line it has no mark for bare", () => {
    expect(
      getPokemonDetailEvolutionRequirements(
        edge(from, to, {
          condition_summary: "Level 50; during rain or fog",
          minimum_level: 50,
        }),
      ),
    ).toEqual([
      { mark: { kind: "level", level: 50 }, text: "Level 50" },
      { mark: null, text: "During rain or fog" },
    ]);
  });

  it("says the level when the record has no words", () => {
    expect(
      getPokemonDetailEvolutionRequirements(
        edge(from, to, { minimum_level: 16 }),
      ),
    ).toEqual([{ mark: { kind: "level", level: 16 }, text: "Level 16" }]);
  });
});
