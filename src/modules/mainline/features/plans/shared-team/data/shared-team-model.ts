import {
  sharedTeamTables,
  type SharedTeamData,
  type SharedTeamGame,
} from "@/modules/mainline/features/plans/shared-team/shared-team-files";
import type {
  PlanMember,
  PlanMoveSlots,
  PlanType,
} from "@/modules/mainline/features/plans/types";
import { emptyPlanMoveSlots } from "@/modules/mainline/features/plans/types";
import type { PokemonFact } from "@/modules/mainline/shared/components/pokemon-fact-list";
import type {
  SharedTeamBuild,
  SharedTeamSlot,
  TeamShare,
} from "@/modules/mainline/shared/utils/team-share-code";
import {
  gameMechanics,
  resolveGameMechanics,
  supportsGameMechanic,
  type GameMechanic,
} from "@/modules/reference/features/games/domain/game-mechanics";
import { getShownMoveFigures } from "@/modules/reference/features/moves/domain/move-facts";
import type { MoveRowMove } from "@/modules/reference/features/moves/components/move-rows";
import { resolveAbilityEffects } from "@/modules/reference/features/pokemon/data/ability-effects";
import {
  getFormTypeSlugs,
  toTypeSlugById,
} from "@/modules/reference/features/pokemon/data/form-type-slugs";
import {
  getPokemonFormImageUrl,
  getPokemonFormShinyImageUrl,
} from "@/modules/reference/features/pokemon/data/pokemon-images";

type SharedPlanBuild = Pick<
  PlanMember,
  "abilityId" | "gender" | "heldItemId" | "natureId"
>;

/* One Pokémon of a shared team, as its game has it. */
export type SharedTeamMember = {
  /* Nature, ability, held item and so on: only what was recorded. */
  facts: PokemonFact[];
  gender: SharedTeamBuild["gender"];
  imageUrl: string | null;
  isShiny: boolean;
  level: number | null;
  moveIds: PlanMoveSlots;
  moves: MoveRowMove[];
  /* What it is: the species, or its form's own name ("Alolan Raichu"). */
  name: string;
  nickname: string | null;
  /* The part of its build a Plan has too. */
  planBuild: SharedPlanBuild;
  planFormId: number;
  slot: number;
  speciesId: number;
  types: PlanType[];
};

export type SharedTeam = {
  game: SharedTeamGame;
  members: SharedTeamMember[];
  /* Pokémon the link holds that this Voydex doesn't have. */
  unknownCount: number;
};

/* An id a link holds as this release has it; null for one that is gone. */
const followIdMoves = (
  idMoves: SharedTeamData["idMoves"],
  table: string,
  id: number,
): number | null => {
  let current: string | null = String(id);

  for (const move of idMoves) {
    if (move.table === table && move.id === current) current = move.becomes;
  }

  return current === null ? null : Number(current);
};

/* A move as the team's game plays it, for its row and tip. */
const toMoveRow = (
  data: SharedTeamData,
  game: SharedTeamGame,
  moveId: number,
  position: number,
): MoveRowMove | null => {
  const move = data.moves.find((candidate) => candidate.id === moveId);

  if (!move) return null;

  const byGeneration = data.moveFigures
    .filter((figures) => figures.move_id === moveId)
    .toSorted(
      (left, right) => left.generation_start_id - right.generation_start_id,
    );
  const generationFigures =
    byGeneration.findLast(
      (figures) => figures.generation_start_id <= game.generationId,
    ) ?? byGeneration[0];
  const figures =
    data.moveOverrides.find(
      (override) =>
        override.move_id === moveId &&
        override.version_group_id === game.versionGroupId,
    ) ?? generationFigures;
  const type = data.types.find(
    (candidate) => candidate.id === figures?.type_id,
  );

  return {
    ...getShownMoveFigures(game.versionGroupId, figures),
    category: figures?.damage_class ?? null,
    effect:
      data.moveEffects.find(
        (effect) =>
          effect.move_id === moveId &&
          effect.version_group_id === game.versionGroupId,
      )?.effect_summary ??
      generationFigures?.effect_summary ??
      null,
    name: move.name,
    position,
    type: type ? { name: type.name, slug: type.slug } : null,
  };
};

/*
 * A Pokémon's build as its game has it: a value the game doesn't record (an
 * ability kept on a Let's Go Pokémon) and an id this Voydex doesn't have are
 * left out.
 */
const readBuild = (
  data: SharedTeamData,
  game: SharedTeamGame,
  build: SharedTeamBuild | null,
) => {
  const mechanics = resolveGameMechanics({
    gameId: game.id,
    generationId: game.generationId,
    versionGroupId: game.versionGroupId,
  });
  const has = (mechanic: GameMechanic) =>
    supportsGameMechanic(mechanics, mechanic);
  const find = <TRow extends { id: number }>(
    rows: readonly TRow[],
    table: string,
    sharedId: number | null | undefined,
  ) => {
    const id = sharedId ? followIdMoves(data.idMoves, table, sharedId) : null;

    return rows.find((row) => row.id === id) ?? null;
  };
  const nature = has(gameMechanics.natures)
    ? find(data.natures, sharedTeamTables.natures, build?.natureId)
    : null;
  const ability = has(gameMechanics.abilities)
    ? find(data.abilities, sharedTeamTables.abilities, build?.abilityId)
    : null;
  const heldItem = has(gameMechanics.heldItems)
    ? find(data.items, sharedTeamTables.items, build?.heldItemId)
    : null;
  const ball = find(data.items, sharedTeamTables.items, build?.ballItemId);
  const teraType = has(gameMechanics.terastal)
    ? find(data.teraTypes, sharedTeamTables.teraTypes, build?.teraTypeId)
    : null;
  /* In the order of the Roster's own sheet. */
  const facts: (PokemonFact | null)[] = [
    ability && {
      detail: null,
      info: resolveAbilityEffects(
        data.abilityEffects.filter((row) => row.ability_id === ability.id),
        game.versionGroupId,
        data.versionGroups,
      ).get(ability.id),
      label: "Ability",
      value: ability.name,
    },
    nature && {
      detail: null,
      label: "Nature",
      nature: {
        decreased: nature.decreased_stat,
        increased: nature.increased_stat,
      },
      value: nature.name,
    },
    heldItem && {
      detail: null,
      info:
        data.itemEffects.find(
          (effect) =>
            effect.item_id === heldItem.id &&
            effect.version_group_id === game.versionGroupId,
        )?.effect_summary ?? heldItem.effect_summary,
      item: { kind: "held", slug: heldItem.slug },
      label: "Held item",
      value: heldItem.name,
    },
    teraType && { detail: null, label: "Tera Type", value: teraType.name },
    ball && {
      detail: null,
      item: { kind: "ball", slug: ball.slug },
      label: "Poké Ball",
      value: ball.name,
    },
    build?.hasGigantamaxFactor && has(gameMechanics.dynamax)
      ? { detail: null, label: "Gigantamax", value: "Can Gigantamax" }
      : null,
  ];

  return {
    facts: facts.filter((fact) => fact !== null),
    planBuild: {
      abilityId: ability?.id ?? null,
      gender: has(gameMechanics.pokemonGender) ? (build?.gender ?? null) : null,
      heldItemId: heldItem?.id ?? null,
      natureId: nature?.id ?? null,
    },
  };
};

const toMember = (
  data: SharedTeamData,
  game: SharedTeamGame,
  shared: SharedTeamSlot,
  slot: number,
): SharedTeamMember | null => {
  const formId = followIdMoves(
    data.idMoves,
    sharedTeamTables.forms,
    shared.formId,
  );
  const form = data.forms.find((candidate) => candidate.id === formId);

  if (!form) return null;

  const moveIds = emptyPlanMoveSlots();
  const moves: MoveRowMove[] = [];

  shared.moveIds.slice(0, moveIds.length).forEach((sharedMoveId, index) => {
    const moveId =
      sharedMoveId &&
      followIdMoves(data.idMoves, sharedTeamTables.moves, sharedMoveId);
    const row = moveId ? toMoveRow(data, game, moveId, index + 1) : null;

    if (!moveId || !row || moveIds.includes(moveId)) return;

    moveIds[index] = moveId;
    moves.push(row);
  });

  const typeBySlug = new Map(data.types.map((type) => [type.slug, type]));
  const { facts, planBuild } = readBuild(data, game, shared.build);
  const isShiny = shared.build?.isShiny ?? false;

  return {
    facts,
    gender: planBuild.gender,
    imageUrl: (isShiny ? getPokemonFormShinyImageUrl : getPokemonFormImageUrl)({
      name: form.name,
      slug: form.slug,
    }),
    isShiny,
    level: shared.build?.level ?? null,
    moveIds,
    moves,
    name: form.name,
    nickname: shared.nickname,
    planBuild,
    planFormId: form.planFormId,
    slot,
    speciesId: form.speciesId,
    types: getFormTypeSlugs(
      {
        attributes: data.formTypes,
        typeSlugById: toTypeSlugById(data.types),
      },
      form.id,
      game.generationId,
    ).map((slug) => ({ name: typeBySlug.get(slug)?.name ?? slug, slug })),
  };
};

/*
 * A link's team with everything its page shows, as its game has it. Null
 * when this Voydex doesn't have the game, or any of its Pokémon.
 */
export const buildSharedTeam = (
  data: SharedTeamData,
  share: TeamShare,
): SharedTeam | null => {
  const gameId = followIdMoves(
    data.idMoves,
    sharedTeamTables.games,
    share.gameId,
  );
  const game = data.games.find((candidate) => candidate.id === gameId);

  if (!game) return null;

  const members = share.slots.map((slot, index) =>
    slot ? toMember(data, game, slot, index + 1) : null,
  );
  const known = members.filter((member) => member !== null);
  const sharedCount = share.slots.filter(Boolean).length;

  return known.length
    ? { game, members: known, unknownCount: sharedCount - known.length }
    : null;
};

/*
 * The team as a Plan's Pokémon: the form a Plan has each as, its moves, and
 * its ability, nature, held item and gender. A level, a nickname and the rest
 * of the page stay there: a Plan has none.
 */
export const toSharedPlanMembers = (team: SharedTeam): PlanMember[] =>
  team.members.map((member) => ({
    ...member.planBuild,
    formId: member.planFormId,
    moveIds: member.moveIds,
    notes: null,
    slot: member.slot,
    speciesId: member.speciesId,
  }));

const partFormatter = new Intl.ListFormat("en");

const countOf = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/*
 * What an imported team lost on the way into a Plan, as a sentence; null
 * when all of it came along.
 */
export const describeSharedPlanLoss = ({
  detailCount,
  gameName,
  moveCount,
  pokemonCount,
}: {
  /* Abilities, natures, held items and genders. */
  detailCount: number;
  gameName: string;
  moveCount: number;
  pokemonCount: number;
}) => {
  const parts = [
    ...(pokemonCount ? [`${pokemonCount} Pokémon`] : []),
    ...(moveCount ? [countOf(moveCount, "move", "moves")] : []),
    ...(detailCount ? [countOf(detailCount, "detail", "details")] : []),
  ];

  return parts.length
    ? `Left out ${partFormatter.format(parts)} a Plan for ${gameName} can't have.`
    : null;
};
