import type { BattleGame, BattlePokemon, BattleSide } from "../types";
import {
  createFighter,
  pickAbility,
  type Fighter,
  type RuleBook,
} from "./battle-fighter";
import { createRandom, hashSeed, type Random } from "./battle-random";
import {
  enterBattle,
  getHpShare,
  playUntilFaint,
  type BattleEvent,
  type BattleField,
} from "./battle-turns";
import { createLegendsArceusRules } from "./legends-arceus-rules";
import { createLegendsZaRules } from "./legends-za-rules";
import { createMainlineRules } from "./mainline-rules";

/*
 * The battle estimate: a fight played many times with its damage rolls,
 * critical hits, misses and added effects, and the share of fights your side
 * wins. A fight one on one is a duel; a team battle sends each side's next
 * Pokémon in as one faints, carrying the HP left. The same fight always
 * gives the same win chance, as it is seeded by who is in it. A battle to
 * watch is one more fight, with luck of its own.
 */

/* Fights per estimate at most: enough for a steady answer, few enough for a phone. */
const DUEL_RUNS = 48;
const TEAM_RUNS = 64;
/*
 * A one-sided fight stops early: checked every this many fights, it stops
 * once its win chance is this far from even (0.5), as more fights wouldn't
 * move it across the lines that turn it into words.
 */
const RUN_BLOCK = 16;
const CLEAR_MARGIN = 0.4;

const isSettled = (total: number, runs: number) =>
  runs % RUN_BLOCK === 0 && Math.abs(total / runs - 0.5) >= CLEAR_MARGIN;

/* A Pokémon's identity for seeding and caching its fights. */
const getPokemonKey = (pokemon: BattlePokemon) =>
  [
    pokemon.formSlug,
    pokemon.level,
    pokemon.abilities.join("+"),
    pokemon.item,
    pokemon.nature,
    pokemon.teraType,
    pokemon.dynamaxes,
    pokemon.boss ? JSON.stringify(pokemon.boss) : "",
    pokemon.moves
      .map((move) => `${move.slug ?? move.typeSlug}:${move.power}`)
      .join(","),
  ].join("/");

const getSideKey = (side: BattleSide) =>
  `${side.picker}:${getPokemonKey(side.pokemon)}`;

const newField = (): BattleField => ({ weather: null, weatherTurns: 0 });

/* A fight's score for your side: a win, a loss, or half for a draw or a double knockout. */
const getScore = (your: Fighter | null, their: Fighter | null) =>
  !your || !their
    ? 0.5
    : your.hp > 0 && their.hp <= 0
      ? 1
      : your.hp <= 0 && their.hp > 0
        ? 0
        : 0.5;

/* One battle to show turn by turn: what happened, in order, and who won it. */
export type BattleReplay = { log: BattleEvent[]; score: number };

/*
 * A fight one on one, over all its fights: your win chance, and the share of
 * their HP yours takes off, which tells two that would both lose apart.
 */
type Duel = { chance: number; damage: number };

export type BattleEstimator = ReturnType<typeof createBattleEstimator>;

export const createBattleEstimator = (
  game: BattleGame,
  {
    duelRuns = DUEL_RUNS,
    teamRuns = TEAM_RUNS,
  }: { duelRuns?: number; teamRuns?: number } = {},
) => {
  /*
   * The rule books its fights take turns with. Legends: Z-A plays half with
   * every hit on a rogue Mega a Plus Move and half with none, so its answer
   * is the middle of the best case and the worst.
   */
  const rulesByRun: RuleBook[] =
    game.ruleSet === "legends-arceus"
      ? [createLegendsArceusRules(game)]
      : game.ruleSet === "legends-za"
        ? [
            createLegendsZaRules(game, { plusMoves: true }),
            createLegendsZaRules(game, { plusMoves: false }),
          ]
        : [createMainlineRules(game)];
  const getRules = (runIndex: number) =>
    rulesByRun[runIndex % rulesByRun.length];
  const duelByKey = new Map<string, Duel>();

  const toFighter = (
    side: BattleSide,
    runIndex: number,
    owner: Fighter["side"],
  ) =>
    createFighter({
      ability: pickAbility(side.pokemon, game, runIndex),
      picker: side.picker,
      pokemon: side.pokemon,
      rules: getRules(runIndex),
      side: owner,
    });

  /* A Pokémon comes out, from its place on its side. */
  const sendIn = (
    fighter: Fighter,
    index: number,
    foe: Fighter,
    context: Parameters<typeof enterBattle>[2],
  ) => {
    context.log?.push({
      hp: getHpShare(fighter),
      index,
      kind: "enter",
      side: fighter.side,
      status: fighter.status,
    });
    enterBattle(fighter, foe, context);
  };

  /* One fight, one on one, from full HP: its score for your side and the damage it did. */
  const playDuel = (
    your: BattleSide,
    their: BattleSide,
    runIndex: number,
    random: Random,
    log: BattleEvent[] | null = null,
  ) => {
    const context = {
      field: newField(),
      log,
      random,
      rules: getRules(runIndex),
    };
    const yourFighter = toFighter(your, runIndex, "your");
    /* Their ability alternates on its own beat, so each pair of abilities meets. */
    const theirFighter = toFighter(
      their,
      Math.floor(runIndex / Math.max(1, your.pokemon.abilities.length)),
      "their",
    );

    sendIn(theirFighter, 0, yourFighter, context);
    sendIn(yourFighter, 0, theirFighter, context);
    playUntilFaint(yourFighter, theirFighter, context);

    return {
      damage: 1 - getHpShare(theirFighter),
      score: getScore(yourFighter, theirFighter),
    };
  };

  /*
   * One team battle: their Pokémon come out in their order, yours starts
   * with your lead, and when one of yours faints you send the one with the
   * best chance against theirs, or among equals the one that takes the most
   * off it, so one that can't touch it waits. HP and status carry over.
   * Gives your side's score, and how many of yours fainted.
   */
  const playTeam = (
    yours: BattleSide[],
    theirs: BattleSide[],
    runIndex: number,
    random: Random,
    log: BattleEvent[] | null = null,
  ): { fainted: number; score: number } => {
    const context = {
      field: newField(),
      log,
      random,
      rules: getRules(runIndex),
    };
    const waiting = yours.map((_, index) => index).slice(1);
    let theirIndex = 0;
    let yourIndex = 0;
    let your = toFighter(yours[0], runIndex, "your");
    let their = toFighter(theirs[0], runIndex, "their");
    const end = (score: number) => ({
      fainted: yours.length - waiting.length - (your.hp > 0 ? 1 : 0),
      score,
    });

    sendIn(their, theirIndex, your, context);
    sendIn(your, yourIndex, their, context);

    for (;;) {
      playUntilFaint(your, their, context);

      if (your.hp > 0 && their.hp > 0) {
        /* Neither could finish the other: a draw. */
        return end(0.5);
      }

      const theirFainted = their.hp <= 0;
      const yourFainted = your.hp <= 0;

      if (theirFainted) {
        theirIndex += 1;
      }

      if (theirFainted && theirIndex >= theirs.length) {
        return end(yourFainted && !waiting.length ? 0.5 : 1);
      }

      if (yourFainted && !waiting.length) {
        return end(0);
      }

      if (theirFainted) {
        their = toFighter(theirs[theirIndex], runIndex, "their");
      }

      if (yourFainted) {
        const facing = theirs[theirIndex];

        yourIndex = waiting.reduce((best, index) => {
          const next = getDuel(yours[index], facing);
          const kept = getDuel(yours[best], facing);

          return next.chance > kept.chance ||
            (next.chance === kept.chance && next.damage > kept.damage)
            ? index
            : best;
        });
        waiting.splice(waiting.indexOf(yourIndex), 1);
        your = toFighter(yours[yourIndex], runIndex, "your");
      }

      if (theirFainted) sendIn(their, theirIndex, your, context);
      if (yourFainted) sendIn(your, yourIndex, their, context);
    }
  };

  /*
   * Plays a fight over and over from its seed until its win chance is
   * settled or it has been played enough.
   */
  const estimate = (
    key: string,
    maxRuns: number,
    play: (run: number, random: Random) => number,
  ) => {
    const random = createRandom(hashSeed(key));
    let total = 0;
    let runs = 0;

    while (runs < maxRuns && !(runs > 0 && isSettled(total, runs))) {
      total += play(runs, random);
      runs += 1;
    }

    return total / runs;
  };

  const getDuelKey = (your: BattleSide, their: BattleSide) =>
    `${getSideKey(your)}|${getSideKey(their)}`;
  const getTeamKey = (yours: BattleSide[], theirs: BattleSide[]) =>
    `${yours.map(getSideKey).join(";")}|${theirs.map(getSideKey).join(";")}`;

  const getDuel = (your: BattleSide, their: BattleSide): Duel => {
    const key = getDuelKey(your, their);
    const kept = duelByKey.get(key);

    if (kept) {
      return kept;
    }

    let damage = 0;
    let runs = 0;
    const chance = estimate(key, duelRuns, (run, random) => {
      const fight = playDuel(your, their, run, random);

      damage += fight.damage;
      runs += 1;

      return fight.score;
    });
    const duel = { chance, damage: damage / runs };

    duelByKey.set(key, duel);

    return duel;
  };

  /* Your win chance one on one, from full HP: 0 to 1. */
  const duel = (your: BattleSide, their: BattleSide) =>
    getDuel(your, their).chance;

  /*
   * Your win chance in a team battle, 0 to 1, and how many of yours faint in
   * it on average.
   */
  const team = (
    yours: BattleSide[],
    theirs: BattleSide[],
  ): { chance: number; fainted: number } => {
    if (!yours.length || !theirs.length) {
      return { chance: yours.length ? 1 : 0, fainted: 0 };
    }

    let fainted = 0;
    let runs = 0;
    const chance = estimate(
      getTeamKey(yours, theirs),
      teamRuns,
      (run, random) => {
        const fight = playTeam(yours, theirs, run, random);

        fainted += fight.fainted;
        runs += 1;

        return fight.score;
      },
    );

    return { chance, fainted: fainted / runs };
  };

  /*
   * One battle played by the same rules as the win chance, with the luck its
   * seed gives: another seed is another battle, the same one plays it again.
   */
  const replay = (
    seed: number,
    maxRuns: number,
    play: (run: number, random: Random, log: BattleEvent[]) => number,
  ): BattleReplay => {
    const random = createRandom(seed);
    const log: BattleEvent[] = [];
    /* Which of the estimate's runs it stands for: the abilities they bring. */
    const run = Math.floor(random() * maxRuns);

    return { log, score: play(run, random, log) };
  };

  const replayDuel = (your: BattleSide, their: BattleSide, seed: number) =>
    replay(
      seed,
      duelRuns,
      (run, random, log) => playDuel(your, their, run, random, log).score,
    );

  /* Both sides need a Pokémon. */
  const replayTeam = (
    yours: BattleSide[],
    theirs: BattleSide[],
    seed: number,
  ) =>
    replay(
      seed,
      teamRuns,
      (run, random, log) => playTeam(yours, theirs, run, random, log).score,
    );

  return { duel, replayDuel, replayTeam, team };
};
