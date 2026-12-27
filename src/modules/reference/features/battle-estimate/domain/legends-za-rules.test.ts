import { describe, expect, it } from "vitest";

import type {
  BattleBoss,
  BattleGame,
  BattleMove,
  BattleMoveTiming,
  BattlePokemon,
} from "../types";
import { createBattleEstimator } from "./battle-estimator";
import { createFighter } from "./battle-fighter";
import { createRandom } from "./battle-random";
import { enterBattle, playUntilFaint, type BattleEvent } from "./battle-turns";
import {
  createLegendsZaRules,
  getCooldown,
  toMoveTiming,
} from "./legends-za-rules";
import { pickMove } from "./move-choice";
import { getMoveUse } from "./move-styles";

const game: BattleGame = {
  generation: 9,
  hasAbilities: false,
  hasHeldItems: false,
  hasNatures: true,
  ruleSet: "legends-za",
};
const rules = createLegendsZaRules(game);

const even = {
  attack: 100,
  defense: 100,
  hp: 100,
  specialAttack: 100,
  specialDefense: 100,
  speed: 100,
};

/* A move's timing as the game's move data gives it: seconds, and frames at 30 a second. */
const timing = (
  fields: Partial<Parameters<typeof toMoveTiming>[0]> = {},
): BattleMoveTiming =>
  toMoveTiming({
    cooldownSeconds: 6,
    effectSeconds: null,
    executionFrames: 20,
    hits: 1,
    windUpFrames: 10,
    ...fields,
  });

const move = (name: string, fields: Partial<BattleMove> = {}): BattleMove => ({
  accuracy: 100,
  category: "physical",
  name,
  power: 80,
  priority: 0,
  slug: name.toLowerCase().replace(/ /g, "-"),
  timing: timing(),
  typeSlug: "normal",
  zMoveName: null,
  ...fields,
});

const pokemon = (fields: Partial<BattlePokemon> = {}): BattlePokemon => ({
  abilities: [],
  baseStats: even,
  dynamaxes: false,
  formSlug: "mew",
  item: null,
  label: "Mew",
  level: 50,
  moves: [move("Tackle")],
  nature: null,
  teraType: null,
  types: ["psychic"],
  ...fields,
});

/* A rogue Mega in its arena: 22 times its HP, and both damage cuts. */
const rogue: BattleBoss = {
  cutsNonPlusDamage: true,
  cutsSuperEffectiveDamage: true,
  multipliers: { atk: 1, def: 1, hp: 22, spa: 1, spd: 1, spe: 1.3 },
};

const fighter = (
  fields: Partial<BattlePokemon> = {},
  side: "their" | "your" = "your",
) =>
  createFighter({
    ability: null,
    picker: "player",
    pokemon: pokemon(fields),
    rules,
    side,
  });

describe("Legends: Z-A cooldowns", () => {
  it("shortens a move's cooldown by 3 seconds for every 100 Speed above 25", () => {
    expect(getCooldown(25, 10)).toBe(10);
    expect(getCooldown(10, 8)).toBe(8);
    expect(getCooldown(125, 10)).toBe(7);
    expect(getCooldown(75, 7)).toBeCloseTo(5.5);
  });

  it("never goes under 3 seconds", () => {
    expect(getCooldown(225, 6)).toBe(3);
    expect(getCooldown(400, 60)).toBeCloseTo(48.75);
  });

  it("reads wind-up and execution frames at 30 a second", () => {
    expect(
      toMoveTiming({
        cooldownSeconds: 7,
        effectSeconds: 15,
        executionFrames: 20,
        hits: 5,
        windUpFrames: 45,
      }),
    ).toEqual({
      cooldown: 7,
      effectSeconds: 15,
      execution: 20 / 30,
      hits: 5,
      windUp: 1.5,
    });
  });
});

describe("Legends: Z-A damage", () => {
  /* Attack and Defense 100 at level 50 with an 80-power move: 37 before the roll. */
  const rollsOf = (
    attackerFields: Partial<BattlePokemon>,
    defenderFields: Partial<BattlePokemon>,
    used: BattleMove,
    crit = false,
  ) => {
    const attacker = fighter(attackerFields);
    const defender = fighter(defenderFields, "their");

    attacker.stats.atk = 100;
    defender.stats.def = 100;

    return rules.getRolls({
      attacker,
      crit,
      defender,
      move: used,
      useMax: false,
      useZ: false,
      weather: null,
    });
  };

  it("deals 70% of the formula's damage", () => {
    const rolls = rollsOf({}, {}, move("Tackle"));

    expect(Math.min(...rolls)).toBe(21);
    expect(Math.max(...rolls)).toBe(25);
  });

  it("gives same-type moves and critical hits 1.5×", () => {
    expect(
      Math.max(...rollsOf({ types: ["normal"] }, {}, move("Tackle"))),
    ).toBe(38);
    expect(Math.max(...rollsOf({}, {}, move("Tackle"), true))).toBe(38);
  });

  it("takes a resisted hit at 0.6× and a doubly resisted one at 0.3×", () => {
    expect(Math.max(...rollsOf({}, { types: ["rock"] }, move("Tackle")))).toBe(
      15,
    );
    expect(
      Math.max(...rollsOf({}, { types: ["rock", "steel"] }, move("Tackle"))),
    ).toBe(7);
    expect(rollsOf({}, { types: ["ghost"] }, move("Tackle"))).toEqual([0]);
  });

  it("gives a boss its stats times its multipliers", () => {
    const plain = fighter().stats;
    const boss = fighter({ boss: rogue }).stats;

    expect(boss.hp).toBe(plain.hp * 22);
    expect(boss.atk).toBe(plain.atk);
    expect(boss.spe).toBe(Math.floor(plain.spe * 1.3));
  });

  it("cuts a rogue Mega's damage to 0.3× unless the hit is a Plus Move", () => {
    const worst = createLegendsZaRules(game, { plusMoves: false });
    const attacker = fighter();
    const defender = fighter({ boss: rogue }, "their");

    attacker.stats.atk = 100;
    defender.stats.def = 100;

    const hit = {
      attacker,
      crit: false,
      defender,
      move: move("Tackle"),
      useMax: false,
      useZ: false,
      weather: null,
    };

    expect(Math.max(...rules.getRolls(hit))).toBe(25);
    expect(Math.max(...worst.getRolls(hit))).toBe(7);
  });

  it("cuts a 4× hit on a boss to 0.63×", () => {
    const punch = move("Close Combat", { typeSlug: "fighting" });

    expect(Math.max(...rollsOf({}, { types: ["rock", "steel"] }, punch))).toBe(
      103,
    );
    expect(
      Math.max(
        ...rollsOf({}, { boss: rogue, types: ["rock", "steel"] }, punch),
      ),
    ).toBe(65);
  });

  it("lets a boss hit a Pokémon immune to its move for 0.3×", () => {
    expect(
      Math.max(
        ...rollsOf({ boss: rogue }, { types: ["ghost"] }, move("Tackle")),
      ),
    ).toBe(7);
  });
});

describe("Legends: Z-A moves", () => {
  it("never misses, hits its set number of times and has no one-hit knockout", () => {
    const fissure = getMoveUse(
      rules,
      move("Fissure", { accuracy: 30, power: 250 }),
      null,
    );
    const bulletSeed = getMoveUse(
      rules,
      move("Bullet Seed", { power: 15, timing: timing({ hits: 5 }) }),
      null,
    );

    expect(fissure.move.accuracy).toBeNull();
    expect(fissure.effect.ohko).toBeUndefined();
    expect(bulletSeed.effect.multihit).toEqual([5, 5]);
  });

  it("makes stat changes one step that last the move's seconds", () => {
    const swordsDance = getMoveUse(
      rules,
      move("Swords Dance", {
        category: "status",
        power: null,
        timing: timing({ effectSeconds: 20 }),
      }),
      null,
    );

    expect(swordsDance.effect.boosts).toEqual({ atk: 1 });
    expect(swordsDance.effect.turns).toBe(20);
  });

  it("leaves status conditions out", () => {
    const willOWisp = getMoveUse(
      rules,
      move("Will-O-Wisp", { category: "status", power: null }),
      null,
    );
    const firePunch = getMoveUse(rules, move("Fire Punch"), null);

    expect(willOWisp.effect.status).toBeUndefined();
    expect(firePunch.effect.secondaries).toBeUndefined();
  });

  it("picks only from moves off their cooldown", () => {
    const attacker = fighter({
      moves: [
        move("Hyper Voice", { power: 90 }),
        move("Tackle", { power: 40 }),
      ],
    });
    const defender = fighter({}, "their");
    const pick = (isReady?: (index: number) => boolean) =>
      pickMove({
        attacker,
        defender,
        isReady,
        random: createRandom(1),
        rules,
        weather: null,
      }).index;

    expect(pick()).toBe(0);
    expect(pick((index) => index !== 0)).toBe(1);
  });
});

describe("Legends: Z-A battles", () => {
  const estimator = createBattleEstimator(game);
  const side = (fields: Partial<BattlePokemon>) => ({
    picker: "player" as const,
    pokemon: pokemon(fields),
  });

  it("favours the side whose moves come back sooner", () => {
    const quick = side({
      formSlug: "quick",
      label: "Quick",
      moves: [move("Tackle", { timing: timing({ cooldownSeconds: 3 }) })],
    });
    const slow = side({
      formSlug: "slow",
      label: "Slow",
      moves: [move("Tackle", { timing: timing({ cooldownSeconds: 30 }) })],
    });

    expect(estimator.duel(quick, slow)).toBeGreaterThan(0.9);
    expect(estimator.duel(slow, quick)).toBeLessThan(0.1);
  });

  it("lets a faster Pokémon use its moves more often", () => {
    const moves = [move("Tackle", { timing: timing({ cooldownSeconds: 10 }) })];
    const fast = side({
      baseStats: { ...even, speed: 200 },
      formSlug: "fast",
      label: "Fast",
      moves,
    });
    const slow = side({
      baseStats: { ...even, speed: 30 },
      formSlug: "slow",
      label: "Slow",
      moves,
    });

    expect(estimator.duel(fast, slow)).toBeGreaterThan(0.9);
  });

  it("uses its other moves while one cools down", () => {
    const your = fighter({
      moves: [
        move("Hyper Voice", {
          power: 90,
          timing: timing({ cooldownSeconds: 20 }),
        }),
        move("Tackle", { power: 40, timing: timing({ cooldownSeconds: 3 }) }),
      ],
    });
    const their = fighter(
      {
        baseStats: { ...even, hp: 255 },
        moves: [move("Splash", { category: "status", power: null })],
      },
      "their",
    );
    const log: BattleEvent[] = [];
    const context = {
      field: { weather: null, weatherTurns: 0 },
      log,
      random: createRandom(7),
      rules,
    };

    enterBattle(your, their, context);
    enterBattle(their, your, context);
    playUntilFaint(your, their, context);

    const yourMoves = log.flatMap((event) =>
      event.kind === "move" && event.side === "your" ? [event.move] : [],
    );

    expect(yourMoves[0]).toBe("Hyper Voice");
    expect(yourMoves[1]).toBe("Tackle");
    expect(
      yourMoves.filter((name) => name === "Tackle").length,
    ).toBeGreaterThan(
      yourMoves.filter((name) => name === "Hyper Voice").length,
    );
  });

  it("cancels a move still winding up when a flinch lands", () => {
    const your = fighter({
      moves: [
        move("Fake Out", {
          power: 10,
          timing: timing({ cooldownSeconds: 3, windUpFrames: 0 }),
        }),
      ],
    });
    const their = fighter(
      {
        moves: [
          move("Hyper Beam", {
            power: 150,
            timing: timing({ cooldownSeconds: 20, windUpFrames: 60 }),
          }),
        ],
      },
      "their",
    );
    const log: BattleEvent[] = [];
    const context = {
      field: { weather: null, weatherTurns: 0 },
      log,
      random: createRandom(3),
      rules,
    };

    enterBattle(your, their, context);
    enterBattle(their, your, context);
    playUntilFaint(your, their, context);

    expect(log).toContainEqual(
      expect.objectContaining({
        kind: "skip",
        reason: "flinch",
        side: "their",
      }),
    );
  });

  it("makes a boss with 22 times its HP far harder to beat", () => {
    const you = side({ formSlug: "you", label: "You" });
    const plain = side({ formSlug: "plain", label: "Plain" });
    const boss = side({ boss: rogue, formSlug: "boss", label: "Boss" });

    expect(estimator.duel(you, plain)).toBeGreaterThan(0.3);
    expect(estimator.duel(you, boss)).toBeLessThan(0.05);
  });

  it("plays half its fights with your hits as Plus Moves and half without, for the middle of the two", () => {
    const you = side({ formSlug: "you", label: "You", level: 60 });
    const boss = side({
      boss: { ...rogue, multipliers: { ...rogue.multipliers, hp: 3 } },
      formSlug: "middle-boss",
      label: "Boss",
      moves: [move("Tackle", { power: 40 })],
    });
    const best = createLegendsZaRules(game, { plusMoves: true });
    const worst = createLegendsZaRules(game, { plusMoves: false });
    const winsWith = (book: typeof rules) => {
      const context = {
        field: { weather: null, weatherTurns: 0 },
        log: null,
        random: createRandom(1),
        rules: book,
      };
      const yours = createFighter({
        ability: null,
        picker: "player",
        pokemon: you.pokemon,
        rules: book,
        side: "your",
      });
      const theirs = createFighter({
        ability: null,
        picker: "player",
        pokemon: boss.pokemon,
        rules: book,
        side: "their",
      });

      playUntilFaint(yours, theirs, context);

      return theirs.hp <= 0;
    };

    expect(winsWith(best)).toBe(true);
    expect(winsWith(worst)).toBe(false);
    expect(estimator.duel(you, boss)).toBe(0.5);
  });

  it("gives the same answer every time", () => {
    const your = side({ label: "Mew" });
    const their = side({
      formSlug: "mewtwo",
      label: "Mewtwo",
      types: ["fighting"],
    });

    expect(createBattleEstimator(game).duel(your, their)).toBe(
      createBattleEstimator(game).duel(your, their),
    );
  });
});
