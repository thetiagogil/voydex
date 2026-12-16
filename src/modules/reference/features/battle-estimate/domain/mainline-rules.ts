import { Generations, toID } from "@smogon/calc";

import type { BattleGame } from "../types";
import type { Fighter, RuleBook } from "./battle-fighter";
import { getCritChance } from "./battle-rules";
import { createCalcDamage } from "./calc-damage";
import type { MoveEffect } from "./move-effects";

/* Items and abilities that raise the critical-hit stage. */
const critItems: Record<string, number> = {
  "Razor Claw": 1,
  "Scope Lens": 1,
};
const critItemsBySpecies: Record<string, [string, number]> = {
  chansey: ["Lucky Punch", 2],
  farfetchd: ["Leek", 2],
  "farfetchd-galar": ["Leek", 2],
  sirfetchd: ["Leek", 2],
};

const getCritStage = (attacker: Fighter, effect: MoveEffect) => {
  const speciesItem = critItemsBySpecies[attacker.pokemon.formSlug];

  return (
    (effect.crit ?? 0) +
    (attacker.item ? (critItems[attacker.item] ?? 0) : 0) +
    (speciesItem && attacker.item === speciesItem[0] ? speciesItem[1] : 0) +
    (attacker.ability === "Super Luck" ? 1 : 0)
  );
};

/* The main-series games' rules, Generations 1 to 9, damage from the damage calculator. */
export const createMainlineRules = (game: BattleGame): RuleBook => {
  const calc = createCalcDamage(game.generation);
  const moves = Generations.get(
    game.generation as Parameters<typeof Generations.get>[0],
  ).moves;
  return {
    game,
    getCritChance: (attacker, effect) =>
      getCritChance({
        baseSpeed: attacker.pokemon.baseStats.speed,
        generation: game.generation,
        stage: getCritStage(attacker, effect),
      }),
    getRolls: calc.getRolls,
    getStats: (pokemon) => calc.getStats(pokemon),
    isContact: (move) =>
      Boolean(move.slug && moves.get(toID(move.slug))?.flags.contact),
  };
};
