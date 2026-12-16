import { Generations, toID } from "@smogon/calc";

import { getDefensiveTypeMultiplier } from "@/modules/reference/features/pokemon/domain/type-effectiveness";

import type { BattleGame, BattlePokemon } from "../types";
import type { BattleStats, Fighter, RuleBook } from "./battle-fighter";

/*
 * Legends: Arceus's rules, in its Standard style (no Agile or Strong
 * moves): its own stat and damage formulas, a type chart where a double
 * weakness is 2.5× and a double resistance 0.4×, and turns that come by
 * Speed on a timeline instead of one each. Its Pokémon have natures but no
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
  isContact: () => false,
});
