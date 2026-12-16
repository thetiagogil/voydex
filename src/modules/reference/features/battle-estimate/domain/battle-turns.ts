import type { MoveStyleSlug } from "../types";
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
import { pickMove } from "./move-choice";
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

/* One thing that happened, for a turn-by-turn view of the fight. */
export type BattleEvent =
  | {
      kind: "move";
      crit: boolean;
      damage: number;
      missed: boolean;
      move: string;
      side: Fighter["side"];
      /* Its style, in a game with move styles. */
      style: MoveStyleSlug | null;
    }
  | { kind: "faint"; side: Fighter["side"] }
  | {
      kind: "skip";
      reason:
        | "flinch"
        | "frozen"
        | "loafing"
        | "paralysed"
        | "recharging"
        | "asleep"
        | "confused";
      side: Fighter["side"];
    }
  | { kind: "turn"; number: number; theirHp: number; yourHp: number };

/* The move a side picks: which of its moves, as a Z-Move or not, and in which style. */
export type MoveChoice = {
  index: number;
  style: MoveStyleSlug | null;
  useZ: boolean;
};

type Context = {
  field: BattleField;
  log: BattleEvent[] | null;
  random: Random;
  rules: RuleBook;
};

const statusOptions = (context: Context) => ({
  curingBerries,
  generation: context.rules.game.generation,
  random: context.random,
  sleepTurns: getSleepTurns,
});

/*
 * Stat changes, held for `turns` of the target's own turns in a game where
 * they wear off, and no further than the game's stages go.
 */
const applyBoosts = (
  target: Fighter,
  boosts: StatBoosts,
  { maxStage, turns }: { maxStage?: number; turns?: number } = {},
) => {
  for (const [stat, change] of Object.entries(boosts)) {
    const key = stat as BattleStat;
    const blocked =
      change < 0 &&
      (target.ability === "Clear Body" ||
        target.ability === "White Smoke" ||
        target.ability === "Full Metal Body" ||
        (key === "atk" && target.ability === "Hyper Cutter") ||
        (key === "accuracy" && target.ability === "Keen Eye"));

    if (!blocked) {
      target.boosts[key] = clampStage(target.boosts[key] + change, maxStage);

      if (turns && target.boosts[key] !== 0) {
        target.boostTurns[key] = turns;
      } else {
        delete target.boostTurns[key];
      }
    }
  }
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
 * A status from a move, held for `turns` of the target's own turns in a
 * game where it wears off. Sleep keeps its own count.
 */
const inflictMoveStatus = (
  target: Fighter,
  status: StatusSlug,
  turns: number | undefined,
  context: Context,
) => {
  if (
    inflictStatus(target, status, statusOptions(context)) &&
    target.status === status &&
    status !== "slp"
  ) {
    target.statusTurns = turns ?? 0;
  }
};

const heal = (fighter: Fighter, amount: number) => {
  if (fighter.hp > 0) {
    fighter.hp = Math.min(fighter.maxHp, fighter.hp + Math.max(0, amount));
  }
};

/* Damage that isn't a hit: status, weather, recoil. Never below zero. */
const hurt = (fighter: Fighter, amount: number) => {
  fighter.hp = Math.max(0, fighter.hp - Math.max(0, amount));
};

/* A berry that heals at half HP or less is eaten as soon as HP drops there. */
const checkBerry = (fighter: Fighter, generation: number) => {
  if (!fighter.item || fighter.hp <= 0 || fighter.hp * 2 > fighter.maxHp) {
    return;
  }

  const healing = getBerryHealing(fighter.item, generation, fighter.maxHp);

  if (healing > 0) {
    fighter.item = null;
    heal(fighter, healing);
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
  const skip = (reason: Extract<BattleEvent, { kind: "skip" }>["reason"]) => {
    context.log?.push({ kind: "skip", reason, side: fighter.side });

    return false;
  };

  if (fighter.recharging) {
    fighter.recharging = false;

    return skip("recharging");
  }

  /* `sleepTurns` counts the turns it can't move; it wakes after the last. */
  if (fighter.status === "slp") {
    if (fighter.sleepTurns > 0) {
      fighter.sleepTurns -= 1;

      if (fighter.sleepTurns === 0) {
        fighter.status = null;
      }

      return skip("asleep");
    }

    fighter.status = null;
  }

  if (fighter.status === "frz") {
    if (roll(context.random, getThawChance(generation))) {
      fighter.status = null;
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

      hurt(fighter, pickOne(context.random, rolls));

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
    crit: false,
    damage: 0,
    kind: "move",
    missed: false,
    move: choice.useZ && move.zMoveName ? move.zMoveName : move.name,
    side: attacker.side,
    style: use.style,
  };

  context.log?.push(event);

  if (choice.useZ) {
    attacker.zUsed = true;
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
    attacker.charging = choice.index;
    attacker.semiInvulnerable = Boolean(effect.semiInvulnerable);

    return null;
  }

  attacker.charging = null;
  attacker.semiInvulnerable = false;
  strike(attacker, defender, use, choice, movedFirst, event, context);

  /* A move that costs its user HP takes it once it's used, hit or miss. */
  if (effect.hpCost) {
    hurt(attacker, Math.floor(attacker.maxHp * effect.hpCost));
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
    if (
      !roll(random, getHitChance(attacker, defender, move.accuracy, generation))
    ) {
      event.missed = true;

      return;
    }

    if (effect.status) {
      inflictMoveStatus(defender, effect.status, effect.turns, context);
    }

    if (effect.yawn && !defender.status && !defender.drowsy) {
      defender.drowsy = 2;
    }

    if (
      effect.confuse &&
      defender.confusionTurns === 0 &&
      defender.ability !== "Own Tempo"
    ) {
      defender.confusionTurns = getConfusion(generation, random).turns + 1;
    }

    if (effect.boosts) {
      if (effect.boostsSelf) {
        applySelfBoosts(attacker, effect.boosts, boostRules);
      } else {
        applyBoosts(defender, effect.boosts, boostRules);
      }
    }

    if (effect.heal) {
      heal(attacker, Math.floor(attacker.maxHp * effect.heal));
    }

    if (effect.rest && attacker.hp < attacker.maxHp) {
      attacker.hp = attacker.maxHp;
      attacker.status = "slp";
      attacker.statusTurns = 0;
      attacker.sleepTurns = 2;
    }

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

        if (defender.item === "Focus Sash") {
          defender.item = null;
        }
      }
    }

    damage = Math.min(defender.hp, damage);
    defender.hp -= damage;
    dealt += damage;
    event.crit ||= crit;
  }

  event.damage = dealt;

  if (dealt > 0) {
    if (effect.drain) {
      const amount = Math.max(1, Math.floor(dealt * effect.drain));

      if (defender.ability === "Liquid Ooze") {
        hurt(attacker, amount);
      } else {
        heal(attacker, amount);
      }
    }

    if (
      effect.recoil &&
      attacker.ability !== "Rock Head" &&
      attacker.ability !== "Magic Guard"
    ) {
      hurt(attacker, Math.max(1, Math.floor(dealt * effect.recoil)));
    }

    if (attacker.item === "Life Orb" && attacker.ability !== "Magic Guard") {
      hurt(attacker, Math.floor(attacker.maxHp / 10));
    }

    if (attacker.item === "Shell Bell") {
      heal(attacker, Math.floor(dealt / 8));
    }

    if (rules.isContact(move) && attacker.hp > 0) {
      if (
        defender.ability === "Rough Skin" ||
        defender.ability === "Iron Barbs"
      ) {
        hurt(attacker, Math.floor(attacker.maxHp / (generation <= 4 ? 16 : 8)));
      }

      if (defender.item === "Rocky Helmet") {
        hurt(attacker, Math.floor(attacker.maxHp / 6));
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
        inflictStatus(attacker, contactStatus, statusOptions(context));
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

        if (
          secondary.volatile === "confusion" &&
          defender.confusionTurns === 0 &&
          defender.ability !== "Own Tempo"
        ) {
          defender.confusionTurns = getConfusion(generation, random).turns + 1;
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
    }

    if (effect.selfBoosts) {
      applySelfBoosts(attacker, effect.selfBoosts, boostRules);
    }

    checkBerry(defender, generation);
    checkBerry(attacker, generation);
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
  const { generation } = context.rules.game;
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
        );
      } else if (fighter.status === "psn") {
        if (fighter.ability === "Poison Heal") {
          heal(fighter, Math.floor(fighter.maxHp / 8));
        } else {
          hurt(
            fighter,
            Math.max(
              1,
              Math.floor(
                fighter.maxHp * getPoisonDamageShare(context.rules.game),
              ),
            ),
          );
        }
      } else if (fighter.status === "tox") {
        fighter.toxicCount += 1;

        if (fighter.ability === "Poison Heal") {
          heal(fighter, Math.floor(fighter.maxHp / 8));
        } else {
          hurt(
            fighter,
            Math.max(1, Math.floor((fighter.maxHp * fighter.toxicCount) / 16)),
          );
        }
      }
    }

    if (fighter.item === "Leftovers") {
      heal(fighter, Math.max(1, Math.floor(fighter.maxHp * LEFTOVERS_SHARE)));
    } else if (fighter.item === "Black Sludge") {
      if (hasType(fighter, "poison")) {
        heal(fighter, Math.max(1, Math.floor(fighter.maxHp / 16)));
      } else {
        hurt(fighter, Math.max(1, Math.floor(fighter.maxHp / 8)));
      }
    }

    checkBerry(fighter, generation);

    if (fighter.drowsy > 0) {
      fighter.drowsy -= 1;

      if (fighter.drowsy === 0) {
        inflictStatus(fighter, "slp", statusOptions(context));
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
    ? { index: attacker.charging, style: null, useZ: false }
    : pickMove({
        attacker,
        defender,
        isReady,
        random: context.random,
        rules: context.rules,
        weather: context.field.weather,
      });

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
    context.log?.push({
      kind: "turn",
      number: turn,
      theirHp: their.hp / their.maxHp,
      yourHp: your.hp / your.maxHp,
    });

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
    context.log?.push({
      kind: "turn",
      number: turn,
      theirHp: their.hp / their.maxHp,
      yourHp: your.hp / your.maxHp,
    });
    playMove(attacker, defender, action.choice, true, context);
    actions.set(attacker, null);
    freeAt.set(attacker, action.endsAt);
    coolDown(attacker, action.choice.index, action.endsAt);

    /* A flinch cancels a move still winding up: it goes on its cooldown unused. */
    const foeAction = actions.get(defender);

    if (defender.flinched && foeAction && foeAction.landsAt > now) {
      context.log?.push({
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
    context.log?.push({
      kind: "turn",
      number: turn,
      theirHp: their.hp / their.maxHp,
      yourHp: your.hp / your.maxHp,
    });

    const choose = (attacker: Fighter, defender: Fighter) =>
      chooseMove(attacker, defender, context);
    const yourChoice = choose(your, their);
    const theirChoice = choose(their, your);
    const [first, second] = getOrder(
      your,
      their,
      your.pokemon.moves[yourChoice.index].priority,
      their.pokemon.moves[theirChoice.index].priority,
      context,
    );

    for (const attacker of [first, second]) {
      const defender = attacker === your ? their : your;

      if (attacker.hp <= 0 || defender.hp <= 0) {
        continue;
      }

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
