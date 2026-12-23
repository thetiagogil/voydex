import { estimateLimits } from "@/modules/mainline/public-simulator-sources";
import type { BattleEstimator } from "@/modules/reference/features/battle-estimate/domain/battle-estimator";
import type { Steps } from "@/shared/utils/steps";

import {
  assumedFields,
  type AssumedField,
  type SimulatorFighter,
  type SimulatorFighters,
} from "./simulator-battle";

/* What a setup comes to, every chance yours and from 0 to 1. */
export type SimulatorAnswer = {
  /* One on one from full HP: a row for each of yours, a column for each of theirs. */
  duels: number[][];
  /* The whole battle. */
  team: number;
};

/*
 * A team with one of the game's own trainers' Pokémon comes out in its
 * order, as in the games. Any other team picks its next the way yours does.
 */
export const keepsItsOrder = (fighters: readonly SimulatorFighter[]) =>
  fighters.some((fighter) => fighter.side.picker !== "player");

/*
 * The answer a fight at a time, so the page stays responsive. Null while a
 * side is empty. One against one is a single fight, asked once, so the
 * battle and its only matchup never disagree.
 */
export function* simulatorAnswerSteps(
  { theirs, yours }: SimulatorFighters,
  estimator: Pick<BattleEstimator, "duel" | "team">,
): Steps<SimulatorAnswer | null> {
  if (!yours.length || !theirs.length) {
    return null;
  }

  const duels: number[][] = [];

  for (const your of yours) {
    const row: number[] = [];

    for (const their of theirs) {
      row.push(estimator.duel(your.side, their.side));
      yield;
    }

    duels.push(row);
  }

  const team =
    yours.length === 1 && theirs.length === 1
      ? duels[0][0]
      : estimator.team(
          yours.map((fighter) => fighter.side),
          theirs.map((fighter) => fighter.side),
          { theirsPick: keepsItsOrder(theirs) ? "order" : "best" },
        );

  return { duels, team };
}

const nearestFive = (chance: number) => Math.round((chance * 100) / 5) * 5;

/*
 * A chance as the page writes it. It comes from a few dozen fights, so it
 * reads to the nearest 5%, and never as a sure thing either way.
 */
export const formatChance = (chance: number) => {
  const percent = nearestFive(chance);

  return percent >= 95 ? "95%+" : percent <= 5 ? "≤5%" : `${percent}%`;
};

/* The same chance in a sentence and to a screen reader. */
export const describeChance = (chance: number) => {
  const percent = nearestFive(chance);

  return percent >= 95
    ? "95% or more"
    : percent <= 5
      ? "5% or less"
      : `about ${percent}%`;
};

/* The lines Story calls a battle Strong or At risk by. */
export const getChanceTone = (chance: number) =>
  chance >= estimateLimits.strong
    ? "ok"
    : chance <= estimateLimits.challenging
      ? "danger"
      : "neutral";

/* The battle's answer in words. */
export const describeAnswer = (chance: number) => {
  const tone = getChanceTone(chance);

  return tone === "ok"
    ? "Your side should win"
    : tone === "danger"
      ? "Their side should win"
      : "It could go either way";
};

/* One thing the page assumed, and which Pokémon of a side it stands for. */
export type AssumedRow = {
  field: AssumedField;
  /* Their names, or null when it's the whole side. */
  names: string[] | null;
};

/* What a side leaves open, field by field, in the page's order. */
export const getAssumedRows = (
  fighters: readonly SimulatorFighter[],
): AssumedRow[] =>
  assumedFields.flatMap((field): AssumedRow[] => {
    const names = fighters.flatMap((fighter) =>
      fighter.assumed.includes(field) ? [fighter.name] : [],
    );

    return names.length
      ? [{ field, names: names.length === fighters.length ? null : names }]
      : [];
  });

/* What the battle takes in place of each. */
export const describeAssumed = (
  field: AssumedField,
  { assumedLevel }: { assumedLevel: number },
) =>
  ({
    ability: "Half the fights with each of its abilities",
    evs: "0 where you set none",
    ivs: "15 of 31 where you set none",
    level: `Level ${assumedLevel}`,
    moves: "One usual hit of each of its types",
    nature: "A neutral one",
  })[field];

export const assumedFieldLabels: Record<AssumedField, string> = {
  ability: "Ability",
  evs: "EVs",
  ivs: "IVs",
  level: "Level",
  moves: "Moves",
  nature: "Nature",
};
