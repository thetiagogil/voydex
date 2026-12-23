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
import type {
  SharedTeamSlot,
  TeamShare,
} from "@/modules/mainline/shared/utils/team-share-code";
import type { MoveRowMove } from "@/modules/reference/features/moves/components/move-rows";
import {
  getFormTypeSlugs,
  toTypeSlugById,
} from "@/modules/reference/features/pokemon/data/form-type-slugs";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";

/* One Pokémon of a shared team, as its game has it. */
export type SharedTeamMember = {
  imageUrl: string | null;
  moveIds: PlanMoveSlots;
  moves: MoveRowMove[];
  /* What it is: the species, or its form's own name ("Alolan Raichu"). */
  name: string;
  nickname: string | null;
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
    accuracy: figures?.accuracy ?? null,
    category: figures?.damage_class ?? null,
    /* What a move does is written by generation. */
    effect: generationFigures?.effect_summary ?? null,
    name: move.name,
    position,
    power: figures?.power ?? null,
    pp: figures?.pp ?? null,
    type: type ? { name: type.name, slug: type.slug } : null,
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

  return {
    imageUrl: getPokemonFormImageUrl({ name: form.name, slug: form.slug }),
    moveIds,
    moves,
    name: form.name,
    nickname: shared.nickname,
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

/* The team as a Plan's Pokémon: the form a Plan has each as, and its moves. */
export const toSharedPlanMembers = (team: SharedTeam): PlanMember[] =>
  team.members.map((member) => ({
    abilityId: null,
    formId: member.planFormId,
    gender: null,
    heldItemId: null,
    moveIds: member.moveIds,
    natureId: null,
    notes: null,
    slot: member.slot,
    speciesId: member.speciesId,
  }));

const countOf = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/*
 * What an imported team lost on the way into a Plan, as a sentence; null
 * when all of it came along.
 */
export const describeSharedPlanLoss = ({
  gameName,
  moveCount,
  pokemonCount,
}: {
  gameName: string;
  moveCount: number;
  pokemonCount: number;
}) => {
  const parts = [
    ...(pokemonCount ? [`${pokemonCount} Pokémon`] : []),
    ...(moveCount ? [countOf(moveCount, "move", "moves")] : []),
  ];

  return parts.length
    ? `Left out ${parts.join(" and ")} a Plan for ${gameName} can't have.`
    : null;
};
