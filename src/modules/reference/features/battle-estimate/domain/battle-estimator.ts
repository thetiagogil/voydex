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
  const duelChanceByKey = new Map<string, number>();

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

  /* One fight, one on one, from full HP. */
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

    enterBattle(theirFighter, yourFighter, context);
    enterBattle(yourFighter, theirFighter, context);
    playUntilFaint(yourFighter, theirFighter, context);

    return {
      score: getScore(yourFighter, theirFighter),
      your: yourFighter,
      their: theirFighter,
    };
  };

  /* Your win chance one on one, from full HP: 0 to 1. */
  const duel = (your: BattleSide, their: BattleSide) => {
    const key = `${getSideKey(your)}|${getSideKey(their)}`;
    const kept = duelChanceByKey.get(key);

    if (kept !== undefined) {
      return kept;
    }

    const random = createRandom(hashSeed(key));
    let total = 0;
    let runs = 0;

    while (runs < duelRuns && !(runs > 0 && isSettled(total, runs))) {
      total += playDuel(your, their, runs, random).score;
      runs += 1;
    }

    const chance = total / runs;

    duelChanceByKey.set(key, chance);

    return chance;
  };

  /*
   * Your win chance in a team battle: their Pokémon come out in their order,
   * yours starts with your lead, and when one of yours faints you send the
   * one with the best chance against theirs. HP and status carry over. A
   * trainer of the game keeps its order, as the games' trainers do; with
   * `theirsPick: "best"` their side chooses its next the way yours does, so
   * two teams of players meet on even terms.
   */
  const team = (
    yours: BattleSide[],
    theirs: BattleSide[],
    { theirsPick = "order" }: { theirsPick?: "best" | "order" } = {},
  ) => {
    if (!yours.length || !theirs.length) {
      return yours.length ? 1 : 0;
    }

    const random = createRandom(
      hashSeed(
        `${yours.map(getSideKey).join(";")}|${theirs.map(getSideKey).join(";")}`,
      ),
    );
    let total = 0;
    let runs = 0;

    for (let run = 0; run < teamRuns; run += 1) {
      if (run > 0 && isSettled(total, run)) {
        break;
      }

      const context = {
        field: newField(),
        log: null,
        random,
        rules: getRules(run),
      };
      const waiting = yours.map((_, index) => index).slice(1);
      const theirWaiting = theirs.map((_, index) => index).slice(1);
      let yourIndex = 0;
      let theirIndex = 0;
      let your = toFighter(yours[0], run, "your");
      let their = toFighter(theirs[0], run, "their");
      let score: number | null = null;

      enterBattle(their, your, context);
      enterBattle(your, their, context);

      while (score === null) {
        playUntilFaint(your, their, context);

        if (your.hp > 0 && their.hp > 0) {
          /* Neither could finish the other: a draw. */
          score = 0.5;
          break;
        }

        const theirFainted = their.hp <= 0;
        const yourFainted = your.hp <= 0;

        if (theirFainted && !theirWaiting.length) {
          score = yourFainted && !waiting.length ? 0.5 : 1;
          break;
        }

        if (yourFainted && !waiting.length) {
          score = 0;
          break;
        }

        if (theirFainted) {
          /* Against one of yours still standing, theirs may pick its answer too. */
          const facing = yours[yourIndex];
          const next =
            theirsPick === "best" && !yourFainted
              ? theirWaiting.reduce((best, index) =>
                  duel(facing, theirs[index]) < duel(facing, theirs[best])
                    ? index
                    : best,
                )
              : theirWaiting[0];

          theirWaiting.splice(theirWaiting.indexOf(next), 1);
          theirIndex = next;
          their = toFighter(theirs[theirIndex], run, "their");
        }

        if (yourFainted) {
          const facing = theirs[theirIndex];
          /* When both fall at once and both may pick, neither sees the other's pick. */
          const next =
            theirsPick === "best" && theirFainted
              ? waiting[0]
              : waiting.reduce((best, index) =>
                  duel(yours[index], facing) > duel(yours[best], facing)
                    ? index
                    : best,
                );

          waiting.splice(waiting.indexOf(next), 1);
          yourIndex = next;
          your = toFighter(yours[next], run, "your");
        }

        if (theirFainted) enterBattle(their, your, context);
        if (yourFainted) enterBattle(your, their, context);
      }

      total += score;
      runs += 1;
    }

    return total / runs;
  };

  /* One fight's events, for a turn-by-turn view, seeded by its number. */
  const replayDuel = (your: BattleSide, their: BattleSide, runIndex = 0) => {
    const log: BattleEvent[] = [];
    const result = playDuel(
      your,
      their,
      runIndex,
      createRandom(
        hashSeed(`${getSideKey(your)}|${getSideKey(their)}#${runIndex}`),
      ),
      log,
    );

    return { log, score: result.score };
  };

  return { duel, replayDuel, team };
};
