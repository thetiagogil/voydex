import {
  getTypeDamageClass,
  getTypicalPower,
  type BaseStats,
} from "@/modules/reference/features/pokemon/domain/battle-math";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";

import type { BattleBossMove, BattleGame, BattleMove } from "../types";
import { typicalTiming } from "./legends-za-rules";

/*
 * A boss's move: its boss version's power and timing where the game has
 * one, with the move's own cooldown (or a typical one) where the boss's
 * attack pattern times it.
 */
export const toBossMove = (
  move: BattleMove,
  bossMove: BattleBossMove | undefined,
): BattleMove =>
  bossMove
    ? {
        ...move,
        power: move.category === "status" ? move.power : bossMove.power,
        timing: {
          cooldown:
            bossMove.cooldown ??
            move.timing?.cooldown ??
            typicalTiming.cooldown,
          effectSeconds: move.timing?.effectSeconds ?? null,
          execution: bossMove.execution,
          hits: bossMove.hits,
          windUp: bossMove.windUp,
        },
      }
    : move;

/* A move from a type alone, for a Pokémon whose moves Voydex doesn't have. */
export const toTypeMove = (
  type: { name: string; slug: string },
  level: number,
  baseStats: BaseStats,
  game: BattleGame,
): BattleMove[] =>
  isPokemonTypeSlug(type.slug)
    ? [
        {
          accuracy: 100,
          category: getTypeDamageClass(type.slug, game.generation, baseStats),
          name: type.name,
          power: getTypicalPower(level),
          priority: 0,
          slug: null,
          typeSlug: type.slug,
          zMoveName: null,
        },
      ]
    : [];
