import {
  middlingStats,
  withZMoveNames,
} from "@/modules/mainline/public-simulator-sources";
import {
  toBossMove,
  toTypeMove,
} from "@/modules/reference/features/battle-estimate/domain/battle-moves";
import {
  battleStats,
  type BattleTraining,
} from "@/modules/reference/features/battle-estimate/domain/battle-training";
import type {
  BattleGame,
  BattleMove,
  BattleSide,
} from "@/modules/reference/features/battle-estimate/types";
import { getMoveHitTypeSlug } from "@/modules/reference/features/moves/domain/move-hit-types";
import {
  getTypeDamageClass,
  toDamageClass,
} from "@/modules/reference/features/pokemon/domain/battle-math";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";

import type {
  SimulatorFacts,
  SimulatorForm,
  SimulatorPokemon,
  SimulatorSideKey,
  SimulatorSides,
  SimulatorSpread,
} from "../types";
import { getAssumedLevel } from "./simulator-setup";

/* What the setup's game lets a battle have. */
export type SimulatorRules = {
  game: BattleGame;
  training: BattleTraining;
};

/* What a Pokémon can leave open, in the order the page lists them. */
export const assumedFields = [
  "level",
  "moves",
  "ability",
  "nature",
  "ivs",
  "evs",
] as const;

export type AssumedField = (typeof assumedFields)[number];

/* A Pokémon as it enters the battle, and what had to be assumed for it. */
export type SimulatorFighter = {
  assumed: AssumedField[];
  form: SimulatorForm;
  /* What the page calls it: its nickname, else its form's or species' name. */
  name: string;
  side: BattleSide;
};

export const getSimulatorName = (
  pokemon: Pick<SimulatorPokemon, "nickname">,
  form: Pick<SimulatorForm, "name">,
) => pokemon.nickname ?? form.name;

const isWholeSpread = (spread: SimulatorSpread) =>
  battleStats.every((stat) => spread[stat] !== undefined);

/*
 * Its moves as the battle takes them: the ones that hit and the status
 * moves, which a player's side uses where they clearly help, as in Story.
 */
const toBattleMoves = (
  pokemon: SimulatorPokemon,
  form: SimulatorForm,
  facts: SimulatorFacts,
  game: BattleGame,
  teraType: PokemonTypeSlug | null,
  isTrainer: boolean,
): BattleMove[] => {
  const baseStats = form.baseStats ?? middlingStats;
  const known = pokemon.moveIds.flatMap((moveId) => {
    const move = moveId === null ? undefined : facts.moveById.get(moveId);

    return move ? [{ ...move, zMoveName: null as string | null }] : [];
  });
  const crystalId = pokemon.heldItemId;
  /* Only a trainer from the game uses its Z-Crystal, as in Story. */
  const moves =
    isTrainer && crystalId !== null && facts.zCrystalIds.has(crystalId)
      ? withZMoveNames(known, {
          crystal: {
            id: crystalId,
            name: facts.itemNameById.get(crystalId) ?? "",
          },
          formId: pokemon.formId,
          speciesId: pokemon.speciesId,
          zSources: facts.zSources,
        })
      : known;

  return moves.flatMap((move): BattleMove[] => {
    const ownTypeSlug =
      move.typeId === null
        ? null
        : (facts.typeSlugById.get(move.typeId) ?? null);
    /* Hidden Power's type isn't known: yours hits as its own type, as in Story. */
    const typeSlug =
      getMoveHitTypeSlug({
        moveTypeSlug: ownTypeSlug,
        slug: move.slug,
        teraTypeSlug: teraType,
        userTypeSlugs: form.types.map((type) => type.slug),
      }) ?? (isTrainer ? null : ownTypeSlug);
    const damageClass = toDamageClass(move.damageClass);

    if (
      !typeSlug ||
      !isPokemonTypeSlug(typeSlug) ||
      (!isTrainer && !damageClass && move.damageClass !== "status")
    ) {
      return [];
    }

    const battleMove: BattleMove = {
      accuracy: move.accuracy,
      category:
        damageClass ??
        (move.power
          ? getTypeDamageClass(typeSlug, game.generation, baseStats)
          : "status"),
      name: move.name,
      power: move.power,
      priority: move.priority,
      slug: move.slug,
      styles: facts.moveStylesBySlug.get(move.slug),
      timing: facts.moveTimingsBySlug.get(move.slug),
      typeSlug,
      zMoveName: move.zMoveName,
    };

    return [
      pokemon.opponent && facts.bossByMemberId.has(pokemon.opponent.memberId)
        ? toBossMove(battleMove, facts.bossMovesBySlug.get(move.slug))
        : battleMove,
    ];
  });
};

/*
 * One Pokémon of a side as the battle estimate takes it. What it leaves
 * open takes a fair value: a move of each of its types, either of the
 * game's two abilities, a neutral nature, IVs of 15 and no EVs. Your side
 * plays the way a player does; on theirs, a trainer from the game plays the
 * way that trainer would.
 */
export const toSimulatorFighter = (
  pokemon: SimulatorPokemon,
  {
    assumedLevel,
    facts,
    rules: { game, training },
    sideKey,
  }: {
    assumedLevel: number;
    facts: SimulatorFacts;
    rules: SimulatorRules;
    sideKey: SimulatorSideKey;
  },
): SimulatorFighter | null => {
  const form = facts.formById.get(pokemon.formId);

  if (!form) {
    return null;
  }

  const { opponent } = pokemon;
  const isTrainer = opponent !== null && sideKey === "theirs";
  const level = pokemon.level ?? assumedLevel;
  const baseStats = form.baseStats ?? middlingStats;
  const teraSlug =
    pokemon.teraTypeId === null
      ? null
      : (facts.teraTypeSlugById.get(pokemon.teraTypeId) ?? null);
  const moves = toBattleMoves(
    pokemon,
    form,
    facts,
    game,
    teraSlug === "stellar" ? null : teraSlug,
    isTrainer,
  );
  /* A trainer keeps to what it has; a player's with nothing to hit with gets it. */
  const canAttack = isTrainer
    ? moves.length > 0
    : moves.some(({ category }) => category !== "status");
  const nature =
    pokemon.natureId === null
      ? null
      : (facts.natureNameById.get(pokemon.natureId) ?? null);
  const abilityIds =
    pokemon.abilityId === null ? form.abilityIds : [pokemon.abilityId];
  const abilities = game.hasAbilities
    ? abilityIds.flatMap((id) => facts.abilityNameById.get(id) ?? [])
    : [];
  const name = getSimulatorName(pokemon, form);
  /* A type it takes on as it comes out has a hit of its own too. */
  const terastallizes = opponent !== null && teraSlug !== null;
  const typesToHitWith =
    terastallizes &&
    teraSlug !== "stellar" &&
    !form.types.some((type) => type.slug === teraSlug)
      ? [...form.types, { name: teraSlug, slug: teraSlug }]
      : form.types;
  const assumed: Record<AssumedField, boolean> = {
    /* One ability alone is the one it has. */
    ability: pokemon.abilityId === null && abilities.length > 1,
    evs: training.evs !== null && !isWholeSpread(pokemon.evs),
    ivs: training.ivMax !== null && !isWholeSpread(pokemon.ivs),
    level: pokemon.level === null,
    moves: !canAttack,
    nature: game.hasNatures && nature === null,
  };

  return {
    assumed: assumedFields.filter((field) => assumed[field]),
    form,
    name,
    side: {
      picker: isTrainer ? opponent.picker : "player",
      pokemon: {
        abilities,
        baseStats,
        boss: opponent
          ? facts.bossByMemberId.get(opponent.memberId)
          : undefined,
        dynamaxes: opponent?.dynamaxes ?? false,
        ...(training.evs && Object.keys(pokemon.evs).length
          ? { evs: pokemon.evs }
          : {}),
        formSlug: form.slug,
        item:
          game.hasHeldItems && pokemon.heldItemId !== null
            ? (facts.itemNameById.get(pokemon.heldItemId) ?? null)
            : null,
        ...(training.ivMax && Object.keys(pokemon.ivs).length
          ? { ivs: pokemon.ivs }
          : {}),
        label: name,
        level,
        moves: canAttack
          ? moves
          : [
              ...typesToHitWith.flatMap((type) =>
                toTypeMove(type, level, baseStats, game),
              ),
              ...moves,
            ],
        nature: game.hasNatures ? nature : null,
        teraType: terastallizes ? teraSlug : null,
        types: form.types.map((type) => type.slug),
      },
    },
  };
};

export type SimulatorFighters = Record<SimulatorSideKey, SimulatorFighter[]>;

/* Both sides as the battle takes them, in the order they come out. */
export const toSimulatorFighters = (
  sides: SimulatorSides,
  facts: SimulatorFacts,
  rules: SimulatorRules,
): SimulatorFighters => {
  const toSide = (sideKey: SimulatorSideKey) =>
    sides[sideKey].pokemon.flatMap(
      (pokemon) =>
        toSimulatorFighter(pokemon, {
          assumedLevel: getAssumedLevel(sides, sideKey),
          facts,
          rules,
          sideKey,
        }) ?? [],
    );

  return { theirs: toSide("theirs"), yours: toSide("yours") };
};
