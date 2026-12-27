import { Generations, toID } from "@smogon/calc";

import { getDefensiveTypeMultiplier } from "@/modules/reference/features/pokemon/domain/type-effectiveness";

import type {
  BattleGame,
  BattleMove,
  BattlePokemon,
  MoveStyleSlug,
} from "../types";
import type { BattleStats, Fighter, RuleBook } from "./battle-fighter";
import {
  getMoveEffect,
  type MoveEffect,
  type StatBoosts,
} from "./move-effects";

/*
 * Legends: Arceus's rules: its own stat and damage formulas, a type chart
 * where a double weakness is 2.5× and a double resistance 0.4×, turns that
 * come by Speed on a timeline instead of one each, and moves used in a
 * standard, agile or strong style. Its Pokémon have natures but no
 * abilities or held items, and the trainers' effort levels aren't known, so
 * every Pokémon fights at effort level 0.
 */

const calcData = Generations.get(8);
type StatKey = "atk" | "def" | "spa" | "spd" | "spe";

/* Effort level 0: the bonus is the level's share alone. */
const getEffortBonus = (level: number) => Math.floor(level / 2.5);

const getNatureMultipliers = (pokemon: BattlePokemon) => {
  const nature = pokemon.nature
    ? calcData.natures.get(toID(pokemon.nature))
    : undefined;

  return (stat: StatKey) =>
    !nature || nature.plus === nature.minus
      ? 1
      : nature.plus === stat
        ? 1.1
        : nature.minus === stat
          ? 0.9
          : 1;
};

const getStats = (pokemon: BattlePokemon): BattleStats => {
  const { baseStats: base, level } = pokemon;
  const bonus = getEffortBonus(level);
  const nature = getNatureMultipliers(pokemon);
  const other = (value: number, stat: StatKey) =>
    Math.floor(Math.floor(((level / 50 + 1) * value) / 1.5) * nature(stat)) +
    bonus;

  return {
    atk: other(base.attack, "atk"),
    def: other(base.defense, "def"),
    hp: Math.floor((level / 100 + 1) * base.hp + level) + bonus,
    spa: other(base.specialAttack, "spa"),
    spd: other(base.specialDefense, "spd"),
    spe: other(base.speed, "spe"),
  };
};

/* Its type chart: 2× and 0.5× as usual, 2.5× and 0.4× for a double. */
const getTypeMultiplier = (
  typeSlug: Parameters<typeof getDefensiveTypeMultiplier>[0],
  defender: Fighter,
) => {
  const multiplier = getDefensiveTypeMultiplier(
    typeSlug,
    defender.pokemon.types,
    8,
  );

  return multiplier >= 4
    ? 2.5
    : multiplier > 0 && multiplier <= 0.25
      ? 0.4
      : multiplier;
};

/* A stat change is one step either way: up by half, or down by a third. */
const getStageMultiplier = (stage: number) =>
  stage > 0 ? 1.5 : stage < 0 ? 2 / 3 : 1;

/* Its critical-hit odds by stage: 1 in 24, then 1 in 8, 1 in 2, always. */
const critChances = [1 / 24, 1 / 8, 1 / 2, 1];

/*
 * How long a Pokémon waits between its turns on the timeline, by its Speed:
 * the faster, the sooner it moves again.
 */
const actionTimes: [number, number][] = [
  [15, 14],
  [31, 13],
  [55, 12],
  [88, 11],
  [129, 10],
  [181, 9],
  [242, 8],
  [316, 7],
  [401, 6],
];

export const getActionTime = (speed: number) =>
  actionTimes.find(([limit]) => speed <= limit)?.[1] ?? 5;

/*
 * Its stat changes come in two: power (Attack and Sp. Atk together) and
 * guard (Defense and Sp. Def together), one step up or down. It has no
 * Speed, accuracy or evasion stages.
 */
const toPowerAndGuard = (boosts: StatBoosts | undefined) => {
  if (!boosts) {
    return undefined;
  }

  const changes: StatBoosts = {};

  for (const [stat, change] of Object.entries(boosts)) {
    const step = Math.sign(change);

    if (stat === "atk" || stat === "spa") {
      changes.atk = step;
      changes.spa = step;
    } else if (stat === "def" || stat === "spd") {
      changes.def = step;
      changes.spd = step;
    }
  }

  return Object.keys(changes).length ? changes : undefined;
};

/*
 * A move as it plays in a style. Its numbers, its added effect's chance
 * and turns, its crit stage, draining, recoil, healing and HP cost come
 * from that style. Flinching is replaced by the push on the target's wait,
 * and no move hits more than once, charges first or needs a rest after:
 * its waits carry that. A move without style numbers plays as standard,
 * with its own numbers.
 */
const playMoveStyle = (move: BattleMove, style: MoveStyleSlug) => {
  const base = getMoveEffect(move.slug, 8);
  const numbers = move.styles?.[style] ?? move.styles?.standard;
  const secondaries = (base.secondaries ?? []).flatMap((secondary) => {
    const boosts = toPowerAndGuard(secondary.boosts);

    return secondary.status || boosts
      ? [
          {
            boosts,
            chance: numbers?.effectChance ?? secondary.chance,
            self: secondary.self,
            status: secondary.status,
          },
        ]
      : [];
  });
  const effect: MoveEffect = {
    alwaysCrit: base.alwaysCrit,
    boosts: toPowerAndGuard(base.boosts),
    boostsSelf: base.boostsSelf,
    confuse: base.confuse,
    crit: numbers ? numbers.critStage : base.crit,
    drain: numbers
      ? numbers.damageHpShare !== null && numbers.damageHpShare > 0
        ? numbers.damageHpShare
        : undefined
      : base.drain,
    heal: numbers
      ? numbers.maxHpShare !== null && numbers.maxHpShare > 0
        ? numbers.maxHpShare
        : undefined
      : base.heal,
    hpCost:
      numbers?.maxHpShare !== null &&
      numbers?.maxHpShare !== undefined &&
      numbers.maxHpShare < 0
        ? -numbers.maxHpShare
        : undefined,
    protect: base.protect,
    recoil: numbers
      ? numbers.damageHpShare !== null && numbers.damageHpShare < 0
        ? -numbers.damageHpShare
        : undefined
      : base.recoil,
    rest: base.rest,
    secondaries: secondaries.length ? secondaries : undefined,
    selfBoosts: toPowerAndGuard(base.selfBoosts),
    selfDestruct: numbers ? false : base.selfDestruct,
    status: base.status,
    turns: numbers?.effectTurns ?? undefined,
    yawn: base.yawn,
  };

  return {
    effect,
    move: numbers
      ? { ...move, accuracy: numbers.accuracy, power: numbers.power }
      : move,
    targetWait: numbers?.targetWait ?? 0,
    userWait: numbers?.userWait ?? 0,
  };
};

/* Each move in each style is worked out once, as every turn asks again. */
const styledMoves = new WeakMap<
  BattleMove,
  Map<MoveStyleSlug, ReturnType<typeof playMoveStyle>>
>();

const useMoveStyle = (move: BattleMove, style: MoveStyleSlug) => {
  const byStyle = styledMoves.get(move) ?? new Map();
  const kept = byStyle.get(style);

  if (kept) {
    return kept;
  }

  const used = playMoveStyle(move, style);

  byStyle.set(style, used);
  styledMoves.set(move, byStyle);

  return used;
};

export const createLegendsArceusRules = (game: BattleGame): RuleBook => ({
  game,
  getActionTime: (fighter) =>
    getActionTime(
      Math.floor(
        fighter.stats.spe *
          getStageMultiplier(fighter.boosts.spe) *
          (fighter.status === "par" ? 0.5 : 1),
      ),
    ),
  getCritChance: (_attacker, effect) =>
    critChances[Math.min(3, effect.crit ?? 0)],
  getRolls: ({ attacker, crit, defender, move }) => {
    if (move.category === "status" || move.power === null) {
      return [0];
    }

    const typeMultiplier = getTypeMultiplier(move.typeSlug, defender);

    if (typeMultiplier === 0) {
      return [0];
    }

    const physical = move.category === "physical";
    const attack =
      (physical ? attacker.stats.atk : attacker.stats.spa) *
      getStageMultiplier(
        crit
          ? Math.max(0, physical ? attacker.boosts.atk : attacker.boosts.spa)
          : physical
            ? attacker.boosts.atk
            : attacker.boosts.spa,
      );
    const defense =
      (physical ? defender.stats.def : defender.stats.spd) *
      getStageMultiplier(
        crit
          ? Math.min(0, physical ? defender.boosts.def : defender.boosts.spd)
          : physical
            ? defender.boosts.def
            : defender.boosts.spd,
      );
    const base = Math.floor(
      Math.floor(
        ((100 + Math.floor(attack) + 15 * attacker.pokemon.level) *
          move.power) /
          (Math.floor(defense) + 50),
      ) / 5,
    );
    const isStab = attacker.pokemon.types.includes(move.typeSlug);

    return Array.from({ length: 16 }, (_, index) => {
      let damage = crit ? Math.floor(base * 1.5) : base;

      damage = Math.floor((damage * (85 + index)) / 100);
      damage = isStab ? Math.floor(damage * 1.25) : damage;
      damage = Math.floor(damage * typeMultiplier);
      damage =
        physical && attacker.status === "brn" ? Math.floor(damage / 2) : damage;

      return Math.max(1, damage);
    });
  },
  getStats,
  getTypeMultiplier,
  isContact: () => false,
  maxStage: 1,
  useMoveStyle,
});
