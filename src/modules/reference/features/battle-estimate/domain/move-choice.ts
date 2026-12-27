import type { BattleMove, BattlePokemon } from "../types";
import {
  canTakeStatus,
  hasType,
  type Fighter,
  type RuleBook,
  type Weather,
} from "./battle-fighter";
import { pickOne, type Random } from "./battle-random";
import {
  attackOnlyItems,
  powderMoves,
  soundMoves,
  statusMoveProofAbilities,
} from "./battle-rules";
import type { MoveChoice } from "./battle-turns";
import type { BattleStat, MoveEffect } from "./move-effects";
import {
  getMoveUse,
  getStyleChoices,
  getUseWaits,
  type MoveUse,
} from "./move-styles";

/*
 * How each side picks its move. The player plays their best hit, and their
 * status moves in a fight where those do better. An in-game
 * trainer plays as the games' trainers do: a boss (Gym Leader, Elite Four,
 * Champion, rival) goes for the knockout and its strongest hit, and uses a
 * status move when it helps. Other trainers pick at random among moves that
 * would do something. In a game with move styles, the player and a boss
 * also pick the style that would knock the target out soonest, and other
 * trainers keep to the standard style.
 */

/*
 * How much time `uses` uses of a move in a row cost on a timeline: each
 * time the user's wait for its next turn, less the push on the target's,
 * with an agile move's waits fading the more it's used in a row.
 */
const getTimeCost = (
  attacker: Fighter,
  use: MoveUse,
  uses: number,
  actionTime: number,
) => {
  let time = 0;

  for (let count = 0; count < uses; count += 1) {
    const waits = getUseWaits(attacker.agileStreak + count, use);

    time += Math.max(1, actionTime + waits.user - waits.target);
  }

  return time;
};

/* A move's expected damage on the target this turn, as a share of the target's HP left. */
const getExpectedShare = ({
  attacker,
  defender,
  effect,
  move,
  rolls,
}: {
  attacker: Fighter;
  defender: Fighter;
  effect: MoveEffect;
  move: BattleMove;
  rolls: number[];
}) => {
  if (move.category === "status" || !rolls.length || defender.hp <= 0) {
    return 0;
  }

  const average = rolls.reduce((sum, value) => sum + value, 0) / rolls.length;
  const hits = effect.multihit
    ? (effect.multihit[0] + effect.multihit[1]) / 2
    : 1;
  const accuracy = move.accuracy === null ? 1 : move.accuracy / 100;
  /* A move that charges, flies up or needs a rest after counts at half. */
  const slowness =
    effect.charge || effect.semiInvulnerable || effect.recharge ? 0.5 : 1;

  if (effect.ohko) {
    return defender.pokemon.level > attacker.pokemon.level ? 0 : 0.3;
  }

  return (
    (Math.min(defender.hp, average * hits) / defender.hp) * accuracy * slowness
  );
};

/*
 * How many uses of a move it takes, on average, to knock the target out:
 * whole hits, so a move just short of a knockout needs one more. Infinite
 * for a move that does no damage.
 */
const getUsesToKnockOut = ({
  defender,
  effect,
  move,
  rolls,
}: {
  defender: Fighter;
  effect: MoveEffect;
  move: BattleMove;
  rolls: number[];
}) => {
  const average = rolls.length
    ? rolls.reduce((sum, value) => sum + value, 0) / rolls.length
    : 0;

  if (move.category === "status" || effect.ohko || average <= 0) {
    return Infinity;
  }

  const hits = effect.multihit
    ? (effect.multihit[0] + effect.multihit[1]) / 2
    : 1;

  return Math.ceil(defender.hp / (average * hits));
};

/* Moves that only work on the first turn their user is out. */
const firstTurnMoves = new Set(["fake-out", "first-impression"]);

/* Whether a move fails because its user has already had a turn since it came out. */
export const isPastFirstTurn = (move: BattleMove, turnsHad: number) =>
  turnsHad > 0 && move.slug !== null && firstTurnMoves.has(move.slug);

/* Whether a status move is used on the foe, and not on its user. */
export const isAimedAtFoe = (effect: MoveEffect) =>
  Boolean(
    effect.status ||
    effect.yawn ||
    effect.confuse ||
    (effect.boosts && !effect.boostsSelf),
  );

/* Whether what the foe is keeps this status move from doing anything to it. */
export const isStatusMoveBlocked = (
  attacker: Fighter,
  defender: Fighter,
  move: BattleMove,
  { game: { generation } }: RuleBook,
) => {
  const { ability, item } = defender;

  return (
    /* Thunder Wave alone goes by the type chart. */
    (move.slug === "thunder-wave" && hasType(defender, "ground")) ||
    (ability !== null && statusMoveProofAbilities.has(ability)) ||
    (ability === "Soundproof" &&
      move.slug !== null &&
      soundMoves.has(move.slug)) ||
    (generation >= 6 &&
      move.slug !== null &&
      powderMoves.has(move.slug) &&
      (hasType(defender, "grass") ||
        ability === "Overcoat" ||
        item === "Safety Goggles")) ||
    (generation >= 7 &&
      attacker.ability === "Prankster" &&
      hasType(defender, "dark"))
  );
};

/*
 * Whether a status move would do anything now: a condition the target can
 * take, a stat stage that can still move, healing with HP to heal.
 */
const isUsefulStatusMove = (
  attacker: Fighter,
  defender: Fighter,
  { effect, move }: Pick<MoveUse, "effect" | "move">,
  rules: RuleBook,
) => {
  const { generation } = rules.game;
  const maxStage = rules.maxStage ?? 6;

  if (
    (isAimedAtFoe(effect) &&
      isStatusMoveBlocked(attacker, defender, move, rules)) ||
    (effect.hpCost && attacker.hp <= attacker.maxHp * effect.hpCost)
  ) {
    return false;
  }

  if (effect.status) {
    return canTakeStatus(defender, effect.status, generation);
  }

  if (effect.yawn) {
    return !defender.status && !defender.drowsy;
  }

  if (effect.confuse) {
    return defender.confusionTurns === 0;
  }

  if (effect.heal || effect.rest) {
    return attacker.hp < attacker.maxHp;
  }

  if (effect.boosts) {
    const target = effect.boostsSelf ? attacker : defender;

    return Object.entries(effect.boosts).some(([stat, change]) => {
      const stage = target.boosts[stat as keyof typeof target.boosts];

      /* Raising the foe's stats is no use. */
      return change > 0
        ? Boolean(effect.boostsSelf) && stage < maxStage
        : !effect.boostsSelf && stage > -maxStage;
    });
  }

  return false;
};

/*
 * How much a boss wants a status move this turn: healing when it's low,
 * a condition or a stat change early, while it has HP to spare.
 */
const getStatusScore = (
  attacker: Fighter,
  defender: Fighter,
  effect: MoveEffect,
) => {
  const hpShare = attacker.hp / attacker.maxHp;

  if (effect.selfDestruct) {
    return 0;
  }

  if (effect.heal || effect.rest) {
    return hpShare < 0.5 ? 0.6 : 0;
  }

  if (effect.status === "slp" || effect.yawn) {
    return 0.45;
  }

  if (effect.status) {
    return 0.35;
  }

  if (effect.boosts) {
    const target = effect.boostsSelf ? attacker : defender;
    const raised = Object.values(target.boosts).some((stage) => stage >= 2);

    return hpShare > 0.6 && !raised ? 0.3 : 0.1;
  }

  return 0.2;
};

/*
 * How often a player's Pokémon turns to one move against one foe, so two
 * that undo each other's work don't go on forever.
 */
const HEAL_USES = 3;
const STAT_USES = 2;

/*
 * When a player's Pokémon uses a status move: healing under half its HP, a
 * condition or confusion as soon as it can take hold, and stat changes until
 * they reach two stages. Of several, the lowest goes first. Null when it's
 * time to attack.
 */
const getStatusOrder = (
  attacker: Fighter,
  defender: Fighter,
  effect: MoveEffect,
  uses: number,
) => {
  if (effect.selfDestruct) {
    return null;
  }

  if (effect.heal || effect.rest) {
    return uses < HEAL_USES && attacker.hp * 2 < attacker.maxHp ? 0 : null;
  }

  if (effect.status || effect.yawn) {
    return 1;
  }

  if (effect.confuse) {
    return 2;
  }

  const target = effect.boostsSelf ? attacker : defender;
  const direction = effect.boostsSelf ? 1 : -1;

  return uses < STAT_USES &&
    Object.entries(effect.boosts ?? {}).some(
      ([stat, change]) =>
        change * direction > 0 &&
        target.boosts[stat as BattleStat] * direction < 2,
    )
    ? 3
    : null;
};

/* Whether a Pokémon has a status move that could do something in a fight. */
export const hasStatusMove = (
  { item, moves }: BattlePokemon,
  rules: RuleBook,
) =>
  !(rules.game.hasHeldItems && item && attackOnlyItems.has(item)) &&
  moves.some((move) => {
    const { effect } = getMoveUse(
      rules,
      move,
      rules.useMoveStyle ? "standard" : null,
    );

    return (
      move.category === "status" &&
      !effect.selfDestruct &&
      Boolean(
        effect.heal || effect.rest || effect.boosts || isAimedAtFoe(effect),
      )
    );
  });

export const pickMove = ({
  attacker,
  defender,
  isReady = () => true,
  random,
  rules,
  weather,
}: {
  attacker: Fighter;
  defender: Fighter;
  /* In a game played in real time, whether a move is off its cooldown; every move is otherwise. */
  isReady?: (index: number) => boolean;
  random: Random;
  rules: RuleBook;
  weather: Weather | null;
}): MoveChoice => {
  const options = attacker.pokemon.moves.flatMap((baseMove, index) =>
    (isReady(index) ? getStyleChoices(attacker, baseMove, rules) : []).map(
      (style) => {
        const use = getMoveUse(rules, baseMove, style);
        const { effect, move } = use;
        const useZ =
          Boolean(move.zMoveName) && !attacker.zUsed && attacker.item !== null;
        const rolls =
          move.category === "status" ||
          (attacker.dynamaxTurns === 0 &&
            !useZ &&
            isPastFirstTurn(move, attacker.actions))
            ? []
            : rules.getRolls({
                attacker,
                crit: false,
                defender,
                move,
                useMax: attacker.dynamaxTurns > 0,
                useZ,
                weather,
              });
        const share = getExpectedShare({
          attacker,
          defender,
          effect,
          move,
          rolls,
        });
        /* Its smallest roll knocks the target out. */
        const knocksOut =
          rolls.length > 0 && !effect.ohko && Math.min(...rolls) >= defender.hp;
        const useful =
          move.category === "status"
            ? (attacker.picker !== "player" || attacker.usesStatusMoves) &&
              isUsefulStatusMove(attacker, defender, use, rules)
            : share > 0;
        const actionTime = rules.getActionTime?.(attacker) ?? null;
        const cost =
          actionTime === null ? 1 : getTimeCost(attacker, use, 1, actionTime);
        /*
         * On a timeline, a hit is worth how soon it would knock the target
         * out, used again and again: a weaker, quicker style only wins when
         * it doesn't need an extra hit for it. Elsewhere, by its damage now.
         */
        const uses = getUsesToKnockOut({ defender, effect, move, rolls });
        const hitScore =
          actionTime === null
            ? share
            : uses === Infinity
              ? 0
              : (move.accuracy === null ? 1 : move.accuracy / 100) /
                getTimeCost(attacker, use, uses, actionTime);

        return {
          cost,
          effect,
          hitScore,
          index,
          knocksOut,
          move,
          style,
          touches: share > 0,
          useful,
          useZ,
        };
      },
    ),
  );
  /* None of its moves does anything here: it uses one all the same. */
  const isStuck =
    attacker.pokemon.moves.every((_, index) => isReady(index)) &&
    !options.some((option) => option.touches || option.useful);
  const choose = (option: (typeof options)[number]): MoveChoice => ({
    index: option.index,
    isStuck,
    style: option.style,
    useZ: option.useZ,
  });

  if (attacker.picker === "basic-trainer") {
    const useful = options.filter((option) => option.useful);

    return choose(pickOne(random, useful.length ? useful : options));
  }

  /* A move that surely knocks out wins, the most accurate first, then the quickest. */
  const knockouts = options.filter(
    (option) =>
      !option.effect.charge &&
      !option.effect.semiInvulnerable &&
      option.knocksOut,
  );

  if (knockouts.length) {
    const best = knockouts.reduce((left, right) =>
      (right.move.accuracy ?? 101) > (left.move.accuracy ?? 101) ||
      right.move.priority > left.move.priority ||
      ((right.move.accuracy ?? 101) === (left.move.accuracy ?? 101) &&
        right.move.priority === left.move.priority &&
        right.cost < left.cost)
        ? right
        : left,
    );

    return choose(best);
  }

  /* A player's Pokémon that uses its status moves, each when it's worth a turn. */
  if (attacker.usesStatusMoves && attacker.dynamaxTurns === 0) {
    const [first] = options
      .flatMap((option) => {
        const order =
          option.useful &&
          option.move.category === "status" &&
          option.style !== "agile" &&
          option.style !== "strong"
            ? getStatusOrder(
                attacker,
                defender,
                option.effect,
                attacker.statusUses[option.index] ?? 0,
              )
            : null;

        return order === null ? [] : [{ option, order }];
      })
      .toSorted((left, right) => left.order - right.order);

    if (first) {
      return choose(first.option);
    }
  }

  const scored = options.map((option) => ({
    ...option,
    score:
      option.move.category === "status"
        ? attacker.picker === "smart-trainer" &&
          option.useful &&
          option.style !== "agile" &&
          option.style !== "strong"
          ? getStatusScore(attacker, defender, option.effect)
          : -1
        : option.effect.selfDestruct && attacker.picker === "player"
          ? -1
          : option.hitScore,
  }));
  const top = Math.max(...scored.map((option) => option.score));
  const best = scored.filter((option) => option.score >= top - 1e-9);

  return choose(pickOne(random, best));
};
