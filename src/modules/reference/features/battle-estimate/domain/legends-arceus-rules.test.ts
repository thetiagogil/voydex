import { describe, expect, it } from "vitest";

import type { BattleGame, BattleMove, BattlePokemon } from "../types";
import { createBattleEstimator } from "./battle-estimator";
import { createFighter } from "./battle-fighter";
import {
  createLegendsArceusRules,
  getActionTime,
} from "./legends-arceus-rules";

const game: BattleGame = {
  generation: 8,
  hasAbilities: false,
  hasHeldItems: false,
  hasNatures: true,
  ruleSet: "legends-arceus",
};
const rules = createLegendsArceusRules(game);

const even = {
  attack: 100,
  defense: 100,
  hp: 100,
  specialAttack: 100,
  specialDefense: 100,
  speed: 100,
};

const move = (name: string, fields: Partial<BattleMove>): BattleMove => ({
  accuracy: 100,
  category: "physical",
  name,
  power: 80,
  priority: 0,
  slug: name.toLowerCase().replace(/ /g, "-"),
  typeSlug: "normal",
  zMoveName: null,
  ...fields,
});

const pokemon = (fields: Partial<BattlePokemon>): BattlePokemon => ({
  abilities: [],
  baseStats: even,
  dynamaxes: false,
  formSlug: "mew",
  item: null,
  label: "Mew",
  level: 50,
  moves: [move("Tackle", {})],
  nature: null,
  teraType: null,
  types: ["normal"],
  ...fields,
});

const fighter = (fields: Partial<BattlePokemon>) =>
  createFighter({
    ability: null,
    picker: "player",
    pokemon: pokemon(fields),
    rules,
    side: "your",
  });

describe("Legends: Arceus rules", () => {
  it("works out stats its own way, at effort level 0", () => {
    expect(rules.getStats(pokemon({}))).toEqual({
      atk: 153,
      def: 153,
      hp: 220,
      spa: 153,
      spd: 153,
      spe: 153,
    });
  });

  it("hits a double weakness for 2.5×, not 4×", () => {
    const rock = move("Rock Slide", { typeSlug: "rock" });
    const hit = (types: BattlePokemon["types"]) =>
      Math.max(
        ...rules.getRolls({
          attacker: fighter({ types: ["rock"] }),
          crit: false,
          defender: fighter({ types }),
          move: rock,
          useMax: false,
          useZ: false,
          weather: null,
        }),
      );

    expect(hit(["fire", "flying"]) / hit(["normal"])).toBeCloseTo(2.5, 1);
  });

  it("lets a much faster Pokémon move more often", () => {
    expect(getActionTime(100)).toBe(10);
    expect(getActionTime(300)).toBe(7);
  });

  it("gives a faster twin the edge on the timeline", () => {
    const estimator = createBattleEstimator(game);
    const fast = pokemon({ baseStats: { ...even, speed: 200 } });
    const slow = pokemon({ baseStats: { ...even, speed: 40 } });

    expect(
      estimator.duel(
        { picker: "player", pokemon: fast },
        { picker: "smart-trainer", pokemon: slow },
      ),
    ).toBeGreaterThan(0.9);
  });
});
