import {
  estimateLimits,
  type StoryFight,
} from "@/modules/mainline/public-simulator-sources";
import type { BattleEstimator } from "@/modules/reference/features/battle-estimate/domain/battle-estimator";
import type { BattleGame } from "@/modules/reference/features/battle-estimate/types";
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

const getTheirsPick = (theirs: readonly SimulatorFighter[]) =>
  keepsItsOrder(theirs) ? "order" : "best";

/* The battle the answer came from, to watch it turn by turn. */
export const toSimulatorFight = (
  { fighters, team: chance }: SimulatorAnswer & { fighters: SimulatorFighters },
  game: BattleGame,
): StoryFight => {
  const toSide = (side: readonly SimulatorFighter[]) =>
    side.map((fighter) => ({
      imageUrl: fighter.form.imageUrl,
      side: fighter.side,
    }));
  const yours = toSide(fighters.yours);

  return {
    chance,
    game,
    team: yours,
    theirs: toSide(fighters.theirs),
    theirsPick: getTheirsPick(fighters.theirs),
    yours,
  };
};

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
          { theirsPick: getTheirsPick(theirs) },
        ).chance;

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

/* Their side of your chance as it is written, so the two add up to 100%. */
export const getTheirChance = (yours: number) => 1 - nearestFive(yours) / 100;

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
    ? "Your team should win"
    : tone === "danger"
      ? "Their team should win"
      : "It could go either way";
};

/* Your best answer to one of theirs: who, and how often it wins. */
type BestAnswer = {
  chance: number;
  /* Their place on their side, and the place of yours that does best. */
  their: number;
  your: number;
};

/*
 * For each of theirs, in their order: which of yours does best against it
 * one on one. The first of yours wins a tie, as it comes out first.
 */
export const getBestAnswers = (duels: SimulatorAnswer["duels"]): BestAnswer[] =>
  (duels[0] ?? []).map((_, their) => {
    const your = duels.reduce(
      (best, row, index) => (row[their] > duels[best][their] ? index : best),
      0,
    );

    return { chance: duels[your][their], their, your };
  });

const listNames = (names: string[]) =>
  new Intl.ListFormat("en", { style: "long", type: "conjunction" }).format(
    names,
  );

/*
 * Why the battle comes out as it does, in a sentence or two: who on your
 * team does the most, and which of theirs nobody of yours beats one on
 * one. A team that wins anyway hears its strength first. Null for one
 * against one, where the answer is the whole story.
 */
export const describeReason = (
  { duels, team }: SimulatorAnswer,
  names: { theirs: string[]; yours: string[] },
) => {
  const theirCount = names.theirs.length;

  if (theirCount === 1 && names.yours.length === 1) return null;

  const unanswered = getBestAnswers(duels)
    .filter(({ chance }) => getChanceTone(chance) === "danger")
    .map(({ their }) => names.theirs[their]);
  const wins = duels.map(
    (row) => row.filter((chance) => getChanceTone(chance) === "ok").length,
  );
  const most = Math.max(...wins);

  if (unanswered.length === theirCount) {
    return getChanceTone(team) === "danger"
      ? "None of yours wins one on one, and together they don't wear them down either."
      : "None of yours wins one on one. Your team gets there by wearing them down, one after another.";
  }

  const top = most
    ? `${names.yours[wins.indexOf(most)]} does the most: it beats ${
        most === theirCount
          ? `all ${theirCount} of theirs`
          : `${most} of their ${theirCount}`
      } one on one.`
    : null;

  if (!unanswered.length) {
    return top ?? "Each of theirs has an even match on your team.";
  }

  const them = unanswered.length > 1 ? "them" : "it";

  return getChanceTone(team) === "ok"
    ? `${top ? `${top} ` : ""}Watch out for ${listNames(unanswered)}: nobody on your team beats ${them} one on one.`
    : `Nobody on your team beats ${listNames(unanswered)} one on one.${top ? ` ${top}` : ""}`;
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
