import {
  battleStats,
  type BattleTraining,
} from "@/modules/reference/features/battle-estimate/domain/battle-training";

import type { SimulatorSpread } from "../types";

/* A Pokémon's IVs or EVs as its fields hold them: text, "" when not set. */
export type SpreadFields = Record<(typeof battleStats)[number], string>;

export const statNames: Record<(typeof battleStats)[number], string> = {
  atk: "Attack",
  def: "Defense",
  hp: "HP",
  spa: "Sp. Atk",
  spd: "Sp. Def",
  spe: "Speed",
};

export const toSpreadFields = (spread: SimulatorSpread) =>
  Object.fromEntries(
    battleStats.map((stat) => [stat, spread[stat]?.toString() ?? ""]),
  ) as SpreadFields;

/* The numbers someone set, or null when one isn't a whole number in range. */
export const parseSpread = (
  fields: SpreadFields,
  max: number,
): SimulatorSpread | null => {
  const spread: SimulatorSpread = {};

  for (const stat of battleStats) {
    const text = fields[stat].trim();

    if (!text) continue;

    const value = Number(text);

    if (!Number.isInteger(value) || value < 0 || value > max) return null;

    spread[stat] = value;
  }

  return spread;
};

/* What's wrong with a set of IVs, in words; null when nothing is. */
export const getIvError = (fields: SpreadFields, max: number) =>
  parseSpread(fields, max)
    ? null
    : `Each IV is a whole number from 0 to ${max}.`;

export const sumSpread = (spread: SimulatorSpread) =>
  battleStats.reduce((total, stat) => total + (spread[stat] ?? 0), 0);

export const getEvError = (
  fields: SpreadFields,
  { max, total }: NonNullable<BattleTraining["evs"]>,
) => {
  const spread = parseSpread(fields, max);

  if (!spread) return `Each EV is a whole number from 0 to ${max}.`;

  return sumSpread(spread) > total
    ? `EVs add up to ${total} at most. These are ${sumSpread(spread)}.`
    : null;
};
