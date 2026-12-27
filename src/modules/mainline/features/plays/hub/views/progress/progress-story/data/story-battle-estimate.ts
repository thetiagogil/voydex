import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getDamagingMoveTypeSlug,
  middlingStats,
  toTypeSlugs,
} from "@/modules/mainline/features/plays/hub/data/team-battlers";
import type { BattleEstimator } from "@/modules/reference/features/battle-estimate/domain/battle-estimator";
import { typicalTiming } from "@/modules/reference/features/battle-estimate/domain/legends-za-rules";
import type {
  BattleBossMove,
  BattleGame,
  BattleMove,
  BattleMoveStyles,
  BattleMoveTiming,
  BattleSide,
  MovePicker,
} from "@/modules/reference/features/battle-estimate/types";
import { getMoveHitTypeSlug } from "@/modules/reference/features/moves/domain/move-hit-types";
import {
  getTypeDamageClass,
  getTypicalPower,
  toDamageClass,
  type BaseStats,
} from "@/modules/reference/features/pokemon/domain/battle-math";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import type { Type } from "@/modules/reference/types";

import type { StoryOpponentPokemon } from "./story-battle-reading";

/*
 * Story's battles read by the battle estimate: each of yours and each of
 * theirs as the game's battles take them, and the win chance turned into
 * Story's words. Legends: Z-A's battles are played as a rough estimate.
 */
export type StoryEstimate = ReturnType<typeof createStoryEstimate>;

/*
 * The win chances that read as Strong and At risk: 65% or more wins, 35% or
 * less loses, close between.
 */
export const estimateLimits = { challenging: 0.35, strong: 0.65 } as const;

/*
 * The share of your team that may faint in a battle that still reads as
 * Strong: a likely win that costs more is Balanced. One fainting never counts.
 */
export const strongFaintedShare = 0.4;

/* Opponents who battle with their wits: the ones that only lash out are wild. */
const wildRoles = new Set(["titan", "totem"]);

/* How their side picks its moves: a wild Pokémon at random, a trainer with thought. */
export const getTheirPicker = (
  role: string,
  isLegendary: boolean,
): MovePicker =>
  isLegendary || wildRoles.has(role) ? "basic-trainer" : "smart-trainer";

/* Each move's styles, timing and boss version, by its slug, where the game has them. */
export type StoryMoveNumbers = {
  bossMovesBySlug: ReadonlyMap<string, BattleBossMove>;
  moveStylesBySlug: ReadonlyMap<string, BattleMoveStyles>;
  moveTimingsBySlug: ReadonlyMap<string, BattleMoveTiming>;
};

const noMoveNumbers: StoryMoveNumbers = {
  bossMovesBySlug: new Map(),
  moveStylesBySlug: new Map(),
  moveTimingsBySlug: new Map(),
};

/*
 * A boss's move: its boss version's power and timing where the game has
 * one, with the move's own cooldown (or a typical one) where the boss's
 * attack pattern times it.
 */
const toBossMove = (
  move: BattleMove,
  bossMove: BattleBossMove | undefined,
): BattleMove =>
  bossMove
    ? {
        ...move,
        power: move.category === "status" ? move.power : bossMove.power,
        timing: {
          cooldown:
            bossMove.cooldown ??
            move.timing?.cooldown ??
            typicalTiming.cooldown,
          effectSeconds: move.timing?.effectSeconds ?? null,
          execution: bossMove.execution,
          hits: bossMove.hits,
          windUp: bossMove.windUp,
        },
      }
    : move;

/* A move from a type alone, for a Pokémon whose moves Voydex doesn't have. */
const toTypeMove = (
  type: Type,
  level: number,
  baseStats: BaseStats,
  game: BattleGame,
): BattleMove[] =>
  isPokemonTypeSlug(type.slug)
    ? [
        {
          accuracy: 100,
          category: getTypeDamageClass(type.slug, game.generation, baseStats),
          name: type.name,
          power: getTypicalPower(level),
          priority: 0,
          slug: null,
          typeSlug: type.slug,
          zMoveName: null,
        },
      ]
    : [];

/*
 * One of yours as it enters a battle: its recorded moves, with attacks of its
 * own types while none is recorded, at its level or, while that isn't
 * recorded, at the level given.
 */
const toYourSide = (
  member: MainlinePlayTeamMember,
  game: BattleGame,
  fallbackLevel: number,
  { moveStylesBySlug, moveTimingsBySlug }: StoryMoveNumbers,
): BattleSide => {
  const baseStats = member.baseStats ?? middlingStats;
  const level = member.level ?? fallbackLevel;
  const types = [member.primaryType, member.secondaryType].filter(
    (type): type is Type => type !== null,
  );
  const moves = member.moves.flatMap((move): BattleMove[] => {
    const category =
      move.attributes?.damage_class === "status"
        ? "status"
        : toDamageClass(move.attributes?.damage_class);
    const typeSlug =
      getDamagingMoveTypeSlug(move, member) ?? move.type?.slug ?? null;

    return category && typeSlug && isPokemonTypeSlug(typeSlug)
      ? [
          {
            accuracy: move.attributes?.accuracy ?? null,
            category,
            name: move.name,
            power: move.attributes?.power ?? null,
            priority: move.attributes?.priority ?? 0,
            slug: move.slug,
            styles: moveStylesBySlug.get(move.slug),
            timing: moveTimingsBySlug.get(move.slug),
            typeSlug,
            zMoveName: null,
          },
        ]
      : [];
  });
  const canAttack = moves.some(({ category }) => category !== "status");

  return {
    picker: "player",
    pokemon: {
      abilities:
        game.hasAbilities && member.ability_name ? [member.ability_name] : [],
      baseStats,
      dynamaxes: false,
      formSlug: member.form_slug,
      item: game.hasHeldItems ? member.held_item_name : null,
      label: member.nickname ?? member.species_name,
      level,
      moves: canAttack
        ? moves
        : [
            ...types.flatMap((type) =>
              toTypeMove(type, level, baseStats, game),
            ),
            ...moves,
          ],
      nature: game.hasNatures ? member.nature_name : null,
      teraType: null,
      types: toTypeSlugs(types),
    },
  };
};

/*
 * One of theirs as it enters a battle: its moves, or moves of its types (and
 * its Tera Type) without them, its held item and the abilities it may have.
 */
const toTheirSide = (
  pokemon: StoryOpponentPokemon,
  game: BattleGame,
  picker: MovePicker,
  { bossMovesBySlug, moveStylesBySlug, moveTimingsBySlug }: StoryMoveNumbers,
): BattleSide => {
  const baseStats = pokemon.baseStats ?? middlingStats;
  const isTera = pokemon.mechanic?.kind === "tera";
  const moves = pokemon.moves.flatMap((move): BattleMove[] => {
    const typeSlug = getMoveHitTypeSlug({
      moveTypeSlug: move.type?.slug ?? null,
      slug: move.slug,
      teraTypeSlug: pokemon.teraType?.slug ?? null,
      userTypeSlugs: pokemon.types.map((type) => type.slug),
    });

    if (!typeSlug || !isPokemonTypeSlug(typeSlug)) {
      return [];
    }

    const battleMove: BattleMove = {
      accuracy: move.accuracy,
      category:
        move.damageClass ??
        (move.damaging
          ? getTypeDamageClass(typeSlug, game.generation, baseStats)
          : "status"),
      name: move.name,
      power: move.power,
      priority: move.priority,
      slug: move.slug,
      styles: moveStylesBySlug.get(move.slug),
      timing: moveTimingsBySlug.get(move.slug),
      typeSlug,
      zMoveName: move.zMoveName,
    };

    return [
      pokemon.boss
        ? toBossMove(battleMove, bossMovesBySlug.get(move.slug))
        : battleMove,
    ];
  });
  const moveTypes = pokemon.teraType
    ? [...pokemon.types, pokemon.teraType]
    : pokemon.types;

  return {
    picker,
    pokemon: {
      abilities: pokemon.abilities,
      baseStats,
      boss: pokemon.boss ?? undefined,
      dynamaxes:
        pokemon.mechanic?.kind === "dynamax" ||
        pokemon.mechanic?.kind === "gigantamax",
      formSlug: pokemon.formSlug,
      item: pokemon.heldItem?.name ?? null,
      label: pokemon.name,
      level: pokemon.level,
      moves: moves.length
        ? moves
        : moveTypes.flatMap((type) =>
            toTypeMove(type, pokemon.level, baseStats, game),
          ),
      nature: null,
      teraType: !isTera
        ? null
        : pokemon.teraType && isPokemonTypeSlug(pokemon.teraType.slug)
          ? pokemon.teraType.slug
          : "stellar",
      types: toTypeSlugs(pokemon.types),
    },
  };
};

/*
 * The estimate for a Play's game, with each move's styles and timing where
 * the game has them. Each of yours and theirs is turned into a fighter once and
 * kept, so every battle and every pick of your team reuses the damage
 * already worked out for it.
 */
export const createStoryEstimate = (
  estimator: BattleEstimator,
  game: BattleGame,
  moveNumbers: StoryMoveNumbers = noMoveNumbers,
) => {
  const yours = new WeakMap<MainlinePlayTeamMember, Map<number, BattleSide>>();
  const theirs = new WeakMap<
    StoryOpponentPokemon,
    Map<MovePicker, BattleSide>
  >();

  return {
    estimator,
    game,
    theirSide: (pokemon: StoryOpponentPokemon, picker: MovePicker) => {
      const byPicker = theirs.get(pokemon) ?? new Map<MovePicker, BattleSide>();
      const side =
        byPicker.get(picker) ?? toTheirSide(pokemon, game, picker, moveNumbers);

      byPicker.set(picker, side);
      theirs.set(pokemon, byPicker);

      return side;
    },
    yourSide: (member: MainlinePlayTeamMember, fallbackLevel: number) => {
      const level = member.level ?? fallbackLevel;
      const byLevel = yours.get(member) ?? new Map<number, BattleSide>();
      const side =
        byLevel.get(level) ?? toYourSide(member, game, level, moveNumbers);

      byLevel.set(level, side);
      yours.set(member, byLevel);

      return side;
    },
  };
};
