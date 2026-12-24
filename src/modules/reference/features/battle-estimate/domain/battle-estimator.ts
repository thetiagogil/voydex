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
 * gives the same answer, as each is seeded by who is in it.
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

/* One fight as it was played: what happened, in order, and who won it. */
type PlayedFight = { log: BattleEvent[]; score: number };

/* A battle to show turn by turn, with your win chance across all its fights. */
export type BattleReplay = PlayedFight & { chance: number };

const countTurns = ({ log }: PlayedFight) =>
  log.filter((event) => event.kind === "turn").length;

const countCrits = ({ log }: PlayedFight) =>
  log.filter((event) => event.kind === "move" && event.crit).length;

/*
 * The fight that stands for the rest: one that ends as most of them do, and
 * of those one of middling length, so it is neither a lucky rush nor a
 * drawn-out one. Among those as long, it is the one with the fewest critical
 * hits: they happen, but a short fight shouldn't seem to turn on one.
 */
const pickTypicalFight = (fights: PlayedFight[], chance: number) => {
  const expected = chance >= 0.5 ? 1 : 0;
  const alike = fights.filter((fight) => fight.score === expected);
  const pool = alike.length ? alike : fights;

  const turns = pool.map(countTurns).sort((left, right) => left - right);
  const middle = turns[Math.floor((turns.length - 1) / 2)];

  return pool
    .filter((fight) => countTurns(fight) === middle)
    .reduce((best, fight) =>
      countCrits(fight) < countCrits(best) ? fight : best,
    );
};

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
   */
  const playTeam = (
    yours: BattleSide[],
    theirs: BattleSide[],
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
    const waiting = yours.map((_, index) => index).slice(1);
    let theirIndex = 0;
    let yourIndex = 0;
    let your = toFighter(yours[0], runIndex, "your");
    let their = toFighter(theirs[0], runIndex, "their");

    sendIn(their, theirIndex, your, context);
    sendIn(your, yourIndex, their, context);

    for (;;) {
      playUntilFaint(your, their, context);

      if (your.hp > 0 && their.hp > 0) {
        /* Neither could finish the other: a draw. */
        return 0.5;
      }

      const theirFainted = their.hp <= 0;
      const yourFainted = your.hp <= 0;

      if (theirFainted) {
        theirIndex += 1;
      }

      if (theirFainted && theirIndex >= theirs.length) {
        return yourFainted && !waiting.length ? 0.5 : 1;
      }

      if (yourFainted && !waiting.length) {
        return 0;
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
   * settled or it has been played enough. With `fights` it keeps each one.
   */
  const estimate = (
    key: string,
    maxRuns: number,
    play: (run: number, random: Random, log: BattleEvent[] | null) => number,
    fights: PlayedFight[] | null = null,
  ) => {
    const random = createRandom(hashSeed(key));
    let total = 0;
    let runs = 0;

    while (runs < maxRuns && !(runs > 0 && isSettled(total, runs))) {
      const log: BattleEvent[] | null = fights ? [] : null;
      const score = play(runs, random, log);

      if (fights && log) {
        fights.push({ log, score });
      }

      total += score;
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

  /* Your win chance in a team battle: 0 to 1. */
  const team = (yours: BattleSide[], theirs: BattleSide[]) =>
    !yours.length || !theirs.length
      ? yours.length
        ? 1
        : 0
      : estimate(getTeamKey(yours, theirs), teamRuns, (run, random) =>
          playTeam(yours, theirs, run, random),
        );

  /*
   * The same estimate, keeping the fight that stands for the rest: it plays
   * the very fights the win chance comes from, so the two always agree.
   */
  const replay = (
    key: string,
    maxRuns: number,
    play: Parameters<typeof estimate>[2],
  ): BattleReplay => {
    const fights: PlayedFight[] = [];
    const chance = estimate(key, maxRuns, play, fights);

    return { chance, ...pickTypicalFight(fights, chance) };
  };

  /* A typical fight one on one, turn by turn. */
  const replayDuel = (your: BattleSide, their: BattleSide) =>
    replay(
      getDuelKey(your, their),
      duelRuns,
      (run, random, log) => playDuel(your, their, run, random, log).score,
    );

  /* A typical team battle, turn by turn; both sides need a Pokémon. */
  const replayTeam = (yours: BattleSide[], theirs: BattleSide[]) =>
    replay(getTeamKey(yours, theirs), teamRuns, (run, random, log) =>
      playTeam(yours, theirs, run, random, log),
    );

  return { duel, replayDuel, replayTeam, team };
};
