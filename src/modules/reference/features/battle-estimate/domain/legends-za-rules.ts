import { getDefensiveTypeMultiplier } from "@/modules/reference/features/pokemon/domain/type-effectiveness";

import type {
  BattleBoss,
  BattleGame,
  BattleMove,
  BattleMoveTiming,
  BattlePokemon,
} from "../types";
import type { BattleStats, Fighter, RuleBook } from "./battle-fighter";
import { createCalcDamage } from "./calc-damage";
import {
  getMoveEffect,
  type BattleStat,
  type MoveEffect,
  type MoveSecondary,
  type StatBoosts,
} from "./move-effects";

/*
 * Legends: Z-A's rules, as a rough estimate. Its battles play out in real
 * time: a move winds up, takes effect, plays out, and then waits out its
 * cooldown, while the user can use its other moves. Damage follows the
 * main-series formula with Z-A's own numbers: battle damage at 70%,
 * resistances at 0.6× and 0.3×, same-type moves at 1.5× and critical hits
 * at 1.5×. Nothing misses, as there is no accuracy (dodging decides that,
 * and has no numbers). Stat changes are one step and last their seconds.
 * Status conditions are left out: how long they last and how much they hurt
 * aren't known. So are the Mega gauge and Plus Moves. A boss (a rogue Mega)
 * has many times its plain stats, uses its own versions of its moves, hits
 * a Pokémon immune to them for 0.3×, and takes less from 4× hits.
 */

const calc = createCalcDamage(9);

/* Damage in battle: 70% of what the formula gives. */
const BATTLE_DAMAGE_SHARE = 0.7;
const STAB_MULTIPLIER = 1.5;
const CRIT_MULTIPLIER = 1.5;
/* Its critical-hit odds by stage: 1 in 24, then 1 in 8, 1 in 2, always. */
const critChances = [1 / 24, 1 / 8, 1 / 2, 1];

/* A boss's hit on a Pokémon immune to it. */
const BOSS_IMMUNE_HIT = 0.3;
/* A rogue Mega in its arena takes 0.3× from moves that aren't Plus Moves. */
const NON_PLUS_CUT = 0.3;
/* A boss takes a further 0.63× from a 4× or 8× hit. */
const SUPER_EFFECTIVE_CUT = 0.63;
/* What a boss's damage cuts leave of a hit on it. */
const getBossCut = (
  boss: BattleBoss | undefined,
  typeMultiplier: number,
  plusMoves: boolean,
) =>
  !boss
    ? 1
    : (boss.cutsNonPlusDamage && !plusMoves ? NON_PLUS_CUT : 1) *
      (boss.cutsSuperEffectiveDamage && typeMultiplier >= 4
        ? SUPER_EFFECTIVE_CUT
        : 1);

/* A boss's stats: its plain stats, times its multipliers. */
const getBossStats = (pokemon: BattlePokemon, stats: BattleStats) => {
  const { boss } = pokemon;

  return boss
    ? {
        atk: Math.floor(stats.atk * boss.multipliers.atk),
        def: Math.floor(stats.def * boss.multipliers.def),
        hp: Math.floor(stats.hp * boss.multipliers.hp),
        spa: Math.floor(stats.spa * boss.multipliers.spa),
        spd: Math.floor(stats.spd * boss.multipliers.spd),
        spe: Math.floor(stats.spe * boss.multipliers.spe),
      }
    : stats;
};

/* Frames a second, for wind-ups and executions. */
const FRAMES_PER_SECOND = 30;
/* No move's cooldown goes under this, however fast the user. */
const MIN_COOLDOWN = 3;

/*
 * A typical damaging move's timing, for a move Voydex has no timing for (a
 * stand-in from its types): the middle of the game's own damaging moves.
 */
export const typicalTiming: BattleMoveTiming = {
  cooldown: 8,
  effectSeconds: null,
  execution: 20 / FRAMES_PER_SECOND,
  hits: 1,
  windUp: 15 / FRAMES_PER_SECOND,
};

/* A move's timing in seconds, from its frames: wind-up and execution at 30 a second. */
export const toMoveTiming = ({
  cooldownSeconds,
  effectSeconds,
  executionFrames,
  hits,
  windUpFrames,
}: {
  cooldownSeconds: number;
  effectSeconds: number | null;
  executionFrames: number;
  hits: number;
  windUpFrames: number;
}): BattleMoveTiming => ({
  cooldown: cooldownSeconds,
  effectSeconds,
  execution: executionFrames / FRAMES_PER_SECOND,
  hits,
  windUp: windUpFrames / FRAMES_PER_SECOND,
});

/*
 * How long the user waits after a move before using it again: its base
 * cooldown, 3 seconds shorter for every 100 Speed above 25, never under 3
 * seconds. Stat changes don't touch it.
 */
export const getCooldown = (speed: number, baseCooldown: number) =>
  Math.max(
    MIN_COOLDOWN,
    baseCooldown - (3 * Math.max(0, Math.floor(speed) - 25)) / 100,
  );

/* Its type chart: 2× and 4× as usual, but a resistance is 0.6× and a double one 0.3×. */
export const getTypeMultiplier = (
  typeSlug: Parameters<typeof getDefensiveTypeMultiplier>[0],
  defender: Fighter,
) => {
  const multiplier = getDefensiveTypeMultiplier(
    typeSlug,
    defender.pokemon.types,
    9,
  );

  return multiplier === 0.5
    ? 0.6
    : multiplier === 0.25
      ? 0.3
      : multiplier === 0.125
        ? 0.15
        : multiplier;
};

/* A stat change is one step either way: up by half, or down to two thirds. */
const getStageMultiplier = (stage: number) =>
  stage > 0 ? 1.5 : stage < 0 ? 0.67 : 1;

/* Speed changes move a Pokémon around the field, not its cooldowns; accuracy and evasion don't exist. */
const battleStats = new Set<BattleStat>(["atk", "def", "spa", "spd"]);

/* Stat changes as one step each, Attack, Defense, Sp. Atk and Sp. Def only. */
const toOneStep = (boosts: StatBoosts | undefined) => {
  if (!boosts) {
    return undefined;
  }

  const changes: StatBoosts = {};

  for (const [stat, change] of Object.entries(boosts)) {
    if (battleStats.has(stat as BattleStat) && change !== 0) {
      changes[stat as BattleStat] = Math.sign(change);
    }
  }

  return Object.keys(changes).length ? changes : undefined;
};

/*
 * A move as it plays in real time: it hits its set number of times, its
 * stat changes last its effect's seconds, and a flinch cancels the target's
 * wind-up. Nothing charges, rests after or knocks out in one hit: the
 * wind-up and the cooldown carry that. Status conditions are left out.
 */
const playRealTimeMove = (move: BattleMove) => {
  const base = getMoveEffect(move.slug, 9);
  const timing = move.timing ?? typicalTiming;
  const secondaries = (base.secondaries ?? []).flatMap(
    (secondary): MoveSecondary[] => {
      const boosts = toOneStep(secondary.boosts);

      return boosts || secondary.volatile === "flinch"
        ? [
            {
              boosts,
              chance: secondary.chance,
              self: secondary.self,
              volatile: secondary.volatile === "flinch" ? "flinch" : undefined,
            },
          ]
        : [];
    },
  );
  const effect: MoveEffect = {
    alwaysCrit: base.alwaysCrit,
    boosts: toOneStep(base.boosts),
    boostsSelf: base.boostsSelf,
    crit: base.crit,
    drain: base.drain,
    heal: base.heal,
    multihit: timing.hits > 1 ? [timing.hits, timing.hits] : undefined,
    recoil: base.recoil,
    secondaries: secondaries.length ? secondaries : undefined,
    selfBoosts: toOneStep(base.selfBoosts),
    selfDestruct: base.selfDestruct,
    turns: timing.effectSeconds ?? undefined,
  };

  return { effect, move: { ...move, accuracy: null }, timing };
};

/* Each move is worked out once, as every pick asks again. */
const realTimeMoves = new WeakMap<
  BattleMove,
  ReturnType<typeof playRealTimeMove>
>();

const useRealTimeMove = (move: BattleMove) => {
  const kept = realTimeMoves.get(move);

  if (kept) {
    return kept;
  }

  const used = playRealTimeMove(move);

  realTimeMoves.set(move, used);

  return used;
};

/*
 * `plusMoves`: every hit on a rogue Mega is a Plus Move, which its 0.3× cut
 * spares (the best case), or none is (the worst). How many are depends on
 * the player, so the estimate plays half its fights each way.
 */
export const createLegendsZaRules = (
  game: BattleGame,
  { plusMoves }: { plusMoves: boolean } = { plusMoves: true },
): RuleBook => ({
  game,
  getCritChance: (_attacker, effect) =>
    critChances[Math.min(3, effect.crit ?? 0)],
  getRolls: ({ attacker, crit, defender, move }) => {
    if (move.category === "status" || !move.power) {
      return [0];
    }

    /* A boss's moves still hit a Pokémon immune to them, for 0.3×. */
    const typeMultiplier =
      getTypeMultiplier(move.typeSlug, defender) ||
      (attacker.pokemon.boss ? BOSS_IMMUNE_HIT : 0);

    if (typeMultiplier === 0) {
      return [0];
    }

    const bossCut = getBossCut(
      defender.pokemon.boss,
      typeMultiplier,
      plusMoves,
    );

    const physical = move.category === "physical";
    const attackStage = physical ? attacker.boosts.atk : attacker.boosts.spa;
    const defenseStage = physical ? defender.boosts.def : defender.boosts.spd;
    /* A critical hit ignores the attacker's drops and the defender's raises. */
    const attack = Math.floor(
      (physical ? attacker.stats.atk : attacker.stats.spa) *
        getStageMultiplier(crit ? Math.max(0, attackStage) : attackStage),
    );
    const defense = Math.max(
      1,
      Math.floor(
        (physical ? defender.stats.def : defender.stats.spd) *
          getStageMultiplier(crit ? Math.min(0, defenseStage) : defenseStage),
      ),
    );
    const formula =
      Math.floor(
        (attack *
          move.power *
          (Math.floor((2 * attacker.pokemon.level) / 5) + 2)) /
          (50 * defense),
      ) + 2;
    const base = crit ? Math.floor(formula * CRIT_MULTIPLIER) : formula;
    const isStab = attacker.pokemon.types.includes(move.typeSlug);

    return Array.from({ length: 16 }, (_, index) => {
      let damage = Math.floor((base * (85 + index)) / 100);

      damage = isStab ? Math.floor(damage * STAB_MULTIPLIER) : damage;
      damage = Math.floor(damage * typeMultiplier);
      damage = Math.floor(damage * bossCut);
      damage = Math.floor(damage * BATTLE_DAMAGE_SHARE);

      return Math.max(1, damage);
    });
  },
  getStats: (pokemon) => getBossStats(pokemon, calc.getStats(pokemon)),
  getTypeMultiplier,
  isContact: () => false,
  maxStage: 1,
  realTime: {
    getCooldown: (fighter, timing) =>
      getCooldown(fighter.stats.spe, timing.cooldown),
    useMove: useRealTimeMove,
  },
});
