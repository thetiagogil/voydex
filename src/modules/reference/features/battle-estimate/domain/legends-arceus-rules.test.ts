import { describe, expect, it } from "vitest";

import type {
  BattleGame,
  BattleMove,
  BattleMoveStyle,
  BattlePokemon,
} from "../types";
import { createBattleEstimator } from "./battle-estimator";
import { createFighter } from "./battle-fighter";
import { createRandom } from "./battle-random";
import { enterBattle, playUntilFaint } from "./battle-turns";
import {
  createLegendsArceusRules,
  getActionTime,
} from "./legends-arceus-rules";
import { pickMove } from "./move-choice";
import { getMoveUse, getStyleChoices, getUseWaits } from "./move-styles";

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

const fighter = (
  fields: Partial<BattlePokemon>,
  picker: "basic-trainer" | "player" | "smart-trainer" = "player",
) =>
  createFighter({
    ability: null,
    picker,
    pokemon: pokemon(fields),
    rules,
    side: "your",
  });

/* A move's numbers in one style, from the game's move data. */
const style = (fields: Partial<BattleMoveStyle>): BattleMoveStyle => ({
  accuracy: 100,
  critStage: 0,
  damageHpShare: null,
  effectChance: null,
  effectTurns: null,
  maxHpShare: null,
  power: null,
  targetWait: 0,
  userWait: 0,
  ...fields,
});

/* Legends: Arceus's Flamethrower: 60, 80 or 100 power, burns 20% or 40% of the time. */
const flamethrower = move("Flamethrower", {
  category: "special",
  styles: {
    agile: style({
      effectChance: 20,
      effectTurns: 2,
      power: 60,
      targetWait: 3,
    }),
    standard: style({ effectChance: 20, effectTurns: 3, power: 80 }),
    strong: style({
      effectChance: 40,
      effectTurns: 4,
      power: 100,
      userWait: 5,
    }),
  },
  typeSlug: "fire",
});

/* Its Swords Dance: power up for 4, 5 or 7 turns, and quick to use. */
const swordsDance = move("Swords Dance", {
  accuracy: null,
  category: "status",
  power: null,
  styles: {
    agile: style({ accuracy: null, effectTurns: 4, userWait: -4 }),
    standard: style({ accuracy: null, effectTurns: 5, userWait: -3 }),
    strong: style({ accuracy: null, effectTurns: 7, userWait: 5 }),
  },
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

  it("uses a move's own numbers in each style", () => {
    const strong = getMoveUse(rules, flamethrower, "strong");
    const agile = getMoveUse(rules, flamethrower, "agile");

    expect(strong.move.power).toBe(100);
    expect(strong.effect.secondaries?.[0]).toMatchObject({
      chance: 40,
      status: "brn",
    });
    expect(strong.userWait).toBe(5);
    expect(agile.move.power).toBe(60);
    expect(agile.targetWait).toBe(3);
  });

  it("turns stat changes into power and guard, one step, for a few turns", () => {
    expect(getMoveUse(rules, swordsDance, "standard").effect).toMatchObject({
      boosts: { atk: 1, spa: 1 },
      boostsSelf: true,
      turns: 5,
    });
  });

  it("fades agile moves used in a row", () => {
    const use = getMoveUse(rules, swordsDance, "agile");

    expect(getUseWaits(0, use).user).toBe(-4);
    expect(getUseWaits(1, use).user).toBeCloseTo(-4 / 3);
    expect(getUseWaits(6, use).user).toBeCloseTo(-4 / 81);
  });

  it("keeps other trainers to the standard style", () => {
    expect(
      getStyleChoices(fighter({}, "basic-trainer"), flamethrower, rules),
    ).toEqual(["standard"]);
    expect(getStyleChoices(fighter({}, "player"), flamethrower, rules)).toEqual(
      ["standard", "agile", "strong"],
    );
  });

  /* Flamethrower's damage rolls on an even Pokémon, at a given power. */
  const flamethrowerRolls = (power: number) =>
    rules.getRolls({
      attacker: fighter({}),
      crit: false,
      defender: fighter({}),
      move: { ...flamethrower, power },
      useMax: false,
      useZ: false,
      weather: null,
    });
  const pickStyle = (defenderHp: number) => {
    const defender = fighter({});

    defender.hp = defenderHp;

    return pickMove({
      attacker: fighter({ moves: [flamethrower] }),
      defender,
      random: createRandom(1),
      rules,
      weather: null,
    }).style;
  };

  it("goes agile when the weaker hit knocks out just as soon", () => {
    /* Two agile hits do it, so the quicker style wins. */
    expect(pickStyle(2 * Math.min(...flamethrowerRolls(60)))).toBe("agile");
  });

  it("stays standard when agile would need an extra hit", () => {
    /* Two standard hits do it, an agile one needs three. */
    expect(pickStyle(2 * Math.min(...flamethrowerRolls(80)))).toBe("standard");
  });

  it("goes strong when only the strong style knocks out", () => {
    /* Its weakest strong hit just knocks out; a standard one never does. */
    const hp = Math.min(...flamethrowerRolls(100));

    expect(Math.max(...flamethrowerRolls(80))).toBeLessThan(hp);
    expect(pickStyle(hp)).toBe("strong");
  });

  it("lets a power boost wear off after its turns", () => {
    const context = {
      field: { weather: null, weatherTurns: 0 },
      log: null,
      random: createRandom(7),
      rules,
    };
    const splash = move("Splash", { category: "status", power: null });
    const dancerPokemon = pokemon({ moves: [swordsDance] });
    const dancer = createFighter({
      ability: null,
      picker: "player",
      pokemon: dancerPokemon,
      rules,
      side: "your",
    });
    const wall = createFighter({
      ability: null,
      picker: "basic-trainer",
      pokemon: pokemon({ baseStats: { ...even, speed: 5 }, moves: [splash] }),
      rules,
      side: "their",
    });

    enterBattle(dancer, wall, context);
    enterBattle(wall, dancer, context);
    /* One step up, however often it's used, for 5 of its own turns. */
    playUntilFaint(dancer, wall, context, 1);
    expect(dancer.boosts).toMatchObject({ atk: 1, spa: 1 });

    dancerPokemon.moves = [splash];
    playUntilFaint(dancer, wall, context, 10);
    expect(dancer.boosts).toMatchObject({ atk: 0, spa: 0 });
    expect(dancer.boostTurns).toEqual({});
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

  it("shows a double weakness as 2.5×, the damage it does there", () => {
    const { log } = createBattleEstimator(game).replayDuel(
      {
        picker: "player",
        pokemon: pokemon({ moves: [move("Ice Beam", { typeSlug: "ice" })] }),
      },
      {
        picker: "smart-trainer",
        pokemon: pokemon({ types: ["dragon", "ground"] }),
      },
      1,
    );

    expect(
      log.find((event) => event.kind === "move" && event.side === "your"),
    ).toMatchObject({ multiplier: 2.5 });
  });
});
