import type { BattleMove } from "../types";
import {
  canTakeStatus,
  type Fighter,
  type RuleBook,
  type Weather,
} from "./battle-fighter";
import { pickOne, type Random } from "./battle-random";
import { getMoveEffect, type MoveEffect } from "./move-effects";

/*
 * How each side picks its move. The player plays their best hit. An in-game
 * trainer plays as the games' trainers do: a boss (Gym Leader, Elite Four,
 * Champion, rival) goes for the knockout and its strongest hit, and uses a
 * status move when it helps. Other trainers pick at random among moves that
 * would do something.
 */

/* A move's expected damage on the target this turn, as a share of the target's HP left. */
const getExpectedShare = ({
  attacker,
  defender,
  effect,
  move,
  rolls,
}: {
  attacker: Fighter;
  defender: Fighter;
  effect: MoveEffect;
  move: BattleMove;
  rolls: number[];
}) => {
  if (move.category === "status" || defender.hp <= 0) {
    return 0;
  }

  const average = rolls.reduce((sum, value) => sum + value, 0) / rolls.length;
  const hits = effect.multihit
    ? (effect.multihit[0] + effect.multihit[1]) / 2
    : 1;
  const accuracy = move.accuracy === null ? 1 : move.accuracy / 100;
  /* A move that charges, flies up or needs a rest after counts at half. */
  const slowness =
    effect.charge || effect.semiInvulnerable || effect.recharge ? 0.5 : 1;

  if (effect.ohko) {
    return defender.pokemon.level > attacker.pokemon.level ? 0 : 0.3;
  }

  return (
    (Math.min(defender.hp, average * hits) / defender.hp) * accuracy * slowness
  );
};

/*
 * Whether a status move would do anything now: a condition the target can
 * take, a stat stage that can still move, healing with HP to heal.
 */
const isUsefulStatusMove = (
  attacker: Fighter,
  defender: Fighter,
  effect: MoveEffect,
  generation: number,
) => {
  if (effect.status) {
    return canTakeStatus(defender, effect.status, generation);
  }

  if (effect.yawn) {
    return !defender.status && !defender.drowsy;
  }

  if (effect.confuse) {
    return defender.confusionTurns === 0;
  }

  if (effect.heal || effect.rest) {
    return attacker.hp < attacker.maxHp;
  }

  if (effect.boosts) {
    const target = effect.boostsSelf ? attacker : defender;

    return Object.entries(effect.boosts).some(([stat, change]) => {
      const stage = target.boosts[stat as keyof typeof target.boosts];

      return change > 0 ? stage < 6 : stage > -6;
    });
  }

  return false;
};

/*
 * How much a boss wants a status move this turn: healing when it's low,
 * a condition or a stat change early, while it has HP to spare.
 */
const getStatusScore = (
  attacker: Fighter,
  defender: Fighter,
  effect: MoveEffect,
) => {
  const hpShare = attacker.hp / attacker.maxHp;

  if (effect.heal || effect.rest) {
    return hpShare < 0.5 ? 0.6 : 0;
  }

  if (effect.status === "slp" || effect.yawn) {
    return 0.45;
  }

  if (effect.status) {
    return 0.35;
  }

  if (effect.boosts) {
    const target = effect.boostsSelf ? attacker : defender;
    const raised = Object.values(target.boosts).some((stage) => stage >= 2);

    return hpShare > 0.6 && !raised ? 0.3 : 0.1;
  }

  return 0.2;
};

export const pickMove = ({
  attacker,
  defender,
  random,
  rules,
  weather,
}: {
  attacker: Fighter;
  defender: Fighter;
  random: Random;
  rules: RuleBook;
  weather: Weather | null;
}): { index: number; useZ: boolean } => {
  const { generation } = rules.game;
  const options = attacker.pokemon.moves.map((move, index) => {
    const effect = getMoveEffect(move.slug, generation);
    const useZ =
      Boolean(move.zMoveName) && !attacker.zUsed && attacker.item !== null;
    const rolls =
      move.category === "status"
        ? []
        : rules.getRolls({
            attacker,
            crit: false,
            defender,
            move,
            useMax: attacker.dynamaxTurns > 0,
            useZ,
            weather,
          });
    const share = getExpectedShare({ attacker, defender, effect, move, rolls });
    /* Its smallest roll knocks the target out. */
    const knocksOut =
      rolls.length > 0 && !effect.ohko && Math.min(...rolls) >= defender.hp;
    const useful =
      move.category === "status"
        ? isUsefulStatusMove(attacker, defender, effect, generation)
        : share > 0;

    return { effect, index, knocksOut, move, share, useful, useZ };
  });

  if (attacker.picker === "basic-trainer") {
    const useful = options.filter((option) => option.useful);
    const picked = pickOne(random, useful.length ? useful : options);

    return { index: picked.index, useZ: picked.useZ };
  }

  /* A move that surely knocks out wins, the most accurate first. */
  const knockouts = options.filter(
    (option) =>
      !option.effect.charge &&
      !option.effect.semiInvulnerable &&
      option.knocksOut,
  );

  if (knockouts.length) {
    const best = knockouts.reduce((left, right) =>
      (right.move.accuracy ?? 101) > (left.move.accuracy ?? 101) ||
      right.move.priority > left.move.priority
        ? right
        : left,
    );

    return { index: best.index, useZ: best.useZ };
  }

  const scored = options.map((option) => ({
    ...option,
    score:
      option.move.category === "status"
        ? attacker.picker === "smart-trainer" && option.useful
          ? getStatusScore(attacker, defender, option.effect)
          : -1
        : option.effect.selfDestruct && attacker.picker === "player"
          ? -1
          : option.share,
  }));
  const top = Math.max(...scored.map((option) => option.score));
  const best = scored.filter((option) => option.score >= top - 1e-9);
  const picked = pickOne(random, best);

  return { index: picked.index, useZ: picked.useZ };
};
