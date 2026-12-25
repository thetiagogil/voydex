import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";

import type {
  BattleGame,
  BattleMove,
  BattleMoveTiming,
  BattlePokemon,
  MovePicker,
  MoveStyleSlug,
} from "../types";
import type { Random } from "./battle-random";
import { statusImmuneAbilities } from "./battle-rules";
import type { BattleStat, MoveEffect, StatusSlug } from "./move-effects";

/*
 * A Pokémon while it fights: its HP, status, stat stages and the turn-by-turn
 * state the turn loop keeps (Truant's loafing, a move it charges, Yawn).
 */

export type BattleStats = {
  atk: number;
  def: number;
  hp: number;
  spa: number;
  spd: number;
  spe: number;
};

export type Weather = "Hail" | "Rain" | "Sand" | "Snow" | "Sun";

/* What the turn loop needs from a game's rules: its damage, stats and odds. */
export type RuleBook = {
  game: BattleGame;
  /*
   * For a game whose turns come by Speed on a timeline (Legends: Arceus):
   * how long it waits until its next turn. Without it, both sides move once
   * a turn.
   */
  getActionTime?: (fighter: Fighter) => number;
  /* The odds the hit is a critical hit. */
  getCritChance: (attacker: Fighter, effect: MoveEffect) => number;
  /* Every damage roll one hit can deal, in HP. */
  getRolls: (hit: {
    attacker: Fighter;
    crit: boolean;
    defender: Fighter;
    move: BattleMove;
    useMax: boolean;
    useZ: boolean;
    weather: Weather | null;
  }) => number[];
  getStats: (pokemon: BattlePokemon) => BattleStats;
  /*
   * For a game with a type chart of its own (the Legends games): how well a
   * type lands on this target. Without it, the usual chart.
   */
  getTypeMultiplier?: (typeSlug: PokemonTypeSlug, defender: Fighter) => number;
  /* It makes contact (for Static, Rough Skin, Rocky Helmet). */
  isContact: (move: BattleMove) => boolean;
  /*
   * How many stages a stat can go up or down: 6, or 1 in a game whose stat
   * changes are one step (Legends: Arceus).
   */
  maxStage?: number;
  /*
   * For a game whose battles play out in real time (Legends: Z-A): the move
   * as it plays there, with its timing, and how long this user waits after
   * it before it can use it again. Without it, battles go by turns.
   */
  realTime?: {
    getCooldown: (fighter: Fighter, timing: BattleMoveTiming) => number;
    useMove: (move: BattleMove) => {
      effect: MoveEffect;
      move: BattleMove;
      timing: BattleMoveTiming;
    };
  };
  /*
   * For a game with move styles (Legends: Arceus): the move as it's used in
   * a style, with its own numbers and effect, and what it adds to the
   * user's and the target's waits. Without it, a move is its own numbers.
   */
  useMoveStyle?: (
    move: BattleMove,
    style: MoveStyleSlug,
  ) => {
    effect: MoveEffect;
    move: BattleMove;
    targetWait: number;
    userWait: number;
  };
};

export type Fighter = {
  ability: string | null;
  /* Turns it has had to act since it came out, a lost one too. */
  actions: number;
  /* Agile moves it has used in a row, each counting for less than the one before. */
  agileStreak: number;
  boosts: Record<BattleStat, number>;
  /*
   * How long each stat change that wears off has left: its own turns, or
   * seconds in a game whose battles play out in real time. None for one
   * that lasts.
   */
  boostTurns: Partial<Record<BattleStat, number>>;
  /* The move it charges or flies up with, to strike next turn. */
  charging: number | null;
  confusionTurns: number;
  /* Turns left of Dynamax; 0 when it isn't. */
  dynamaxTurns: number;
  /* Yawn: 2 the turn it's used, 1 the next, and it falls asleep at the end of that. */
  drowsy: number;
  flinched: boolean;
  hp: number;
  /* Its held item, until it's used up. */
  item: string | null;
  /* Full HP, twice that while it Dynamaxes. */
  maxHp: number;
  picker: MovePicker;
  pokemon: BattlePokemon;
  recharging: boolean;
  /* Out of reach this turn (Fly, Dig). */
  semiInvulnerable: boolean;
  side: "their" | "your";
  sleepTurns: number;
  /* Turns of Slow Start left. */
  slowStartTurns: number;
  stats: BattleStats;
  status: StatusSlug | null;
  /* Its own turns left of a status that wears off; 0 for one that lasts. */
  statusTurns: number;
  /* How often it has used each status move on this foe, by the move's place. */
  statusUses: Record<number, number>;
  toxicCount: number;
  /* Truant: it loafs around this turn. */
  truantLoafing: boolean;
  /* Turns it has been out, counting from 1 on its first. */
  turnsOut: number;
  /*
   * A player's Pokémon uses its status moves against this foe, and doesn't
   * only attack. A trainer of the game picks its own way.
   */
  usesStatusMoves: boolean;
  zUsed: boolean;
};

const noBoosts = (): Record<BattleStat, number> => ({
  accuracy: 0,
  atk: 0,
  def: 0,
  evasion: 0,
  spa: 0,
  spd: 0,
  spe: 0,
});

export const createFighter = ({
  ability,
  picker,
  pokemon,
  rules,
  side,
}: {
  ability: string | null;
  picker: MovePicker;
  pokemon: BattlePokemon;
  rules: RuleBook;
  side: Fighter["side"];
}): Fighter => {
  const stats = rules.getStats(pokemon);

  return {
    ability,
    actions: 0,
    agileStreak: 0,
    boosts: noBoosts(),
    boostTurns: {},
    charging: null,
    confusionTurns: 0,
    drowsy: 0,
    dynamaxTurns: 0,
    flinched: false,
    hp: stats.hp,
    item: rules.game.hasHeldItems ? pokemon.item : null,
    maxHp: stats.hp,
    picker,
    pokemon,
    recharging: false,
    semiInvulnerable: false,
    side,
    sleepTurns: 0,
    slowStartTurns: ability === "Slow Start" ? 5 : 0,
    stats,
    status: null,
    statusTurns: 0,
    statusUses: {},
    toxicCount: 0,
    truantLoafing: false,
    turnsOut: 0,
    usesStatusMoves: false,
    zUsed: false,
  };
};

/* The ability a fight's Pokémon has: one of the possible ones, taken in turn across the fights. */
export const pickAbility = (
  pokemon: BattlePokemon,
  game: BattleGame,
  index: number,
) =>
  game.hasAbilities && pokemon.abilities.length
    ? pokemon.abilities[index % pokemon.abilities.length]
    : null;

export const hasType = (fighter: Fighter, typeSlug: string) =>
  fighter.pokemon.teraType && fighter.pokemon.teraType !== "stellar"
    ? fighter.pokemon.teraType === typeSlug
    : fighter.pokemon.types.includes(typeSlug as never);

/* Whether a status can take hold: it has none yet and its type doesn't block it. */
export const canTakeStatus = (
  target: Fighter,
  status: StatusSlug,
  generation: number,
) => {
  if (
    target.status ||
    target.hp <= 0 ||
    (target.ability && statusImmuneAbilities[target.ability]?.includes(status))
  ) {
    return false;
  }

  switch (status) {
    case "brn":
      return !hasType(target, "fire");
    case "frz":
      return !hasType(target, "ice");
    case "par":
      return !(generation >= 6 && hasType(target, "electric"));
    case "psn":
    case "tox":
      return (
        !hasType(target, "poison") &&
        !(generation >= 2 && hasType(target, "steel"))
      );
    case "slp":
      return true;
  }
};

/* Sets a status that can take hold; a berry that cures it is eaten at once. */
export const inflictStatus = (
  target: Fighter,
  status: StatusSlug,
  {
    curingBerries,
    generation,
    random,
    sleepTurns,
  }: {
    curingBerries: Record<string, readonly string[]>;
    generation: number;
    random: Random;
    sleepTurns: (generation: number, random: Random) => number;
  },
) => {
  if (!canTakeStatus(target, status, generation)) {
    return false;
  }

  target.status = status;
  target.statusTurns = 0;
  target.toxicCount = 0;

  if (status === "slp") {
    target.sleepTurns = sleepTurns(generation, random);
  }

  if (target.item && curingBerries[target.item]?.includes(status)) {
    target.item = null;
    target.status = null;
  }

  return true;
};

/* Its Speed this turn: its stage, paralysis, items and weather abilities. */
export const getEffectiveSpeed = (
  fighter: Fighter,
  {
    paralysisMultiplier,
    stageMultiplier,
    weather,
  }: {
    paralysisMultiplier: number;
    stageMultiplier: (stat: BattleStat, stage: number) => number;
    weather: Weather | null;
  },
) => {
  let speed = fighter.stats.spe * stageMultiplier("spe", fighter.boosts.spe);
  const ability = fighter.ability;

  if (fighter.item === "Choice Scarf") speed *= 1.5;
  if (fighter.item === "Iron Ball") speed *= 0.5;
  if (fighter.slowStartTurns > 0) speed *= 0.5;
  if (
    (ability === "Swift Swim" && weather === "Rain") ||
    (ability === "Chlorophyll" && weather === "Sun") ||
    (ability === "Sand Rush" && weather === "Sand") ||
    (ability === "Slush Rush" && (weather === "Hail" || weather === "Snow"))
  ) {
    speed *= 2;
  }

  if (ability === "Quick Feet" && fighter.status) {
    speed *= 1.5;
  } else if (fighter.status === "par") {
    speed *= paralysisMultiplier;
  }

  return speed;
};
