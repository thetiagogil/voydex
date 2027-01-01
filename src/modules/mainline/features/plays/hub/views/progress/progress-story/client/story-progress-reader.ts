import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import { readMainlinePlayMilestoneSubjects } from "@/modules/mainline/features/plays/shared/client/play-moment-context-reader";
import { readMainlinePlayMilestoneTimelineSnapshots } from "@/modules/mainline/features/plays/shared/client/play-timeline-reader";
import { loadChunkedReferenceRows } from "@/modules/reference/reference-rows";
import { uniqueNumberIds } from "@/shared/utils/collections";

import { getMilestoneBadgeTypeId } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import { getPlayTeamSnapshotFormIds } from "@/modules/mainline/features/plays/shared/data/play-team-snapshot";
import { readFormTypeSlugs } from "@/modules/reference/features/pokemon/server/form-type-reader";
import { getStoryStepsForGame } from "../data/story-route-model";
import {
  getStoryDecisionFormIds,
  groupStoryPlacePokemon,
  type StoryPlaceEncounterRow,
} from "../data/story-place-pokemon";
import type {
  MainlinePlayProgressStoryData,
  StoryPlacePokemonSource,
} from "../types";

type PlaceEncounterRow = {
  condition: string | null;
  encounter_ways: { name: string; slug: string; sort_order: number } | null;
  form_id: number;
  game_id: number | null;
  giver: string | null;
  held_item: { name: string } | null;
  level_max: number | null;
  level_min: number | null;
  location_id: number;
  nickname: string | null;
  pokemon_forms: { name: string; slug: string } | null;
  price: string | null;
  trade_for: { id: number; name: string; slug: string } | null;
  version_group_id: number;
};

/*
 * The Pokémon found at every place on the roadmap and at every milestone's
 * place, read with the Story so a place opens with them at once: the Play's
 * own game only (a Red Play never lists Blue's), grouped by how you meet
 * them, levels included, and who hands over the ones handed over (#322).
 * A one-off Pokémon a Story choice offers is left off: its choice shows it.
 */
const readStoryPlacePokemon = async (
  supabase: ServerSupabaseClient,
  gameId: number | null,
  generationId: number | null,
  versionGroupIds: number[],
  locationIds: number[],
  decisionFormIds: ReadonlyMap<number, ReadonlySet<number>>,
): Promise<StoryPlacePokemonSource[]> => {
  if (!locationIds.length || !versionGroupIds.length) {
    return [];
  }

  const rows = await loadChunkedReferenceRows<PlaceEncounterRow>(
    locationIds,
    (ids, from, to) =>
      supabase
        .schema("reference")
        .from("pokemon_encounters")
        .select(
          "condition, form_id, game_id, giver, level_min, level_max, location_id, nickname, price, version_group_id, pokemon_forms!form_id(name, slug), trade_for:pokemon_forms!trade_for_form_id(id, name, slug), held_item:items(name), encounter_ways(name, slug, sort_order)",
        )
        .in("location_id", ids)
        .in("version_group_id", versionGroupIds)
        /* Species order, as a place lists them; the id keeps paging stable. */
        .order("species_id", { ascending: true })
        .order("form_id", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to),
    "Unable to load the Pokémon found on the Story's way.",
  );
  const typeSlugsByFormId = await readFormTypeSlugs(
    supabase,
    rows.flatMap((row) => [row.form_id, row.trade_for?.id ?? null]),
    generationId,
  );
  const byPlace = new Map<
    string,
    { location: number; rows: StoryPlaceEncounterRow[]; versionGroup: number }
  >();

  for (const row of rows) {
    if (
      !row.pokemon_forms ||
      !row.encounter_ways ||
      (row.game_id !== null && row.game_id !== gameId)
    ) {
      continue;
    }

    const key = `${row.version_group_id}/${row.location_id}`;
    const place = byPlace.get(key) ?? {
      location: row.location_id,
      rows: [],
      versionGroup: row.version_group_id,
    };

    byPlace.set(key, place);
    place.rows.push({
      formId: row.form_id,
      formName: row.pokemon_forms.name,
      formSlug: row.pokemon_forms.slug,
      handover: {
        condition: row.condition,
        giver: row.giver,
        heldItem: row.held_item?.name ?? null,
        nickname: row.nickname,
        price: row.price,
        tradeFor: row.trade_for
          ? {
              name: row.trade_for.name,
              slug: row.trade_for.slug,
              typeSlugs: typeSlugsByFormId[row.trade_for.id] ?? [],
            }
          : null,
      },
      levelMax: row.level_max ?? row.level_min ?? null,
      levelMin: row.level_min ?? row.level_max ?? null,
      typeSlugs: typeSlugsByFormId[row.form_id] ?? [],
      wayName: row.encounter_ways.name,
      waySlug: row.encounter_ways.slug,
      waySortOrder: row.encounter_ways.sort_order,
    });
  }

  return [...byPlace.values()].map((place) => ({
    groups: groupStoryPlacePokemon(
      place.rows,
      decisionFormIds.get(place.versionGroup),
    ),
    location_id: place.location,
    version_group_id: place.versionGroup,
  }));
};

const getDecisionPokemonFormIds = (
  milestones: MainlinePlayProgressStoryData["milestones"],
) => {
  const formIds = milestones.flatMap((milestone) => {
    if (!Array.isArray(milestone.decision_options)) {
      return [];
    }

    return milestone.decision_options.flatMap((option) => {
      if (
        !option ||
        typeof option !== "object" ||
        Array.isArray(option) ||
        typeof option.pokemon_form_id !== "number"
      ) {
        return [];
      }

      return [option.pokemon_form_id];
    });
  });

  return [...new Set(formIds)];
};

/*
 * Story's read: the Play's categories and milestones, its game's roadmap
 * (places and milestones in the walkthrough's order), the places ticked as
 * passed, the team snapshots
 * recorded with them, the decision Pokémon's art, every Pokémon's types as
 * the Play's game has them, and the badge types, so a gym badge (or Alola
 * trial) wears its type on the stamp card and in its row.
 */
export const readMainlinePlayStoryProgress = async (
  supabase: ServerSupabaseClient,
  playId: string,
  generationId: number | null,
): Promise<MainlinePlayProgressStoryData> => {
  const [
    categoriesResult,
    milestonesResult,
    snapshotEvents,
    playResult,
    passedResult,
  ] = await Promise.all([
    supabase
      .schema("views")
      .from("mainline_play_milestone_category_summary")
      .select(
        "category_id, category_name, category_slug, category_sort_order, chapter_kind, completed_required_milestone_count, content_scope_sort_order, is_open_world, milestone_count, plays_in_any_order, required_milestone_count, version_group_id, version_group_name",
      )
      .eq("play_id", playId)
      .order("content_scope_sort_order", { ascending: true })
      .order("category_sort_order", { ascending: true }),
    supabase
      .schema("views")
      .from("mainline_play_milestone_detail")
      .select(
        "badge_refs, category_id, category_name, category_slug, completed_at, completion_event_id, completion_event_team_snapshot_count, decision_options, description, is_completed, is_required_for_completion, location_id, location_name, milestone_id, milestone_name, milestone_type_name, milestone_type_slug, pokemon_refs, prerequisites, progress_notes, selected_decision_option_id, selected_decision_option_label, snapshot_policy_slug, sort_order, version_group_id",
      )
      .eq("play_id", playId)
      .order("category_sort_order", { ascending: true })
      .order("sort_order", { ascending: true }),
    readMainlinePlayMilestoneTimelineSnapshots(supabase, playId),
    supabase
      .schema("gameplay")
      .from("mainline_plays")
      .select("game_id")
      .eq("id", playId)
      .maybeSingle(),
    /* The places ticked as passed (#725). */
    supabase
      .schema("gameplay")
      .from("mainline_play_roadmap_step_progress")
      .select("roadmap_step_id")
      .eq("play_id", playId),
  ]);

  if (
    categoriesResult.error ||
    milestonesResult.error ||
    playResult.error ||
    passedResult.error
  ) {
    throw new Error("Unable to load Mainline Story progress.");
  }

  const milestones = milestonesResult.data ?? [];
  const versionGroupIds = uniqueNumberIds(
    (categoriesResult.data ?? []).map((category) => category.version_group_id),
  );
  const decisionFormIds = getDecisionPokemonFormIds(milestones);
  const badgeTypeIds = uniqueNumberIds(
    milestones.map((milestone) =>
      getMilestoneBadgeTypeId(milestone.badge_refs),
    ),
  );
  const [
    decisionFormsResult,
    badgeTypesResult,
    stepsResult,
    stepNotesResult,
    formTypeSlugs,
  ] = await Promise.all([
    decisionFormIds.length
      ? supabase
          .schema("reference")
          .from("pokemon_forms")
          .select("id, slug")
          .in("id", decisionFormIds)
      : { data: [], error: null },
    badgeTypeIds.length
      ? supabase
          .schema("reference")
          .from("types")
          .select("id, slug")
          .in("id", badgeTypeIds)
      : { data: [], error: null },
    versionGroupIds.length
      ? supabase
          .schema("tracking")
          .from("mainline_roadmap_steps")
          .select(
            "battle_id, game_id, id, location_id, milestone_id, note, sort_order, version_group_id",
          )
          .in("version_group_id", versionGroupIds)
          .order("sort_order", { ascending: true })
      : { data: [], error: null },
    /* Shared steps' notes as each game has them, where the games differ. */
    versionGroupIds.length
      ? supabase
          .schema("tracking")
          .from("mainline_roadmap_step_game_notes")
          .select("game_id, note, sort_order, version_group_id")
          .in("version_group_id", versionGroupIds)
      : { data: [], error: null },
    /* The snapshots' and the choices' Pokémon, as the Play's game has them. */
    readFormTypeSlugs(
      supabase,
      [
        ...snapshotEvents.flatMap((event) =>
          getPlayTeamSnapshotFormIds(event.team_snapshots),
        ),
        ...decisionFormIds,
      ],
      generationId,
    ),
  ]);

  if (decisionFormsResult.error) {
    throw new Error("Unable to load Mainline Story decision images.");
  }

  if (badgeTypesResult.error) {
    throw new Error("Unable to load Mainline Story badge types.");
  }

  if (stepsResult.error || stepNotesResult.error) {
    throw new Error("Unable to load Mainline Story roadmap.");
  }

  const gameId = playResult.data?.game_id ?? null;
  const steps = getStoryStepsForGame(
    stepsResult.data ?? [],
    gameId,
    stepNotesResult.data ?? [],
  );
  const locationIds = uniqueNumberIds(steps.map((step) => step.location_id));
  /* A milestone's place too, for the Pokémon handed over there. */
  const pokemonLocationIds = uniqueNumberIds([
    ...locationIds,
    ...milestones.map((milestone) => milestone.location_id),
  ]);
  const [locationsResult, placePokemon, subjects] = await Promise.all([
    /* A milestone's place too: its slug puts it on the map. */
    pokemonLocationIds.length
      ? supabase
          .schema("reference")
          .from("locations")
          .select("id, name, slug")
          .in("id", pokemonLocationIds)
      : { data: [], error: null },
    readStoryPlacePokemon(
      supabase,
      gameId,
      generationId,
      versionGroupIds,
      pokemonLocationIds,
      getStoryDecisionFormIds(milestones),
    ),
    readMainlinePlayMilestoneSubjects(supabase, {
      generationId,
      milestoneIds: uniqueNumberIds(
        milestones.map((milestone) => milestone.milestone_id),
      ),
      playId,
    }),
  ]);

  if (locationsResult.error) {
    throw new Error("Unable to load Mainline Story places.");
  }

  const locationNameById = new Map(
    (locationsResult.data ?? []).map((location) => [
      location.id,
      location.name,
    ]),
  );

  return {
    badgeTypes: badgeTypesResult.data ?? [],
    categories: categoriesResult.data ?? [],
    decisionForms: decisionFormsResult.data ?? [],
    formTypeSlugs,
    milestones,
    passedStepIds: (passedResult.data ?? []).map(
      (progress) => progress.roadmap_step_id,
    ),
    placePokemon,
    placeSlugs: (locationsResult.data ?? []).map((location) => [
      location.id,
      location.slug,
    ]),
    snapshotEvents,
    steps: steps.map((step) => ({
      ...step,
      location_name:
        step.location_id === null
          ? null
          : (locationNameById.get(step.location_id) ?? null),
    })),
    subjects,
  };
};
