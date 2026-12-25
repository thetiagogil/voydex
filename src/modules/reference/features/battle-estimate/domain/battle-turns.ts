import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { isTypeEffectiveMove } from "@/modules/reference/features/moves/domain/move-hit-types";
import { getDefensiveTypeMultiplier } from "@/modules/reference/features/pokemon/domain/type-effectiveness";

import type { BattleMove, MoveStyleSlug } from "../types";
import {
  clampStage,
  curingBerries,
  DYNAMAX_TURNS,
  getAbilityWeatherTurns,
  getBerryHealing,
  getBurnDamageShare,
  getConfusion,
  getParalysis,
  getPoisonDamageShare,
  getSleepTurns,
  getStageMultiplier,
  getThawChance,
  LEFTOVERS_SHARE,
  MAX_TURNS,
  WEATHER_CHIP_SHARE,
  weatherAbilities,
  weatherImmuneTypes,
} from "./battle-rules";
import {
  getEffectiveSpeed,
  hasType,
  inflictStatus,
  type Fighter,
  type RuleBook,
  type Weather,
} from "./battle-fighter";
import { pickOne, roll, type Random } from "./battle-random";
import {
  isAimedAtFoe,
  isPastFirstTurn,
  isStatusMoveBlocked,
  pickMove,
} from "./move-choice";
import type { BattleStat, StatBoosts, StatusSlug } from "./move-effects";
import { getMoveUse, getUseWaits, type MoveUse } from "./move-styles";

/*
 * The main-series turn loop: both sides pick a move, the faster (or the
 * higher priority) goes first, then end-of-turn effects. It plays one fight
 * until one side faints, keeping the fighters' state, so a team battle can
 * send the next Pokémon in against the one left standing.
 */

export type BattleField = {
  weather: Weather | null;
  weatherTurns: number;
};

/* Why a Pokémon loses its move. */
export type SkipReason =
  | "asleep"
  | "confused"
  | "flinch"
  | "frozen"
  | "loafing"
  | "paralysed"
  | "recharging";

/*
 * One thing that happened, for a turn-by-turn view of the fight. `side` is
 * who it happens to, and `hp` what that one has left after it, as a share of
 * its full HP. Only a fight that keeps a log makes these.
 */
export type BattleEvent =
  | {
      kind: "move";
      /* It names a type, as the Pokémon's moves aren't known. */
      byType: boolean;
      /* It gets ready this turn and strikes the next (Fly, Solar Beam). */
      charging: boolean;
      crit: boolean;
      damage: number;
      /* It fails: the time to use it has passed (Fake Out after the first turn). */
      failed: boolean;
      /* A status move that changes nothing about the one it's used on. */
      hasNoEffect: boolean;
      /* A status move, which deals no damage. */
      isStatus: boolean;
      /* None of its user's moves does anything to this target. */
      isStuck: boolean;
      missed: boolean;
      move: string;
      /* Its type effectiveness on the target; null where that doesn't apply. */
      multiplier: number | null;
      side: Fighter["side"];
      /* Its style, in a game with move styles. */
      style: MoveStyleSlug | null;
      /* What the target has left after the hit. */
      targetHp: number;
      /* The type it hits with. */
      type: PokemonTypeSlug;
    }
  /* A Pokémon comes out: which of its side's, counting from 0. */
  | {
      kind: "enter";
      hp: number;
      index: number;
      side: Fighter["side"];
      status: StatusSlug | null;
    }
  | { kind: "faint"; side: Fighter["side"] }
  | { kind: "skip"; hp: number; reason: SkipReason; side: Fighter["side"] }
  /* HP lost or won back outside a hit, and what did it: "its burn", "Leftovers". */
  | { kind: "hurt"; by: string; hp: number; side: Fighter["side"] }
  | { kind: "heal"; by: string; hp: number; side: Fighter["side"] }
  | {
      kind: "status";
      side: Fighter["side"];
      status: StatusSlug | "confusion" | "drowsy";
    }
  /* A status move changed its stats, by this many stages each. */
  | { kind: "boost"; changes: StatBoosts; side: Fighter["side"] }
  /* It wakes up or thaws, and moves. */
  | { kind: "recover"; from: "frozen" | "asleep"; side: Fighter["side"] }
  /* It eats its berry, for its HP or to cure a status. */
  | { kind: "berry"; hp: number; item: string; side: Fighter["side"] }
  /* A hit that would knock it out leaves it 1 HP. */
  | { kind: "endure"; by: string; side: Fighter["side"] }
  | { kind: "weather"; weather: Weather }
  | {
      kind: "turn";
      number: number;
      theirHp: number;
      theirStatus: StatusSlug | null;
      yourHp: number;
      yourStatus: StatusSlug | null;
    };

/* The move a side picks: which of its moves, as a Z-Move or not, and in which style. */
export type MoveChoice = {
  index: number;
  /* No move of its would do anything, so it uses one for nothing. */
  isStuck: boolean;
  style: MoveStyleSlug | null;
  useZ: boolean;
};

type Context = {
  field: BattleField;
  log: BattleEvent[] | null;
  random: Random;
  rules: RuleBook;
};

/* What it has left, as a share of its full HP. */
export const getHpShare = (fighter: Fighter) =>
  Math.max(0, fighter.hp) / fighter.maxHp;

const logTurn = (
  number: number,
  your: Fighter,
  their: Fighter,
  context: Context,
) => {
  context.log?.push({
    kind: "turn",
    number,
    theirHp: getHpShare(their),
    theirStatus: their.status,
    yourHp: getHpShare(your),
    yourStatus: your.status,
  });
};

const statusOptions = (context: Context) => ({
  curingBerries,
  generation: context.rules.game.generation,
  random: context.random,
  sleepTurns: getSleepTurns,
});

/*
 * Stat changes, held for `turns` of the target's own turns in a game where
 * they wear off, and no further than the game's stages go. Returns what
 * changed.
 */
const applyBoosts = (
  target: Fighter,
  boosts: StatBoosts,
  { maxStage, turns }: { maxStage?: number; turns?: number } = {},
): StatBoosts => {
  const changes: StatBoosts = {};

  for (const [stat, change] of Object.entries(boosts)) {
    const key = stat as BattleStat;
    const blocked =
      change < 0 &&
      (target.ability === "Clear Body" ||
        target.ability === "White Smoke" ||
        target.ability === "Full Metal Body" ||
        (key === "atk" && target.ability === "Hyper Cutter") ||
        (key === "def" && target.ability === "Big Pecks") ||
        (key === "accuracy" && target.ability === "Keen Eye"));

    if (!blocked) {
      const before = target.boosts[key];

      target.boosts[key] = clampStage(before + change, maxStage);

      if (target.boosts[key] !== before) {
        changes[key] = target.boosts[key] - before;
      }

      if (turns && target.boosts[key] !== 0) {
        target.boostTurns[key] = turns;
      } else {
        delete target.boostTurns[key];
      }
    }
  }

  return changes;
};

/*
 * The user's own stat changes: by turns, its turn ends right after, so that
 * turn doesn't count toward how long they last. In real time they last
 * their seconds from now.
 */
const applySelfBoosts = (
  attacker: Fighter,
  boosts: StatBoosts,
  {
    maxStage,
    realTime,
    turns,
  }: { maxStage?: number; realTime?: boolean; turns?: number },
) =>
  applyBoosts(attacker, boosts, {
    maxStage,
    turns: turns && !realTime ? turns + 1 : turns,
  });

/*
 * A status takes hold where it can, or the berry that cures it is eaten at
 * once. Returns whether it stays.
 */
const giveStatus = (target: Fighter, status: StatusSlug, context: Context) => {
  const { item, side } = target;

  if (!inflictStatus(target, status, statusOptions(context))) {
    return false;
  }

  context.log?.push({ kind: "status", side, status });

  if (item && !target.item) {
    context.log?.push({ hp: getHpShare(target), item, kind: "berry", side });
  }

  return target.status === status;
};

/*
 * A status from a move, held for `turns` of the target's own turns in a
 * game where it wears off. Sleep keeps its own count.
 */
const inflictMoveStatus = (
  target: Fighter,
  status: StatusSlug,
  turns: number | undefined,
  context: Context,
) => {
  if (giveStatus(target, status, context) && status !== "slp") {
    target.statusTurns = turns ?? 0;
  }
};

/* HP won back, and what gives it. */
const heal = (
  fighter: Fighter,
  amount: number,
  by: string,
  context: Context,
) => {
  if (fighter.hp <= 0) {
    return;
  }

  const before = fighter.hp;

  fighter.hp = Math.min(fighter.maxHp, fighter.hp + Math.max(0, amount));

  if (fighter.hp > before) {
    context.log?.push({
      by,
      hp: getHpShare(fighter),
      kind: "heal",
      side: fighter.side,
    });
  }
};

/* Damage that isn't a hit (status, weather, recoil), and what deals it. Never below zero. */
const hurt = (
  fighter: Fighter,
  amount: number,
  by: string,
  context: Context,
) => {
  const before = fighter.hp;

  fighter.hp = Math.max(0, fighter.hp - Math.max(0, amount));

  if (fighter.hp < before) {
    context.log?.push({
      by,
      hp: getHpShare(fighter),
      kind: "hurt",
      side: fighter.side,
    });
  }
};

/* A berry that heals at half HP or less is eaten as soon as HP drops there. */
const checkBerry = (fighter: Fighter, context: Context) => {
  if (!fighter.item || fighter.hp <= 0 || fighter.hp * 2 > fighter.maxHp) {
    return;
  }

  const { item, side } = fighter;
  const healing = getBerryHealing(
    item,
    context.rules.game.generation,
    fighter.maxHp,
  );

  if (healing > 0) {
    fighter.item = null;
    fighter.hp = Math.min(fighter.maxHp, fighter.hp + healing);
    context.log?.push({ hp: getHpShare(fighter), item, kind: "berry", side });
  }
};

/* What happens as a Pokémon comes out: Intimidate, weather, Dynamax. */
export const enterBattle = (
  fighter: Fighter,
  foe: Fighter | null,
  context: Context,
) => {
  const { generation } = context.rules.game;

  fighter.turnsOut = 0;

  if (fighter.ability === "Intimidate" && foe && foe.hp > 0) {
    applyBoosts(foe, { atk: -1 });
  }

  const weather = fighter.ability ? weatherAbilities[fighter.ability] : null;

  if (weather) {
    context.field.weather =
      weather === "Hail" && generation >= 9 ? "Snow" : weather;
    context.field.weatherTurns = getAbilityWeatherTurns(generation);
    context.log?.push({ kind: "weather", weather: context.field.weather });
  }

  if (fighter.pokemon.dynamaxes && fighter.dynamaxTurns === 0) {
    fighter.dynamaxTurns = DYNAMAX_TURNS;
    fighter.hp *= 2;
    fighter.maxHp *= 2;
  }
};

const endDynamax = (fighter: Fighter) => {
  fighter.hp = Math.ceil(fighter.hp / 2);
  fighter.maxHp = Math.round(fighter.maxHp / 2);
};

/* Before it moves: sleep, freeze, Truant, flinching, confusion, paralysis. */
const canAct = (fighter: Fighter, context: Context) => {
  const { generation } = context.rules.game;
  const skip = (reason: SkipReason) => {
    context.log?.push({
      hp: getHpShare(fighter),
      kind: "skip",
      reason,
      side: fighter.side,
    });

    return false;
  };

  if (fighter.recharging) {
    fighter.recharging = false;

    return skip("recharging");
  }

  /*
   * `sleepTurns` counts the turns it can't move. It stays asleep until its
   * next turn after the last, when it wakes and moves, as in the games.
   */
  if (fighter.status === "slp") {
    if (fighter.sleepTurns > 0) {
      fighter.sleepTurns -= 1;

      return skip("asleep");
    }

    fighter.status = null;
    context.log?.push({ from: "asleep", kind: "recover", side: fighter.side });
  }

  if (fighter.status === "frz") {
    if (roll(context.random, getThawChance(generation))) {
      fighter.status = null;
      context.log?.push({
        from: "frozen",
        kind: "recover",
        side: fighter.side,
      });
    } else {
      return skip("frozen");
    }
  }

  if (fighter.ability === "Truant") {
    const loafing = fighter.truantLoafing;

    fighter.truantLoafing = !loafing;

    if (loafing) {
      return skip("loafing");
    }
  }

  if (fighter.flinched) {
    fighter.flinched = false;

    return skip("flinch");
  }

  if (fighter.confusionTurns > 0) {
    fighter.confusionTurns -= 1;

    const confusion = getConfusion(generation, context.random);

    if (
      fighter.confusionTurns > 0 &&
      roll(context.random, confusion.selfHitChance)
    ) {
      const rolls = context.rules.getRolls({
        attacker: fighter,
        crit: false,
        defender: fighter,
        move: {
          accuracy: null,
          category: "physical",
          name: "Confusion",
          power: 40,
          priority: 0,
          slug: null,
          typeSlug: "normal",
          zMoveName: null,
        },
        useMax: false,
        useZ: false,
        weather: null,
      });

      /* What it does to itself shows with the move it loses. */
      fighter.hp = Math.max(0, fighter.hp - pickOne(context.random, rolls));

      return skip("confused");
    }
  }

  if (
    fighter.status === "par" &&
    roll(context.random, getParalysis(generation).fullParalysisChance)
  ) {
    return skip("paralysed");
  }

  return true;
};

/* The odds a move lands, from its accuracy and the accuracy and evasion stages. */
const getHitChance = (
  attacker: Fighter,
  defender: Fighter,
  accuracy: number | null,
  generation: number,
) => {
  if (
    accuracy === null ||
    attacker.ability === "No Guard" ||
    defender.ability === "No Guard"
  ) {
    return 1;
  }

  const stage = clampStage(attacker.boosts.accuracy - defender.boosts.evasion);
  const chance = (accuracy / 100) * getStageMultiplier("accuracy", stage);

  /* Generation 1's 1-in-256 miss. */
  return Math.min(generation === 1 ? 255 / 256 : 1, chance);
};

/* Confusion takes hold, unless it already has or its ability keeps it out. */
const confuse = (target: Fighter, context: Context) => {
  if (target.confusionTurns !== 0 || target.ability === "Own Tempo") {
    return;
  }

  target.confusionTurns =
    getConfusion(context.rules.game.generation, context.random).turns + 1;
  context.log?.push({
    kind: "status",
    side: target.side,
    status: "confusion",
  });
};

/*
 * Moves whose type lands by a rule of their own, or that hit with another
 * type than their own (Weather Ball in rain), so the chart for their type
 * isn't what was used.
 */
const offChartMoves = new Set([
  "flying-press",
  "freeze-dry",
  "hidden-power",
  "natural-gift",
  "techno-blast",
  "terrain-pulse",
  "thousand-arrows",
  "weather-ball",
]);
/* Abilities that change the type its user's moves hit with. */
const typeChangingAbilities = new Set([
  "Aerilate",
  "Galvanize",
  "Liquid Voice",
  "Normalize",
  "Pixilate",
  "Refrigerate",
]);

/*
 * How well a hit's type lands on its target, by the game's own type chart
 * where its rules have one, else Voydex's. Null where the chart for the
 * move's type doesn't explain the hit: a move of set damage, one that lands
 * by a rule of its own (Freeze-Dry), one whose type an ability or the
 * weather changes (Pixilate, Weather Ball), a target whose ability sets how
 * hits land (Tera Shell), or a hit that lands though its type wouldn't, or
 * the other way round (Levitate).
 */
const getHitMultiplier = (
  move: BattleMove,
  attacker: Fighter,
  defender: Fighter,
  dealt: number,
  { game, getTypeMultiplier }: RuleBook,
) => {
  if (
    (move.slug &&
      (offChartMoves.has(move.slug) ||
        !isTypeEffectiveMove({
          damageClass: move.category,
          slug: move.slug,
        }))) ||
    (attacker.ability && typeChangingAbilities.has(attacker.ability)) ||
    defender.ability === "Tera Shell"
  ) {
    return null;
  }

  const { teraType, types } = defender.pokemon;
  const multiplier = getTypeMultiplier
    ? getTypeMultiplier(move.typeSlug, defender)
    : getDefensiveTypeMultiplier(
        move.typeSlug,
        teraType && teraType !== "stellar" ? [teraType] : types,
        game.generation,
      );

  return multiplier > 0 === dealt > 0 ? multiplier : null;
};

const contactAbilityChance = (generation: number) =>
  generation <= 4 ? 1 / 3 : 0.3;

/*
 * One Pokémon uses its move on the other, in its style where the game has
 * them. Returns how it was used, or null while it charges up.
 */
const playMove = (
  attacker: Fighter,
  defender: Fighter,
  choice: MoveChoice,
  movedFirst: boolean,
  context: Context,
): MoveUse | null => {
  const use = getMoveUse(
    context.rules,
    attacker.pokemon.moves[choice.index],
    choice.style,
  );
  const { effect, move } = use;
  const event: Extract<BattleEvent, { kind: "move" }> = {
    byType: move.slug === null,
    charging: false,
    crit: false,
    damage: 0,
    failed: false,
    hasNoEffect: false,
    isStatus: move.category === "status",
    isStuck: choice.isStuck,
    kind: "move",
    missed: false,
    move: choice.useZ && move.zMoveName ? move.zMoveName : move.name,
    multiplier: null,
    side: attacker.side,
    style: use.style,
    targetHp: getHpShare(defender),
    type: move.typeSlug,
  };

  context.log?.push(event);

  if (choice.useZ) {
    attacker.zUsed = true;
  }

  if (move.category === "status") {
    attacker.statusUses[choice.index] =
      (attacker.statusUses[choice.index] ?? 0) + 1;
  }

  /* A move that charges or flies up first: this turn it gets ready. */
  if (
    (effect.charge || effect.semiInvulnerable) &&
    attacker.charging === null &&
    !(
      effect.charge &&
      context.field.weather === "Sun" &&
      move.slug === "solar-beam"
    ) &&
    attacker.dynamaxTurns === 0 &&
    !choice.useZ
  ) {
    event.charging = true;
    attacker.charging = choice.index;
    attacker.semiInvulnerable = Boolean(effect.semiInvulnerable);

    return null;
  }

  attacker.charging = null;
  attacker.semiInvulnerable = false;
  strike(attacker, defender, use, choice, movedFirst, event, context);

  /* A move that costs its user HP takes it once it's used, hit or miss. */
  if (effect.hpCost) {
    hurt(
      attacker,
      Math.floor(attacker.maxHp * effect.hpCost),
      `using ${event.move}`,
      context,
    );
  }

  return use;
};

/* The move lands or misses, and does what it does. */
const strike = (
  attacker: Fighter,
  defender: Fighter,
  { effect, move }: MoveUse,
  choice: MoveChoice,
  movedFirst: boolean,
  event: Extract<BattleEvent, { kind: "move" }>,
  context: Context,
) => {
  const { generation } = context.rules.game;
  const { random, rules } = context;

  const boostRules = {
    maxStage: rules.maxStage,
    realTime: Boolean(rules.realTime),
    turns: effect.turns,
  };

  if (move.category === "status") {
    if (isAimedAtFoe(effect)) {
      if (isStatusMoveBlocked(attacker, defender, move, rules)) {
        event.hasNoEffect = true;

        return;
      }

      if (
        (defender.semiInvulnerable && attacker.ability !== "No Guard") ||
        !roll(
          random,
          getHitChance(attacker, defender, move.accuracy, generation),
        )
      ) {
        event.missed = true;

        return;
      }
    }

    const eventsBefore = context.log?.length;

    if (effect.status) {
      inflictMoveStatus(defender, effect.status, effect.turns, context);
    }

    if (effect.yawn && !defender.status && !defender.drowsy) {
      defender.drowsy = 2;
      context.log?.push({
        kind: "status",
        side: defender.side,
        status: "drowsy",
      });
    }

    if (effect.confuse) {
      confuse(defender, context);
    }

    if (effect.boosts) {
      const target = effect.boostsSelf ? attacker : defender;
      const changes = effect.boostsSelf
        ? applySelfBoosts(attacker, effect.boosts, boostRules)
        : applyBoosts(defender, effect.boosts, boostRules);

      if (Object.keys(changes).length) {
        context.log?.push({ changes, kind: "boost", side: target.side });
      }
    }

    if (effect.heal) {
      heal(
        attacker,
        Math.floor(attacker.maxHp * effect.heal),
        event.move,
        context,
      );
    }

    if (effect.rest && attacker.hp < attacker.maxHp) {
      heal(attacker, attacker.maxHp, event.move, context);
      attacker.status = "slp";
      attacker.statusTurns = 0;
      attacker.sleepTurns = 2;
      context.log?.push({
        kind: "status",
        side: attacker.side,
        status: "slp",
      });
    }

    event.hasNoEffect =
      isAimedAtFoe(effect) && context.log?.length === eventsBefore;

    if (effect.selfDestruct) {
      attacker.hp = 0;
    }

    return;
  }

  if (
    attacker.dynamaxTurns === 0 &&
    !choice.useZ &&
    isPastFirstTurn(move, attacker.actions - 1)
  ) {
    event.failed = true;

    return;
  }

  if (defender.semiInvulnerable && attacker.ability !== "No Guard") {
    event.missed = true;

    return;
  }

  if (effect.ohko && !choice.useZ && attacker.dynamaxTurns === 0) {
    const chance =
      defender.pokemon.level > attacker.pokemon.level ||
      defender.dynamaxTurns > 0 ||
      defender.ability === "Sturdy"
        ? 0
        : ((move.accuracy ?? 30) +
            (generation >= 3
              ? attacker.pokemon.level - defender.pokemon.level
              : 0)) /
          100;

    if (roll(random, chance)) {
      event.damage = defender.hp;
      event.targetHp = 0;
      defender.hp = 0;
    } else {
      event.missed = true;
    }

    return;
  }

  const useMax = attacker.dynamaxTurns > 0;

  if (
    !useMax &&
    !choice.useZ &&
    !roll(random, getHitChance(attacker, defender, move.accuracy, generation))
  ) {
    event.missed = true;

    /* Missing with Explosion still faints the user. */
    if (effect.selfDestruct) {
      attacker.hp = 0;
    }

    return;
  }

  const [minHits, maxHits] =
    useMax || choice.useZ ? [1, 1] : (effect.multihit ?? [1, 1]);
  const hits =
    attacker.ability === "Skill Link"
      ? maxHits
      : minHits === 2 && maxHits === 5
        ? pickOne(
            random,
            generation >= 5
              ? [2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 5, 5, 5]
              : [2, 2, 2, 3, 3, 3, 4, 5],
          )
        : minHits + Math.floor(random() * (maxHits - minHits + 1));
  let dealt = 0;
  let enduredBy: string | null = null;
  const wasFull = defender.hp === defender.maxHp;

  for (let hit = 0; hit < hits && defender.hp > 0; hit += 1) {
    const crit =
      defender.ability !== "Battle Armor" &&
      defender.ability !== "Shell Armor" &&
      (effect.alwaysCrit ||
        roll(random, rules.getCritChance(attacker, effect)));
    const rolls = rules.getRolls({
      attacker,
      crit,
      defender,
      move,
      useMax,
      useZ: choice.useZ,
      weather: context.field.weather,
    });
    let damage = pickOne(random, rolls);

    if (damage >= defender.hp && hits === 1) {
      const holdsOn =
        (wasFull &&
          ((defender.ability === "Sturdy" && generation >= 5) ||
            (defender.item === "Focus Sash" && generation >= 4))) ||
        (defender.item === "Focus Band" &&
          roll(random, generation >= 2 ? 0.1 : 0));

      if (holdsOn && defender.hp > 1) {
        damage = defender.hp - 1;
        enduredBy =
          wasFull && defender.ability === "Sturdy" && generation >= 5
            ? "Sturdy"
            : defender.item;

        if (defender.item === "Focus Sash") {
          defender.item = null;
        }
      }
    }

    damage = Math.min(defender.hp, damage);
    defender.hp -= damage;
    dealt += damage;
    /* A hit that does nothing isn't a critical hit. */
    event.crit ||= crit && damage > 0;
  }

  event.damage = dealt;
  event.targetHp = getHpShare(defender);

  if (context.log) {
    event.multiplier = getHitMultiplier(move, attacker, defender, dealt, rules);
  }

  if (enduredBy) {
    context.log?.push({ by: enduredBy, kind: "endure", side: defender.side });
  }

  if (dealt > 0) {
    if (effect.drain) {
      const amount = Math.max(1, Math.floor(dealt * effect.drain));

      if (defender.ability === "Liquid Ooze") {
        hurt(attacker, amount, "Liquid Ooze", context);
      } else {
        heal(attacker, amount, event.move, context);
      }
    }

    if (
      effect.recoil &&
      attacker.ability !== "Rock Head" &&
      attacker.ability !== "Magic Guard"
    ) {
      hurt(
        attacker,
        Math.max(1, Math.floor(dealt * effect.recoil)),
        "recoil",
        context,
      );
    }

    if (attacker.item === "Life Orb" && attacker.ability !== "Magic Guard") {
      hurt(attacker, Math.floor(attacker.maxHp / 10), "its Life Orb", context);
    }

    if (attacker.item === "Shell Bell") {
      heal(attacker, Math.floor(dealt / 8), "its Shell Bell", context);
    }

    if (rules.isContact(move) && attacker.hp > 0) {
      if (
        defender.ability === "Rough Skin" ||
        defender.ability === "Iron Barbs"
      ) {
        hurt(
          attacker,
          Math.floor(attacker.maxHp / (generation <= 4 ? 16 : 8)),
          defender.ability,
          context,
        );
      }

      if (defender.item === "Rocky Helmet") {
        hurt(
          attacker,
          Math.floor(attacker.maxHp / 6),
          "the Rocky Helmet",
          context,
        );
      }

      const contactStatus =
        defender.ability === "Static"
          ? "par"
          : defender.ability === "Flame Body"
            ? "brn"
            : defender.ability === "Poison Point"
              ? "psn"
              : null;

      if (contactStatus && roll(random, contactAbilityChance(generation))) {
        giveStatus(attacker, contactStatus, context);
      }
    }

    if (defender.hp > 0 && defender.ability !== "Shield Dust") {
      for (const secondary of effect.secondaries ?? []) {
        const chance =
          (secondary.chance / 100) *
          (attacker.ability === "Serene Grace" ? 2 : 1);

        if (!roll(random, chance)) {
          continue;
        }

        if (secondary.self && secondary.boosts) {
          applySelfBoosts(attacker, secondary.boosts, boostRules);
          continue;
        }

        if (secondary.status) {
          inflictMoveStatus(defender, secondary.status, effect.turns, context);
        }

        if (
          secondary.volatile === "flinch" &&
          movedFirst &&
          defender.ability !== "Inner Focus"
        ) {
          defender.flinched = true;
        }

        if (secondary.volatile === "confusion") {
          confuse(defender, context);
        }

        if (secondary.boosts) {
          applyBoosts(defender, secondary.boosts, boostRules);
        }
      }
    }

    /* A burn from a Fire move thaws its target in Generation 2 on. */
    if (
      defender.status === "frz" &&
      move.typeSlug === "fire" &&
      generation >= 2
    ) {
      defender.status = null;

      /* Told only where it is still standing to thaw. */
      if (defender.hp > 0) {
        context.log?.push({
          from: "frozen",
          kind: "recover",
          side: defender.side,
        });
      }
    }

    if (effect.selfBoosts) {
      applySelfBoosts(attacker, effect.selfBoosts, boostRules);
    }

    checkBerry(defender, context);
    checkBerry(attacker, context);
  }

  /* Hyper Beam rests after, but not in Generation 1 when it knocks out. */
  if (effect.recharge && !useMax && !(generation === 1 && defender.hp <= 0)) {
    attacker.recharging = true;
  }

  if (effect.selfDestruct) {
    attacker.hp = 0;
  }
};

/* A status condition and stat changes that last a few turns count one of them down. */
const wearOff = (fighter: Fighter) => {
  if (fighter.statusTurns > 0) {
    fighter.statusTurns -= 1;

    if (fighter.statusTurns === 0) {
      fighter.status = null;
    }
  }

  for (const [stat, turns] of Object.entries(fighter.boostTurns)) {
    const key = stat as BattleStat;

    if (turns <= 1) {
      fighter.boosts[key] = 0;
      delete fighter.boostTurns[key];
    } else {
      fighter.boostTurns[key] = turns - 1;
    }
  }
};

/* In real time, stat changes that wear off count their seconds down. */
const wearOffSeconds = (fighter: Fighter, seconds: number) => {
  for (const [stat, left] of Object.entries(fighter.boostTurns)) {
    const key = stat as BattleStat;

    if (left <= seconds) {
      fighter.boosts[key] = 0;
      delete fighter.boostTurns[key];
    } else {
      fighter.boostTurns[key] = left - seconds;
    }
  }
};

/* End of turn: weather, status damage, Leftovers, Yawn, Speed Boost, timers. */
const endTurn = (fighters: Fighter[], context: Context) => {
  const { field } = context;

  for (const fighter of fighters) {
    if (fighter.hp <= 0) {
      continue;
    }

    const immuneTypes = field.weather
      ? weatherImmuneTypes[field.weather]
      : null;

    if (
      immuneTypes &&
      !immuneTypes.some((type) => hasType(fighter, type)) &&
      fighter.ability !== "Magic Guard" &&
      fighter.ability !== "Overcoat" &&
      !(field.weather === "Sand" && fighter.ability === "Sand Veil") &&
      !(field.weather === "Hail" && fighter.ability === "Ice Body")
    ) {
      hurt(
        fighter,
        Math.max(1, Math.floor(fighter.maxHp * WEATHER_CHIP_SHARE)),
        field.weather === "Sand" ? "the sandstorm" : "the hail",
        context,
      );
    }

    if (fighter.ability !== "Magic Guard") {
      if (fighter.status === "brn") {
        hurt(
          fighter,
          Math.max(
            1,
            Math.floor(fighter.maxHp * getBurnDamageShare(context.rules.game)),
          ),
          "its burn",
          context,
        );
      } else if (fighter.status === "psn") {
        if (fighter.ability === "Poison Heal") {
          heal(fighter, Math.floor(fighter.maxHp / 8), "Poison Heal", context);
        } else {
          hurt(
            fighter,
            Math.max(
              1,
              Math.floor(
                fighter.maxHp * getPoisonDamageShare(context.rules.game),
              ),
            ),
            "poison",
            context,
          );
        }
      } else if (fighter.status === "tox") {
        fighter.toxicCount += 1;

        if (fighter.ability === "Poison Heal") {
          heal(fighter, Math.floor(fighter.maxHp / 8), "Poison Heal", context);
        } else {
          hurt(
            fighter,
            Math.max(1, Math.floor((fighter.maxHp * fighter.toxicCount) / 16)),
            "poison",
            context,
          );
        }
      }
    }

    if (fighter.item === "Leftovers") {
      heal(
        fighter,
        Math.max(1, Math.floor(fighter.maxHp * LEFTOVERS_SHARE)),
        "its Leftovers",
        context,
      );
    } else if (fighter.item === "Black Sludge") {
      if (hasType(fighter, "poison")) {
        heal(
          fighter,
          Math.max(1, Math.floor(fighter.maxHp / 16)),
          "its Black Sludge",
          context,
        );
      } else {
        hurt(
          fighter,
          Math.max(1, Math.floor(fighter.maxHp / 8)),
          "its Black Sludge",
          context,
        );
      }
    }

    checkBerry(fighter, context);

    if (fighter.drowsy > 0) {
      fighter.drowsy -= 1;

      if (fighter.drowsy === 0) {
        giveStatus(fighter, "slp", context);
      }
    }

    if (fighter.ability === "Speed Boost" && fighter.turnsOut > 0) {
      fighter.boosts.spe = clampStage(fighter.boosts.spe + 1);
    }

    if (fighter.slowStartTurns > 0) {
      fighter.slowStartTurns -= 1;
    }

    if (fighter.dynamaxTurns > 0) {
      fighter.dynamaxTurns -= 1;

      if (fighter.dynamaxTurns === 0) {
        endDynamax(fighter);
      }
    }

    wearOff(fighter);

    fighter.flinched = false;
    fighter.turnsOut += 1;
  }

  if (field.weatherTurns !== Infinity && field.weather) {
    field.weatherTurns -= 1;

    if (field.weatherTurns <= 0) {
      field.weather = null;
    }
  }
};

/* Who moves first: priority, then Speed, then Quick Claw's luck, then a coin. */
const getOrder = (
  your: Fighter,
  their: Fighter,
  yourPriority: number,
  theirPriority: number,
  context: Context,
): [Fighter, Fighter] => {
  if (yourPriority !== theirPriority) {
    return yourPriority > theirPriority ? [your, their] : [their, your];
  }

  const { generation } = context.rules.game;
  const quickClaw = (fighter: Fighter) =>
    fighter.item === "Quick Claw" &&
    roll(context.random, generation === 2 ? 60 / 256 : 0.2);
  const yourClaw = quickClaw(your);
  const theirClaw = quickClaw(their);

  if (yourClaw !== theirClaw) {
    return yourClaw ? [your, their] : [their, your];
  }

  const options = {
    paralysisMultiplier: getParalysis(generation).speedMultiplier,
    stageMultiplier: getStageMultiplier,
    weather: context.field.weather,
  };
  const yourSpeed = getEffectiveSpeed(your, options);
  const theirSpeed = getEffectiveSpeed(their, options);

  if (yourSpeed !== theirSpeed) {
    return yourSpeed > theirSpeed ? [your, their] : [their, your];
  }

  return context.random() < 0.5 ? [your, their] : [their, your];
};

const chooseMove = (
  attacker: Fighter,
  defender: Fighter,
  context: Context,
  isReady?: (index: number) => boolean,
): MoveChoice =>
  attacker.charging !== null
    ? { index: attacker.charging, isStuck: false, style: null, useZ: false }
    : pickMove({
        attacker,
        defender,
        isReady,
        random: context.random,
        rules: context.rules,
        weather: context.field.weather,
      });

/* A move's priority, one more for a status move with Prankster. */
const getPriority = ({ ability, pokemon }: Fighter, { index }: MoveChoice) => {
  const { category, priority } = pokemon.moves[index];

  return priority + (ability === "Prankster" && category === "status" ? 1 : 0);
};

const logFaints = (fighters: Fighter[], context: Context) => {
  for (const fighter of fighters) {
    if (fighter.hp <= 0) {
      context.log?.push({ kind: "faint", side: fighter.side });
    }
  }
};

/*
 * Legends: Arceus's turns: each side waits its own time, by its Speed, and
 * whoever's wait ends first moves, so a much faster Pokémon can move twice
 * before the other moves once. The move's style adds to the waits: a strong
 * move puts the user's next turn back, an agile one brings it sooner or
 * pushes the target's back. Its status hurts at the end of its own turn.
 */
const playTimeline = (
  your: Fighter,
  their: Fighter,
  context: Context,
  turnLimit: number,
  getActionTime: (fighter: Fighter) => number,
) => {
  const next = new Map([
    [your, getActionTime(your)],
    [their, getActionTime(their)],
  ]);

  for (let turn = 1; turn <= turnLimit * 2; turn += 1) {
    logTurn(turn, your, their, context);

    const yourTime = next.get(your) ?? 0;
    const theirTime = next.get(their) ?? 0;
    const attacker =
      yourTime !== theirTime
        ? yourTime < theirTime
          ? your
          : their
        : your.stats.spe !== their.stats.spe
          ? your.stats.spe > their.stats.spe
            ? your
            : their
          : context.random() < 0.5
            ? your
            : their;
    const defender = attacker === your ? their : your;
    const choice = chooseMove(attacker, defender, context);
    const use =
      canAct(attacker, context) && attacker.hp > 0
        ? playMove(attacker, defender, choice, true, context)
        : null;
    const waits = use
      ? getUseWaits(attacker.agileStreak, use)
      : { target: 0, user: 0 };

    if (use) {
      attacker.agileStreak =
        use.style === "agile" ? attacker.agileStreak + 1 : 0;
    }

    if (your.hp > 0 && their.hp > 0) {
      endTurn([attacker], context);
    }

    attacker.flinched = false;
    next.set(
      attacker,
      (next.get(attacker) ?? 0) + getActionTime(attacker) + waits.user,
    );
    next.set(defender, (next.get(defender) ?? 0) + waits.target);
    logFaints([your, their], context);

    if (your.hp <= 0 || their.hp <= 0) {
      return;
    }
  }
};

/* The longest a fight in real time is played, in seconds, before it counts as a draw. */
const REAL_TIME_LIMIT = 300;

/* A move a Pokémon is using in real time: when it takes effect and when it's done. */
type RealTimeAction = {
  choice: MoveChoice;
  endsAt: number;
  landsAt: number;
};

/*
 * Legends: Z-A's real time: each side picks a move that is off its
 * cooldown as soon as it's free, winds it up and the move takes effect, so
 * whoever's move lands first acts next. Once the move has played out, the
 * user is free again and the move waits out its cooldown, while the user's
 * other moves can still be used. A flinch cancels the target's wind-up and
 * sends its move to its cooldown.
 */
const playRealTime = (
  your: Fighter,
  their: Fighter,
  context: Context,
  realTime: NonNullable<RuleBook["realTime"]>,
) => {
  const fighters = [your, their];
  const freeAt = new Map(fighters.map((fighter) => [fighter, 0]));
  const readyAt = new Map(
    fighters.map((fighter) => [fighter, fighter.pokemon.moves.map(() => 0)]),
  );
  const actions = new Map<Fighter, RealTimeAction | null>();
  const getTiming = (fighter: Fighter, index: number) =>
    realTime.useMove(fighter.pokemon.moves[index]).timing;
  /* The move goes on its cooldown, counting from `from`. */
  const coolDown = (fighter: Fighter, index: number, from: number) => {
    const ready = readyAt.get(fighter) ?? [];

    ready[index] =
      from + realTime.getCooldown(fighter, getTiming(fighter, index));
  };
  /* A free Pokémon picks a move as soon as one is off its cooldown. */
  const start = (fighter: Fighter, foe: Fighter) => {
    const ready = readyAt.get(fighter) ?? [];
    const from = Math.max(freeAt.get(fighter) ?? 0, Math.min(...ready));
    const choice = chooseMove(
      fighter,
      foe,
      context,
      (index) => ready[index] <= from,
    );
    const timing = getTiming(fighter, choice.index);
    const landsAt = from + timing.windUp;

    actions.set(fighter, {
      choice,
      endsAt: landsAt + timing.execution,
      landsAt,
    });
  };
  let now = 0;

  for (let turn = 1; now <= REAL_TIME_LIMIT; turn += 1) {
    for (const fighter of fighters) {
      if (!actions.get(fighter)) {
        start(fighter, fighter === your ? their : your);
      }
    }

    const yourAction = actions.get(your);
    const theirAction = actions.get(their);

    if (!yourAction || !theirAction) {
      return;
    }

    const attacker =
      yourAction.landsAt !== theirAction.landsAt
        ? yourAction.landsAt < theirAction.landsAt
          ? your
          : their
        : context.random() < 0.5
          ? your
          : their;
    const defender = attacker === your ? their : your;
    const action = attacker === your ? yourAction : theirAction;

    for (const fighter of fighters) {
      wearOffSeconds(fighter, action.landsAt - now);
    }

    now = action.landsAt;
    logTurn(turn, your, their, context);
    playMove(attacker, defender, action.choice, true, context);
    actions.set(attacker, null);
    freeAt.set(attacker, action.endsAt);
    coolDown(attacker, action.choice.index, action.endsAt);

    /* A flinch cancels a move still winding up: it goes on its cooldown unused. */
    const foeAction = actions.get(defender);

    if (defender.flinched && foeAction && foeAction.landsAt > now) {
      context.log?.push({
        hp: getHpShare(defender),
        kind: "skip",
        reason: "flinch",
        side: defender.side,
      });
      actions.set(defender, null);
      freeAt.set(defender, now);
      coolDown(defender, foeAction.choice.index, now);
    }

    defender.flinched = false;
    logFaints(fighters, context);

    if (your.hp <= 0 || their.hp <= 0) {
      return;
    }
  }
};

/*
 * Plays turns until one of the two faints, or the fight runs too long.
 * Both fighters keep their state afterwards.
 */
export const playUntilFaint = (
  your: Fighter,
  their: Fighter,
  context: Context,
  turnLimit = MAX_TURNS,
) => {
  if (context.rules.getActionTime) {
    playTimeline(your, their, context, turnLimit, context.rules.getActionTime);

    return;
  }

  if (context.rules.realTime) {
    playRealTime(your, their, context, context.rules.realTime);

    return;
  }

  for (let turn = 1; turn <= turnLimit; turn += 1) {
    logTurn(turn, your, their, context);

    const choose = (attacker: Fighter, defender: Fighter) =>
      chooseMove(attacker, defender, context);
    const yourChoice = choose(your, their);
    const theirChoice = choose(their, your);
    const [first, second] = getOrder(
      your,
      their,
      getPriority(your, yourChoice),
      getPriority(their, theirChoice),
      context,
    );

    for (const attacker of [first, second]) {
      const defender = attacker === your ? their : your;

      if (attacker.hp <= 0 || defender.hp <= 0) {
        continue;
      }

      attacker.actions += 1;

      if (canAct(attacker, context) && attacker.hp > 0) {
        playMove(
          attacker,
          defender,
          attacker === your ? yourChoice : theirChoice,
          attacker === first,
          context,
        );
      }
    }

    if (your.hp > 0 && their.hp > 0) {
      endTurn([first, second], context);
    } else {
      first.flinched = false;
      second.flinched = false;
    }

    logFaints([your, their], context);

    if (your.hp <= 0 || their.hp <= 0) {
      return;
    }
  }
};
