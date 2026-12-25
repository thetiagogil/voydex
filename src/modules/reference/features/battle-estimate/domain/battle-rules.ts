import type { BattleGame } from "../types";

import type { BattleStat } from "./move-effects";

/*
 * The numbers a main-series game battles by, by generation: critical-hit
 * odds, how status conditions hurt and how long they last, stat stages and
 * the end-of-turn healing and damage. The damage itself comes from the
 * damage calculator.
 */

/* Critical-hit odds by crit stage, from Generation 2 on. */
const critOddsByGeneration: [number, number[]][] = [
  [2, [17 / 256, 32 / 256, 64 / 256, 85 / 256, 128 / 256]],
  [3, [1 / 16, 1 / 8, 1 / 4, 1 / 3, 1 / 2]],
  [6, [1 / 16, 1 / 8, 1 / 2, 1]],
  [7, [1 / 24, 1 / 8, 1 / 2, 1]],
];

/*
 * The odds a hit lands as a critical hit. Generation 1 reads them from the
 * attacker's base Speed (eight times the odds for Slash and its kind).
 */
export const getCritChance = ({
  baseSpeed,
  generation,
  stage,
}: {
  baseSpeed: number;
  generation: number;
  stage: number;
}) => {
  if (generation === 1) {
    const threshold = Math.floor(baseSpeed / 2) * (stage > 0 ? 8 : 1);

    return Math.min(255, threshold) / 256;
  }

  const odds =
    critOddsByGeneration.findLast(([from]) => from <= generation)?.[1] ??
    critOddsByGeneration[0][1];

  return odds[Math.min(stage, odds.length - 1)];
};

/* How much a stat stage multiplies it: 2/2 at 0, 3/2 at +1, 2/3 at -1. */
export const getStageMultiplier = (stat: BattleStat, stage: number) => {
  const base = stat === "accuracy" || stat === "evasion" ? 3 : 2;

  return stage >= 0 ? (base + stage) / base : base / (base - stage);
};

/* A stat stage, kept within ±6, or within ±1 in a game with one step (Legends: Arceus). */
export const clampStage = (stage: number, maxStage = 6) =>
  Math.max(-maxStage, Math.min(maxStage, stage));

/* Paralysis: the share of turns it can't move, and what it does to Speed. */
export const getParalysis = (generation: number) => ({
  fullParalysisChance: 0.25,
  speedMultiplier: generation >= 7 ? 0.5 : 0.25,
});

/* Burn's damage each turn, as a share of full HP. */
export const getBurnDamageShare = ({ generation, ruleSet }: BattleGame) =>
  ruleSet === "legends-arceus"
    ? 1 / 12
    : generation === 1 || generation >= 7
      ? 1 / 16
      : 1 / 8;

/* Poison's damage each turn, as a share of full HP. */
export const getPoisonDamageShare = ({ generation, ruleSet }: BattleGame) =>
  ruleSet === "legends-arceus" ? 1 / 6 : generation === 1 ? 1 / 16 : 1 / 8;

/*
 * How many turns sleep lasts, picked at random when it starts: the turns it
 * can't move before it wakes.
 */
export const getSleepTurns = (generation: number, random: () => number) => {
  const [min, max] =
    generation === 1
      ? [1, 7]
      : generation === 2
        ? [1, 6]
        : generation <= 4
          ? [1, 4]
          : [1, 3];

  return min + Math.floor(random() * (max - min + 1));
};

/* The chance a frozen Pokémon thaws at the start of its turn; none in Generation 1. */
export const getThawChance = (generation: number) =>
  generation === 1 ? 0 : generation === 2 ? 25 / 256 : 0.2;

/* Confusion: how many turns it lasts and the chance it hits itself each turn. */
export const getConfusion = (generation: number, random: () => number) => ({
  selfHitChance: generation >= 7 ? 1 / 3 : 0.5,
  turns:
    generation >= 7
      ? 1 + Math.floor(random() * 4)
      : 2 + Math.floor(random() * 4),
});

/* Weather's chip damage on those it hurts, as a share of full HP. */
export const WEATHER_CHIP_SHARE = 1 / 16;

/* Leftovers' healing each turn, as a share of full HP. */
export const LEFTOVERS_SHARE = 1 / 16;

/*
 * A berry that heals when HP falls to half or less: Oran Berry and Gen II's
 * Berry give 10 HP, Gold Berry 30, Sitrus Berry 30 in Generation 3 and a
 * quarter of full HP after.
 */
export const getBerryHealing = (
  item: string,
  generation: number,
  maxHp: number,
) => {
  switch (item) {
    case "Oran Berry":
    case "Berry":
      return 10;
    case "Gold Berry":
      return 30;
    case "Sitrus Berry":
      return generation <= 3 ? 30 : Math.floor(maxHp / 4);
    default:
      return 0;
  }
};

/* Berries that cure a status when it starts, and what they cure. */
export const curingBerries: Record<string, readonly string[]> = {
  "Aspear Berry": ["frz"],
  "Burnt Berry": ["frz"],
  "Cheri Berry": ["par"],
  "Chesto Berry": ["slp"],
  "Ice Berry": ["brn"],
  "Lum Berry": ["brn", "frz", "par", "psn", "slp", "tox"],
  "Mint Berry": ["slp"],
  "Miracle Berry": ["brn", "frz", "par", "psn", "slp", "tox"],
  "Pecha Berry": ["psn", "tox"],
  "PRZ Cure Berry": ["par"],
  "PSN Cure Berry": ["psn", "tox"],
  "Rawst Berry": ["brn"],
};

/* Abilities that keep every status condition out, and those that keep out some. */
export const statusImmuneAbilities: Record<string, readonly string[]> = {
  Comatose: ["brn", "frz", "par", "psn", "slp", "tox"],
  Immunity: ["psn", "tox"],
  Insomnia: ["slp"],
  Limber: ["par"],
  "Magma Armor": ["frz"],
  "Pastel Veil": ["psn", "tox"],
  "Purifying Salt": ["brn", "frz", "par", "psn", "slp", "tox"],
  "Sweet Veil": ["slp"],
  "Thermal Exchange": ["brn"],
  "Vital Spirit": ["slp"],
  "Water Bubble": ["brn"],
  "Water Veil": ["brn"],
};

/* Abilities no status move used on their Pokémon gets past. */
export const statusMoveProofAbilities = new Set([
  "Good as Gold",
  "Magic Bounce",
]);

/* Status moves made of powder or spores, which Grass types shrug off from Generation 6. */
export const powderMoves = new Set([
  "cotton-spore",
  "poison-powder",
  "sleep-powder",
  "spore",
  "stun-spore",
]);

/* Status moves made of sound, which Soundproof keeps out. */
export const soundMoves = new Set([
  "confide",
  "grass-whistle",
  "growl",
  "metal-sound",
  "noble-roar",
  "screech",
  "sing",
  "supersonic",
]);

/* Held items that keep their holder to attacks, or to the first move it uses. */
export const attackOnlyItems = new Set([
  "Assault Vest",
  "Choice Band",
  "Choice Scarf",
  "Choice Specs",
]);

/* Types that weather doesn't hurt. */
export const weatherImmuneTypes: Record<string, readonly string[]> = {
  Hail: ["ice"],
  Sand: ["ground", "rock", "steel"],
};

/* How long weather from an ability lasts: for good before Generation 6, five turns after. */
export const getAbilityWeatherTurns = (generation: number) =>
  generation >= 6 ? 5 : Infinity;

/* Abilities that bring weather as their Pokémon comes out. */
export const weatherAbilities: Record<
  string,
  "Hail" | "Rain" | "Sand" | "Snow" | "Sun"
> = {
  Drizzle: "Rain",
  Drought: "Sun",
  "Sand Stream": "Sand",
  "Snow Warning": "Hail",
};

/* Turns a Dynamax lasts. */
export const DYNAMAX_TURNS = 3;

/* A fight longer than this many turns ends without a winner. */
export const MAX_TURNS = 60;
