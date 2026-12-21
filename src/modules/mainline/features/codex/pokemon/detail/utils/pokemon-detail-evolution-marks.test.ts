import { describe, expect, it } from "vitest";

import { getPokemonDetailEvolutionConditionDescription } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-evolution-display";
import {
  getPokemonDetailEvolutionMarks,
  getPokemonDetailEvolutionRequirements,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-evolution-marks";
import {
  edge,
  species,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-evolution-test-fixtures";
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
      { kind: "special" },
    ]);
  });
});

describe("getPokemonDetailEvolutionConditionDescription", () => {
  it("joins two things it needs with and", () => {
    expect(
      getPokemonDetailEvolutionConditionDescription(
        edge(from, to, {
          requirements: [
            { mark: "friendship", text: "Friendship 220+" },
            { mark: "levelUp", text: "Level up at night" },
          ],
        }),
      ),
    ).toBe("Friendship 220+ and level up at night");
  });
});

describe("getPokemonDetailEvolutionRequirements", () => {
  it("shows the record's lines in order, each with its mark", () => {
    expect(
      getPokemonDetailEvolutionRequirements(
        edge(from, to, {
          requirements: [
            { mark: "levelUp", text: "Level up to 20" },
            { mark: "special", text: "Attack higher than Defense" },
            { gender: "female", mark: "gender", text: "Female only" },
            { mark: "time", text: "During a full moon", time: "night" },
          ],
        }),
      ),
    ).toEqual([
      { mark: { kind: "levelUp" }, text: "Level up to 20" },
      { mark: { kind: "special" }, text: "Attack higher than Defense" },
      { mark: { gender: "female", kind: "gender" }, text: "Female only" },
      { mark: { kind: "time", time: "night" }, text: "During a full moon" },
    ]);
  });

  it("marks an item line with the edge's item", () => {
    const metalCoat = { name: "Metal Coat", slug: "metal-coat" };

    expect(
      getPokemonDetailEvolutionRequirements(
        edge(
          from,
          to,
          {
            requirements: [
              { mark: "trade", text: "Trade" },
              { mark: "item", text: "Holding Metal Coat" },
            ],
          },
          { heldItem: metalCoat, method: method("trade") },
        ),
      ),
    ).toEqual([
      { mark: { kind: "trade" }, text: "Trade" },
      { mark: { item: metalCoat, kind: "item" }, text: "Holding Metal Coat" },
    ]);
  });

  it("names the item a level-up holds for its picture", () => {
    const razorClaw = { name: "Razor Claw", slug: "razor-claw" };

    expect(
      getPokemonDetailEvolutionRequirements(
        edge(
          from,
          to,
          {
            requirements: [
              {
                item: true,
                mark: "levelUp",
                text: "Level up holding Razor Claw at night",
              },
            ],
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
  });

  it("leaves out a line the record doesn't shape right", () => {
    expect(
      getPokemonDetailEvolutionRequirements(
        edge(from, to, {
          requirements: [
            { mark: "levelUp", text: "Level up to 16" },
            { mark: "spin", text: "Spin" },
            { text: "No mark" },
          ],
        }),
      ),
    ).toEqual([{ mark: { kind: "levelUp" }, text: "Level up to 16" }]);
  });
});
