import type { BattleMove, MoveStyleSlug } from "../types";
import type { Fighter, RuleBook } from "./battle-fighter";
import { getMoveEffect, type MoveEffect } from "./move-effects";

/*
 * Move styles, in a game that has them (Legends: Arceus). A Pokémon can use
 * a move in its standard style, or in its agile style (weaker, and its next
 * turn comes sooner) or its strong style (stronger, and its next turn comes
 * later). In any other game a move is used one way, with its own numbers.
 */

export type MoveUse = {
  effect: MoveEffect;
  move: BattleMove;
  /* Null in a game without move styles. */
  style: MoveStyleSlug | null;
  /* What it adds to the target's wait, and to the user's, before an agile streak fades them. */
  targetWait: number;
  userWait: number;
};

/*
 * A move as it's used: in its style, as it plays in real time, or with its
 * own numbers in a game without either.
 */
export const getMoveUse = (
  rules: RuleBook,
  move: BattleMove,
  style: MoveStyleSlug | null,
): MoveUse =>
  rules.useMoveStyle && style
    ? { ...rules.useMoveStyle(move, style), style }
    : rules.realTime
      ? {
          ...rules.realTime.useMove(move),
          style: null,
          targetWait: 0,
          userWait: 0,
        }
      : {
          effect: getMoveEffect(move.slug, rules.game.generation),
          move,
          style: null,
          targetWait: 0,
          userWait: 0,
        };

/*
 * The styles a Pokémon may use a move in: every style the move has for the
 * player and for a trainer who battles with thought, the standard one for
 * the rest. Every move counts as mastered.
 */
export const getStyleChoices = (
  attacker: Fighter,
  move: BattleMove,
  rules: RuleBook,
): (MoveStyleSlug | null)[] => {
  if (!rules.useMoveStyle) {
    return [null];
  }

  if (attacker.picker === "basic-trainer" || !move.styles) {
    return ["standard"];
  }

  return (["standard", "agile", "strong"] as const).filter(
    (style) => style === "standard" || move.styles?.[style],
  );
};

/*
 * Agile moves used in a row count for less: each one's push on the waits is
 * a third of the one before, down to a 81st from the fifth on.
 */
const getAgileFade = (streak: number) => 1 / 3 ** Math.min(streak, 4);

/*
 * What a move adds to the user's wait and the target's this time, after
 * `agileStreak` agile moves in a row: an agile move's head start on the
 * user and its push on the target fade with each one.
 */
export const getUseWaits = (agileStreak: number, use: MoveUse) => {
  if (use.style !== "agile") {
    return { target: use.targetWait, user: use.userWait };
  }

  const fade = getAgileFade(agileStreak);

  return {
    target: use.targetWait * fade,
    user: use.userWait < 0 ? use.userWait * fade : use.userWait,
  };
};
