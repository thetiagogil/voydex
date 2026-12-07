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
        edge(from, to, {
          condition_data: { source_trigger: "level-up" },
          condition_summary: "friendship 220+; during night",
        }),
      ),
    ).toBe("Friendship 220+ and level up at night");
  });
});

describe("getPokemonDetailEvolutionRequirements", () => {
  it("puts each thing it needs on its own line, and says a level-up once", () => {
    expect(
      getPokemonDetailEvolutionRequirements(
        edge(
          from,
          to,
          {
            condition_data: { source_trigger: "level-up" },
            condition_summary: "friendship 220+; during night",
          },
          { method: method("friendship") },
        ),
      ),
    ).toEqual([
      { mark: { kind: "friendship" }, text: "Friendship 220+" },
      { mark: { kind: "levelUp" }, text: "Level up at night" },
    ]);
  });

  it("says a level-up in one line, a place or friendship alone saying it too", () => {
    const levelUp = (condition_summary: string) =>
      getPokemonDetailEvolutionRequirements(
        edge(from, to, {
          condition_data: { source_trigger: "level-up" },
          condition_summary,
          location_label: "Eterna Forest",
        }),
      ).map(({ text }) => text);

    expect(levelUp("at Eterna Forest")).toEqual(["Level up at Eterna Forest"]);
    expect(levelUp("friendship 220+")).toEqual([
      "Level up with friendship 220+",
    ]);
    expect(levelUp("level up holding Razor Claw; during night")).toEqual([
      "Level up holding Razor Claw at night",
    ]);
  });

  it("says which games and how likely in words a player reads", () => {
    const texts = (
      condition_summary: string,
      condition_data: { [key: string]: number | string },
    ) =>
      getPokemonDetailEvolutionRequirements(
        edge(from, to, { condition_data, condition_summary }),
      ).map(({ text }) => text);

    expect(
      texts("Level 25; during night; Moon-family games in Generation VII", {
        source_trigger: "level-up",
      }),
    ).toEqual([
      "Level up to 25 at night",
      "In Gen 7, only in Moon and Ultra Moon",
    ]);
    expect(
      texts("knows Hyper Drill; rare Three-Segment outcome", {
        chance_percent: 1,
        source_trigger: "level-up",
      }),
    ).toEqual(["Level up knowing Hyper Drill", "Rarely (1 in 100)"]);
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

  it("marks a level-up, and a line no mark stands for as a special way", () => {
    expect(
      getPokemonDetailEvolutionRequirements(
        edge(from, to, {
          condition_summary: "Level 20; Attack greater than Defense",
          minimum_level: 20,
        }),
      ),
    ).toEqual([
      { mark: { kind: "levelUp" }, text: "Level up to 20" },
      { mark: { kind: "other" }, text: "Attack higher than Defense" },
    ]);
  });

  it("says the level when the record has no words", () => {
    expect(
      getPokemonDetailEvolutionRequirements(
        edge(from, to, { minimum_level: 16 }),
      ),
    ).toEqual([{ mark: { kind: "levelUp" }, text: "Level up to 16" }]);
  });

  it("marks which games, and names the item a level-up holds for its picture", () => {
    const razorClaw = { name: "Razor Claw", slug: "razor-claw" };

    expect(
      getPokemonDetailEvolutionRequirements(
        edge(
          from,
          to,
          {
            condition_data: { source_trigger: "level-up" },
            condition_summary: "level up holding Razor Claw; during night",
          },
          { heldItem: razorClaw },
        ),
      ),
    ).toEqual([
      {
        item: razorClaw,
        mark: { kind: "levelUp" },
        text: "Level up holding Razor Claw at night",
      },
    ]);
    expect(
      getPokemonDetailEvolutionRequirements(
        edge(from, to, {
          condition_data: { source_trigger: "level-up" },
          condition_summary: "Level 53; Moon-family games",
        }),
      ).map(({ mark }) => mark.kind),
    ).toEqual(["levelUp", "games"]);
  });
});
