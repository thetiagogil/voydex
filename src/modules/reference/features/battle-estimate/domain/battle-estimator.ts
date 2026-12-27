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
import { hasStatusMove } from "./move-choice";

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
    /* Only where they are set, so every other fight keeps its seed. */
    ...(pokemon.ivs ? [`ivs:${JSON.stringify(pokemon.ivs)}`] : []),
    ...(pokemon.evs ? [`evs:${JSON.stringify(pokemon.evs)}`] : []),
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
 * A fight one on one, over all its fights: your win chance, the share of
 * their HP yours takes off, which tells two that would both lose apart, and
 * the share of its own it has left for whoever comes next.
 */
type DuelAnswer = { chance: number; damage: number; hpLeft: number };

/* Whether each side's Pokémon uses its status moves, where a player picks them. */
type StatusUse = Record<Fighter["side"], boolean>;

const bothAttack: StatusUse = { their: false, your: false };

type DuelChoice = DuelAnswer & { statusUse: StatusUse };

/*
 * A fight with both only attacking, and with status moves where they help:
 * to win it one on one, or in a team battle to come out of it with more HP.
 */
type Duel = {
  alone: DuelChoice;
  attacking: DuelAnswer;
  inTeam: DuelChoice;
};

/*
 * How much better status moves must do than attacking alone to be used: less
 * than this can be luck, over the fights played.
 */
const STATUS_MARGIN = 0.1;

/* A team battle over all its fights: your win chance and how many of yours faint. */
type TeamAnswer = { chance: number; fainted: number; usesStatus: boolean };

/*
 * Who a side sends in as one of its own faints: a trainer of the game keeps
 * its order, as the games' trainers do, and a player picks the best against
 * what it faces, so two teams of players meet on even terms.
 */
export type NextPick = "best" | "order";

/* It clearly wins more often, or at least as often without costing more Pokémon. */
const isBetterTeam = (one: TeamAnswer, other: TeamAnswer) =>
  one.chance >= other.chance + STATUS_MARGIN ||
  (one.chance >= other.chance && one.fainted <= other.fainted);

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
    statusUse: StatusUse,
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

    theirFighter.usesStatusMoves = statusUse.their;
    yourFighter.usesStatusMoves = statusUse.your;
    sendIn(theirFighter, 0, yourFighter, context);
    sendIn(yourFighter, 0, theirFighter, context);
    playUntilFaint(yourFighter, theirFighter, context);

    return {
      damage: 1 - getHpShare(theirFighter),
      hpLeft: getHpShare(yourFighter),
      score: getScore(yourFighter, theirFighter),
    };
  };

  /*
   * One team battle: their Pokémon come out in their order, yours starts
   * with your lead, and when one of yours faints you send the one with the
   * best chance against theirs, or among equals the one that takes the most
   * off it, so one that can't touch it waits. With `theirsPick` "best" theirs
   * chooses the same way against yours. HP and status carry over.
   * With `usesStatus`, a player's Pokémon uses its status moves against each
   * foe they leave it with more HP after.
   * Gives your side's score, and how many of yours fainted.
   */
  const playTeam = (
    yours: BattleSide[],
    theirs: BattleSide[],
    { theirsPick, usesStatus }: { theirsPick: NextPick; usesStatus: boolean },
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
    const theirWaiting = theirs.map((_, index) => index).slice(1);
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
      if (usesStatus) {
        const { statusUse } = getDuel(
          yours[yourIndex],
          theirs[theirIndex],
        ).inTeam;

        your.usesStatusMoves = statusUse.your;
        their.usesStatusMoves = statusUse.their;
      }

      your.statusUses = {};
      their.statusUses = {};

      playUntilFaint(your, their, context);

      if (your.hp > 0 && their.hp > 0) {
        /* Neither could finish the other: a draw. */
        return end(0.5);
      }

      const theirFainted = their.hp <= 0;
      const yourFainted = your.hp <= 0;

      if (theirFainted && !theirWaiting.length) {
        return end(yourFainted && !waiting.length ? 0.5 : 1);
      }

      if (yourFainted && !waiting.length) {
        return end(0);
      }

      if (theirFainted) {
        /* Against one of yours still standing, a player's side picks its answer too. */
        const facing = yours[yourIndex];

        theirIndex =
          theirsPick === "best" && !yourFainted
            ? theirWaiting.reduce((best, index) => {
                const next = getAnswer(facing, theirs[index], usesStatus);
                const kept = getAnswer(facing, theirs[best], usesStatus);

                return next.chance < kept.chance ||
                  (next.chance === kept.chance && next.hpLeft < kept.hpLeft)
                  ? index
                  : best;
              })
            : theirWaiting[0];
        theirWaiting.splice(theirWaiting.indexOf(theirIndex), 1);
        their = toFighter(theirs[theirIndex], runIndex, "their");
      }

      if (yourFainted) {
        const facing = theirs[theirIndex];

        /* When both fall at once and both may pick, neither sees the other's pick. */
        yourIndex =
          theirsPick === "best" && theirFainted
            ? waiting[0]
            : waiting.reduce((best, index) => {
                const next = getAnswer(yours[index], facing, usesStatus);
                const kept = getAnswer(yours[best], facing, usesStatus);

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

  const playDuels = (
    your: BattleSide,
    their: BattleSide,
    statusUse: StatusUse,
  ): DuelAnswer => {
    let damage = 0;
    let hpLeft = 0;
    let runs = 0;
    const chance = estimate(
      getDuelKey(your, their),
      duelRuns,
      (run, random) => {
        const fight = playDuel(your, their, statusUse, run, random);

        damage += fight.damage;
        hpLeft += fight.hpLeft;
        runs += 1;

        return fight.score;
      },
    );

    return { chance, damage: damage / runs, hpLeft: hpLeft / runs };
  };

  /* A player's Pokémon with a status move to use; a trainer picks turn by turn. */
  const mayUseStatus = ({ picker, pokemon }: BattleSide) =>
    picker === "player" && hasStatusMove(pokemon, getRules(0));

  /*
   * A fight one on one, each player's Pokémon attacking only or using its
   * status moves too, whichever clearly does better against a foe that attacks.
   */
  const getDuel = (your: BattleSide, their: BattleSide): Duel => {
    const key = getDuelKey(your, their);
    const kept = duelByKey.get(key);

    if (kept) {
      return kept;
    }

    const attacking = playDuels(your, their, bothAttack);
    const yourTry =
      mayUseStatus(your) && attacking.hpLeft <= 1 - STATUS_MARGIN
        ? playDuels(your, their, { their: false, your: true })
        : attacking;
    const theirTry =
      mayUseStatus(their) && attacking.damage >= STATUS_MARGIN
        ? playDuels(your, their, { their: true, your: false })
        : attacking;
    const choose = (statusUse: StatusUse): DuelChoice => ({
      ...(statusUse.your && statusUse.their
        ? playDuels(your, their, statusUse)
        : statusUse.your
          ? yourTry
          : statusUse.their
            ? theirTry
            : attacking),
      statusUse,
    });
    const duel = {
      alone: choose({
        their: theirTry.chance <= attacking.chance - STATUS_MARGIN,
        your: yourTry.chance >= attacking.chance + STATUS_MARGIN,
      }),
      attacking,
      inTeam: choose({
        their: theirTry.damage <= attacking.damage - STATUS_MARGIN,
        your: yourTry.hpLeft >= attacking.hpLeft + STATUS_MARGIN,
      }),
    };

    duelByKey.set(key, duel);

    return duel;
  };

  const getAnswer = (
    your: BattleSide,
    their: BattleSide,
    usesStatus: boolean,
  ): DuelAnswer => {
    const duel = getDuel(your, their);

    return usesStatus ? duel.inTeam : duel.attacking;
  };

  /* Your win chance one on one, from full HP: 0 to 1. */
  const duel = (your: BattleSide, their: BattleSide) =>
    getDuel(your, their).alone.chance;

  const teamByKey = new Map<string, TeamAnswer>();

  /*
   * A team battle both ways, attacking only and with status moves, and the
   * better one for you. Where their side is a player's too, both sides use
   * theirs, as neither gets to choose for the other.
   */
  const getTeam = (
    yours: BattleSide[],
    theirs: BattleSide[],
    theirsPick: NextPick,
  ): TeamAnswer => {
    const key = getTeamKey(yours, theirs);
    const keptKey = `${theirsPick}:${key}`;
    const kept = teamByKey.get(keptKey);

    if (kept) {
      return kept;
    }

    const play = (usesStatus: boolean): TeamAnswer => {
      let fainted = 0;
      let runs = 0;
      const chance = estimate(key, teamRuns, (run, random) => {
        const fight = playTeam(
          yours,
          theirs,
          { theirsPick, usesStatus },
          run,
          random,
        );

        fainted += fight.fainted;
        runs += 1;

        return fight.score;
      });

      return { chance, fainted: fainted / runs, usesStatus };
    };
    let best = play(theirs.some(mayUseStatus));

    if (
      !best.usesStatus &&
      (best.chance <= 1 - STATUS_MARGIN || best.fainted >= STATUS_MARGIN) &&
      yours.some(mayUseStatus)
    ) {
      const withStatus = play(true);

      best = isBetterTeam(withStatus, best) ? withStatus : best;
    }

    teamByKey.set(keptKey, best);

    return best;
  };

  /*
   * Your win chance in a team battle, 0 to 1, and how many of yours faint in
   * it on average.
   */
  const team = (
    yours: BattleSide[],
    theirs: BattleSide[],
    { theirsPick = "order" }: { theirsPick?: NextPick } = {},
  ): { chance: number; fainted: number } => {
    if (!yours.length || !theirs.length) {
      return { chance: yours.length ? 1 : 0, fainted: 0 };
    }

    const { chance, fainted } = getTeam(yours, theirs, theirsPick);

    return { chance, fainted };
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
      (run, random, log) =>
        playDuel(
          your,
          their,
          getDuel(your, their).alone.statusUse,
          run,
          random,
          log,
        ).score,
    );

  /* Both sides need a Pokémon. */
  const replayTeam = (
    yours: BattleSide[],
    theirs: BattleSide[],
    seed: number,
    { theirsPick = "order" }: { theirsPick?: NextPick } = {},
  ) =>
    replay(
      seed,
      teamRuns,
      (run, random, log) =>
        playTeam(
          yours,
          theirs,
          {
            theirsPick,
            usesStatus: getTeam(yours, theirs, theirsPick).usesStatus,
          },
          run,
          random,
          log,
        ).score,
    );

  return { duel, replayDuel, replayTeam, team };
};
