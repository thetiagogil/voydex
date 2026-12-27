import { orderPlayMilestones } from "@/modules/mainline/features/plays/shared/data/play-milestones";
import {
  readBossMoves,
  readMoveTimings,
} from "@/modules/reference/features/battle-estimate/server/move-timing-reader";
import { readMoveStyles } from "@/modules/reference/features/battle-estimate/server/move-style-reader";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import { uniqueNumberIds } from "@/shared/utils/collections";

import {
  getStoryChoiceKey,
  type StoryMatchupMilestone,
  type StoryMatchupsRows,
} from "../data/story-matchups-model";
import { getStoryStepsForGame } from "../data/story-route-model";
import { readOpponentTeams } from "./story-matchups-reader";

/* What a stop opens: the encounters that fit all it names, from its level up. */
export type GameStoryUnlock = {
  /* Null for every place. */
  locationId: number | null;
  minimumLevel: number;
  /* Null for every species. */
  speciesId: number | null;
  /* The way of meeting them, "surfing"; null for every way. */
  waySlug: string | null;
};

/* A Pokémon you battle at a stop where you can also catch it: a legendary, a Titan. */
export type GameStoryWildPokemon = { level: number; speciesId: number };

/* A stop on the game's roadmap, in the order you reach it. */
export type GameStoryStep = {
  /* The battle fought at the stop; null where there is none of its own. */
  battleId: number | null;
  /* It is a milestone of the main story, so the story runs at least this far. */
  isStory: boolean;
  /* The stop's place, a milestone's own included; null where it has none. */
  locationId: number | null;
  milestoneId: number | null;
  /* The wild Pokémon you can meet or catch once it is done. */
  unlocks: GameStoryUnlock[];
  versionGroupId: number;
  wild: GameStoryWildPokemon[];
};

/* A Pokémon the story hands over at a milestone: one side of a choice, or a gift. */
export type GameStoryPokemon = {
  /* The choice it is one side of, as the opponents' teams follow it; null for a gift. */
  choiceKey: string | null;
  formId: number | null;
  milestoneId: number;
  speciesId: number;
};

export type GameStoryBattles = {
  /* The story can be played in any order, so its steps are only Voydex's. */
  isOpenWorld: boolean;
  pokemon: GameStoryPokemon[];
  rows: StoryMatchupsRows;
  steps: GameStoryStep[];
};

/* Rows by the milestone they belong to, in their order. */
const byMilestone = <Row extends { milestone_id: number | null }>(
  rows: Row[],
) => {
  const grouped = new Map<number, Row[]>();

  for (const row of rows) {
    if (row.milestone_id !== null) {
      grouped.set(row.milestone_id, [
        ...(grouped.get(row.milestone_id) ?? []),
        row,
      ]);
    }
  }

  return grouped;
};

/* Who a wild Pokémon's battle is listed under. */
const wildOpponentRoles = new Set(["boss", "noble", "titan"]);

const loadError = "Unable to load the game's Story battles.";

/*
 * A game's own Story, read without a Play: every battle of its main story
 * (the expansions given included), with the opponents' teams, and the
 * roadmap that says when you reach each place. No choice is made and nothing
 * is recorded, so every battle is ahead. Side content and the Post Game are
 * left out: a team is planned to finish the story.
 */
export const readGameStoryBattles = async (
  supabase: ServerSupabaseClient,
  {
    expansionIds,
    gameId,
    generationId,
    versionGroupId,
  }: {
    expansionIds: number[];
    gameId: number;
    generationId: number;
    versionGroupId: number;
  },
): Promise<GameStoryBattles> => {
  const versionGroupIds = [versionGroupId, ...expansionIds];
  const tracking = supabase.schema("tracking");
  const [
    scopesResult,
    categoriesResult,
    milestonesResult,
    textsResult,
    battlesResult,
    badgesResult,
    stepsResult,
    unlocksResult,
    versionGroupResult,
    moveStylesBySlug,
    moveTimingsBySlug,
    bossMovesBySlug,
  ] = await Promise.all([
    supabase
      .schema("reference")
      .from("game_content_scopes")
      .select("version_group_id, sort_order")
      .eq("game_id", gameId)
      .in("version_group_id", versionGroupIds),
    tracking
      .from("mainline_categories")
      .select("id, name, chapter_kind, sort_order, version_group_id")
      .in("version_group_id", versionGroupIds),
    tracking
      .from("mainline_milestones")
      .select(
        "id, name, description, category_id, game_id, is_required_for_completion, location_id, sort_order",
      )
      .in("version_group_id", versionGroupIds),
    tracking
      .from("mainline_milestone_game_texts")
      .select("milestone_id, name, description")
      .eq("game_id", gameId)
      .in("version_group_id", versionGroupIds),
    supabase
      .schema("views")
      .from("mainline_story_battles")
      .select(
        "battle_id, game_id, location_id, milestone_id, notes, opponent_id, player_side, sort_order, team_size_limit",
      )
      .in("version_group_id", versionGroupIds)
      .order("sort_order", { ascending: true }),
    tracking
      .from("mainline_badges")
      .select("milestone_id, sort_order, type_id")
      .in("version_group_id", versionGroupIds)
      .order("sort_order", { ascending: true }),
    tracking
      .from("mainline_roadmap_steps")
      .select(
        "battle_id, game_id, location_id, milestone_id, note, sort_order, version_group_id",
      )
      .in("version_group_id", versionGroupIds)
      .order("sort_order", { ascending: true }),
    tracking
      .from("mainline_encounter_unlocks")
      .select(
        "encounter_way_id, location_id, minimum_level, sort_order, species_id, version_group_id",
      )
      .in("version_group_id", versionGroupIds),
    supabase
      .schema("reference")
      .from("version_groups")
      .select("is_open_world")
      .eq("id", versionGroupId)
      .single(),
    readMoveStyles(supabase, versionGroupId),
    readMoveTimings(supabase, versionGroupId),
    readBossMoves(supabase, versionGroupId),
  ]);

  if (
    scopesResult.error ||
    categoriesResult.error ||
    milestonesResult.error ||
    textsResult.error ||
    battlesResult.error ||
    badgesResult.error ||
    stepsResult.error ||
    unlocksResult.error ||
    versionGroupResult.error
  ) {
    throw new Error(loadError);
  }

  const inGame = <Row extends { game_id: number | null }>(row: Row) =>
    row.game_id === null || row.game_id === gameId;
  const scopeOrder = new Map(
    (scopesResult.data ?? []).map((scope) => [
      scope.version_group_id,
      scope.sort_order,
    ]),
  );
  const categoryById = new Map(
    (categoriesResult.data ?? []).map((category) => [category.id, category]),
  );
  const textByMilestone = new Map(
    (textsResult.data ?? []).map((text) => [text.milestone_id, text]),
  );
  const milestones = (milestonesResult.data ?? []).filter(inGame);
  const milestoneById = new Map(
    milestones.map((milestone) => [milestone.id, milestone]),
  );
  const storyMilestoneIds = new Set(
    milestones
      .filter(
        (milestone) =>
          categoryById.get(milestone.category_id)?.chapter_kind ===
          "main-story",
      )
      .map((milestone) => milestone.id),
  );
  const gameBattles = (battlesResult.data ?? []).filter(inGame);
  const battles = gameBattles.filter(
    (battle) =>
      battle.milestone_id !== null &&
      storyMilestoneIds.has(battle.milestone_id),
  );
  const milestoneIds = milestones.map((milestone) => milestone.id);
  const [
    opponentsResult,
    teams,
    membersResult,
    optionsResult,
    handoversResult,
    waysResult,
  ] = await Promise.all([
    tracking
      .from("mainline_opponents")
      .select(
        "id, game_id, name, opponent_role, primary_type_id, secondary_type_id, sprite_slug",
      )
      .in(
        "id",
        uniqueNumberIds(gameBattles.map((battle) => battle.opponent_id)),
      ),
    readOpponentTeams(supabase, {
      battleIds: battles.map((battle) => battle.battle_id),
      generationId,
      playId: null,
      versionGroupId,
    }),
    tracking
      .from("mainline_opponent_team_members")
      .select("ally_opponent_id, battle_id, game_id, level, species_id")
      .in(
        "battle_id",
        gameBattles.map((battle) => battle.battle_id),
      ),
    tracking
      .from("mainline_milestone_decision_options")
      .select("milestone_id, slug, pokemon_species_id, pokemon_form_id")
      .in("milestone_id", milestoneIds),
    tracking
      .from("mainline_milestone_pokemon_refs")
      .select("milestone_id, species_id, form_id")
      .in("milestone_id", milestoneIds),
    supabase
      .schema("reference")
      .from("encounter_ways")
      .select("id, slug")
      .in(
        "id",
        uniqueNumberIds(
          (unlocksResult.data ?? []).map((unlock) => unlock.encounter_way_id),
        ),
      ),
  ]);

  if (
    opponentsResult.error ||
    membersResult.error ||
    optionsResult.error ||
    handoversResult.error ||
    waysResult.error
  ) {
    throw new Error(loadError);
  }

  const opponentById = new Map(
    (opponentsResult.data ?? []).map((opponent) => [opponent.id, opponent]),
  );
  const battlesByMilestone = byMilestone(battles);
  const badgesByMilestone = byMilestone(badgesResult.data ?? []);
  const storyMilestones = milestones.flatMap(
    (milestone): StoryMatchupMilestone[] => {
      const own = battlesByMilestone.get(milestone.id);

      const category = categoryById.get(milestone.category_id);

      if (!own || !category) return [];

      const text = textByMilestone.get(milestone.id);

      return [
        {
          badge_refs: (badgesByMilestone.get(milestone.id) ?? []).map(
            (badge) => ({ type_id: badge.type_id }),
          ),
          category_id: milestone.category_id,
          category_name: category.name,
          completed_at: null,
          description: text ? text.description : milestone.description,
          is_completed: false,
          is_required_for_completion: milestone.is_required_for_completion,
          milestone_id: milestone.id,
          milestone_name: text?.name ?? milestone.name,
          opponent_refs: own.flatMap((battle) => {
            const opponent = opponentById.get(battle.opponent_id);

            if (!opponent) throw new Error(loadError);

            return [
              {
                battle_id: battle.battle_id,
                location_id: battle.location_id,
                name: opponent.name,
                notes: battle.notes,
                opponent_id: opponent.id,
                opponent_role: opponent.opponent_role,
                player_side: battle.player_side,
                primary_type_id: opponent.primary_type_id,
                secondary_type_id: opponent.secondary_type_id,
                sprite_slug: opponent.sprite_slug,
                team_size_limit: battle.team_size_limit,
              },
            ];
          }),
          sort_order: milestone.sort_order,
        },
      ];
    },
  );
  const wildByBattle = new Map<number, GameStoryWildPokemon[]>();

  for (const member of (membersResult.data ?? []).filter(inGame)) {
    const opponentId = gameBattles.find(
      (battle) => battle.battle_id === member.battle_id,
    )?.opponent_id;
    const role = opponentById.get(opponentId ?? 0)?.opponent_role;

    if (member.ally_opponent_id === null && wildOpponentRoles.has(role ?? "")) {
      wildByBattle.set(member.battle_id, [
        ...(wildByBattle.get(member.battle_id) ?? []),
        { level: member.level, speciesId: member.species_id },
      ]);
    }
  }

  const waySlugById = new Map(
    (waysResult.data ?? []).map((way) => [way.id, way.slug]),
  );
  const orderOf = (id: number) => scopeOrder.get(id) ?? Number.MAX_SAFE_INTEGER;

  return {
    isOpenWorld: versionGroupResult.data.is_open_world,
    pokemon: [
      ...(optionsResult.data ?? []).flatMap((option): GameStoryPokemon[] =>
        option.pokemon_species_id === null
          ? []
          : [
              {
                choiceKey: getStoryChoiceKey(option.milestone_id, option.slug),
                formId: option.pokemon_form_id,
                milestoneId: option.milestone_id,
                speciesId: option.pokemon_species_id,
              },
            ],
      ),
      ...(handoversResult.data ?? []).map((handover) => ({
        choiceKey: null,
        formId: handover.form_id,
        milestoneId: handover.milestone_id,
        speciesId: handover.species_id,
      })),
    ],
    rows: {
      ...teams,
      bossMovesBySlug,
      moveStylesBySlug,
      moveTimingsBySlug,
      opponentGameIdById: new Map(
        [...opponentById.values()].map((opponent) => [
          opponent.id,
          opponent.game_id,
        ]),
      ),
      orderedMilestones: orderPlayMilestones({
        categories: [...categoryById.values()].map((category) => ({
          category_id: category.id,
          category_sort_order: category.sort_order,
          content_scope_sort_order: orderOf(category.version_group_id),
        })),
        milestones: storyMilestones,
      }),
      snapshotsByMilestoneId: new Map(),
    },
    /* The game's own roadmap, then each expansion's, as Story orders them. */
    steps: getStoryStepsForGame(stepsResult.data ?? [], gameId)
      .filter(
        (step) =>
          step.milestone_id === null || milestoneById.has(step.milestone_id),
      )
      .toSorted(
        (left, right) =>
          orderOf(left.version_group_id) - orderOf(right.version_group_id) ||
          left.sort_order - right.sort_order,
      )
      .map((step) => {
        const milestone =
          step.milestone_id === null
            ? undefined
            : milestoneById.get(step.milestone_id);

        return {
          battleId: step.battle_id,
          isStory: milestone ? storyMilestoneIds.has(milestone.id) : false,
          locationId: step.location_id ?? milestone?.location_id ?? null,
          milestoneId: step.milestone_id,
          unlocks: (unlocksResult.data ?? [])
            .filter(
              (unlock) =>
                unlock.version_group_id === step.version_group_id &&
                unlock.sort_order === step.sort_order,
            )
            .map((unlock) => ({
              locationId: unlock.location_id,
              minimumLevel: unlock.minimum_level,
              speciesId: unlock.species_id,
              waySlug:
                unlock.encounter_way_id === null
                  ? null
                  : (waySlugById.get(unlock.encounter_way_id) ?? null),
            })),
          versionGroupId: step.version_group_id,
          wild: gameBattles
            .filter((battle) =>
              step.battle_id === null
                ? step.milestone_id !== null &&
                  battle.milestone_id === step.milestone_id
                : battle.battle_id === step.battle_id,
            )
            .flatMap((battle) => wildByBattle.get(battle.battle_id) ?? []),
        };
      }),
  };
};
