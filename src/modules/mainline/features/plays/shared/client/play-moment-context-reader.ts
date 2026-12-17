import type { PlayMomentContextEntries } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import {
  buildMomentMilestones,
  getMomentMilestoneFormIds,
  getMomentMilestoneRefIds,
  getMomentMilestoneSubject,
  type MomentMilestoneSubject,
  type MomentOpponentTeamRow,
} from "@/modules/mainline/features/plays/shared/data/play-moment-milestones";
import { getMainlineTimelinePokemonFormIds } from "@/modules/mainline/features/plays/shared/data/play-timeline-mappers";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";
import { isTrophyMilestone } from "@/modules/mainline/features/plays/shared/utils/milestone-icon";
import {
  getMilestoneBadge,
  getTypedStampKind,
  type MilestoneBadge,
} from "@/modules/mainline/features/plays/shared/data/play-stamps";
import { toTypeSlugById } from "@/modules/reference/features/pokemon/data/form-type-slugs";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { readFormTypeSlugs } from "@/modules/reference/features/pokemon/server/form-type-reader";
import { loadChunkedReferenceRows } from "@/modules/reference/reference-rows";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import { uniqueNumberIds } from "@/shared/utils/collections";

/*
 * Who a milestone's moment is about, from the game data: who you battled
 * there in this game (and, for one you met alone, its Pokémon), and the
 * art of the Pokémon on the choices. A picture only shows, so a failed read
 * leaves the milestones' own marks rather than failing the page.
 */
const readMomentMilestoneSources = async (
  supabase: ServerSupabaseClient,
  {
    battleIds,
    milestoneIds,
    opponentIds,
    playId,
  }: {
    battleIds: number[];
    milestoneIds: number[];
    opponentIds: number[];
    playId: string;
  },
) => {
  const [
    playResult,
    opponentsResult,
    teamResult,
    decisionsResult,
    titlesResult,
  ] = await Promise.all([
    supabase
      .schema("gameplay")
      .from("mainline_plays")
      .select("game_id")
      .eq("id", playId)
      .maybeSingle(),
    supabase
      .schema("tracking")
      .from("mainline_opponents")
      .select("id, game_id")
      .in("id", opponentIds.length ? opponentIds : [-1]),
    supabase
      .schema("tracking")
      .from("mainline_opponent_team_members")
      .select(
        "battle_id, ally_opponent_id, game_id, decision_milestone_id, decision_option_slug, slot, form_id",
      )
      .in("battle_id", battleIds.length ? battleIds : [-1]),
    supabase
      .schema("gameplay")
      .from("mainline_play_milestone_decisions")
      .select("milestone_id, decision_option_id")
      .eq("play_id", playId),
    /* As the Play's game words it, where the two games of a pair differ. */
    supabase
      .schema("views")
      .from("mainline_play_milestone_detail")
      .select("milestone_id, history_title")
      .eq("play_id", playId)
      .in("milestone_id", milestoneIds.length ? milestoneIds : [-1]),
  ]);
  const teamRows = (teamResult.data ?? []) as MomentOpponentTeamRow[];
  const decisions = decisionsResult.data ?? [];
  /* Only the choices a team here follows need their option's slug. */
  const teamDecisionIds = new Set(
    teamRows.map((row) => row.decision_milestone_id),
  );
  const optionIds = decisions.flatMap((decision) =>
    teamDecisionIds.has(decision.milestone_id)
      ? [decision.decision_option_id]
      : [],
  );
  const optionsResult = optionIds.length
    ? await supabase
        .schema("tracking")
        .from("mainline_milestone_decision_options")
        .select("id, milestone_id, slug")
        .in("id", optionIds)
    : null;

  return {
    chosenOptionSlugByMilestoneId: new Map(
      (optionsResult?.data ?? []).map(
        (option) => [option.milestone_id, option.slug] as const,
      ),
    ),
    gameId: playResult.data?.game_id ?? null,
    historyTitleByMilestoneId: new Map(
      (titlesResult.data ?? []).flatMap((milestone) =>
        milestone.milestone_id !== null && milestone.history_title
          ? [[milestone.milestone_id, milestone.history_title] as const]
          : [],
      ),
    ),
    opponentGameIdById: new Map(
      (opponentsResult.data ?? []).map(
        (opponent) => [opponent.id, opponent.game_id] as const,
      ),
    ),
    teamRows,
  };
};

/*
 * What moment medallions and tips need beyond the events themselves: each
 * gym's (or Alola trial's) badge, who or what each milestone was about, and
 * the types of every form the moments name (read at the Play's generation),
 * so a Pokémon medallion's tip shows them all.
 */
export const readMainlinePlayMomentContext = async (
  supabase: ServerSupabaseClient,
  {
    events,
    generationId,
    milestoneIds: otherMilestoneIds = [],
    playId,
  }: {
    events: MainlinePlayTimelineEvent[];
    generationId: number | null;
    /* Milestones to read besides the events' own: Story's, recorded or not. */
    milestoneIds?: readonly number[];
    playId: string;
  },
): Promise<PlayMomentContextEntries> => {
  const milestoneIds = uniqueNumberIds([
    ...events.map((event) => event.milestone_id),
    ...otherMilestoneIds,
  ]);
  const eventFormIds = getMainlineTimelinePokemonFormIds(events);

  const [milestonesResult, typesResult] = await Promise.all([
    supabase
      .schema("views")
      .from("mainline_play_milestone_detail")
      .select(
        "milestone_id, milestone_name, milestone_slug, milestone_type_slug, milestone_type_name, location_name, badge_refs, opponent_refs, decision_options, selected_decision_option_id",
      )
      .eq("play_id", playId)
      .in("milestone_id", milestoneIds.length ? milestoneIds : [-1]),
    /* Badges need the types even when no Pokémon is in the moments. */
    supabase.schema("reference").from("types").select("id, slug"),
  ]);

  if (milestonesResult.error || typesResult.error) {
    throw new Error("Unable to load the Play's moment details.");
  }

  const milestones = milestonesResult.data ?? [];
  const sources = milestones.length
    ? await readMomentMilestoneSources(supabase, {
        battleIds: getMomentMilestoneRefIds(milestones, "battle_id"),
        milestoneIds,
        opponentIds: getMomentMilestoneRefIds(milestones, "opponent_id"),
        playId,
      }).catch(() => null)
    : null;
  const milestoneFormIds = getMomentMilestoneFormIds(
    milestones,
    sources?.teamRows ?? [],
  );
  const [typeSlugsByFormId, forms] = await Promise.all([
    readFormTypeSlugs(
      supabase,
      [...eventFormIds, ...milestoneFormIds],
      generationId,
    ),
    milestoneFormIds.length
      ? loadChunkedReferenceRows<{
          id: number;
          name: string;
          slug: string | null;
        }>(
          milestoneFormIds,
          (ids, from, to) =>
            supabase
              .schema("reference")
              .from("pokemon_forms")
              .select("id, name, slug")
              .in("id", ids)
              .order("id")
              .range(from, to),
          "Unable to load the milestones' Pokémon.",
        ).catch(() => [])
      : Promise.resolve([]),
  ]);

  const typeSlugById = toTypeSlugById(typesResult.data ?? []);
  const typeSlugsByFormIdMap = new Map(
    Object.entries(typeSlugsByFormId).map(
      ([formId, typeSlugs]) => [Number(formId), typeSlugs] as const,
    ),
  );
  const badgeByMilestoneId = milestones.flatMap(
    (milestone): [number, MilestoneBadge][] => {
      const badge = getMilestoneBadge({
        badgeRefs: milestone.badge_refs,
        milestoneTypeSlug: milestone.milestone_type_slug,
        typeSlugById,
      });

      return getTypedStampKind(milestone.milestone_type_slug, true) &&
        milestone.milestone_id !== null &&
        badge
        ? [[milestone.milestone_id, badge]]
        : [];
    },
  );
  return {
    badgeByMilestoneId,
    milestoneById: buildMomentMilestones({
      chosenOptionSlugByMilestoneId:
        sources?.chosenOptionSlugByMilestoneId ?? new Map(),
      formById: new Map(forms.map((form) => [form.id, form])),
      gameId: sources?.gameId ?? null,
      historyTitleByMilestoneId:
        sources?.historyTitleByMilestoneId ?? new Map(),
      milestones,
      opponentGameIdById: sources?.opponentGameIdById ?? new Map(),
      teamRows: sources?.teamRows ?? [],
      typeSlugById,
      typeSlugsByFormId: typeSlugsByFormIdMap,
    }),
    trophyMilestoneIds: milestones.flatMap((milestone) =>
      milestone.milestone_id !== null &&
      isTrophyMilestone(milestone.milestone_type_slug)
        ? [milestone.milestone_id]
        : [],
    ),
    typeSlugsByFormId: [...typeSlugsByFormIdMap].map(
      ([formId, typeSlugs]): [number, PokemonTypeSlug[]] => [
        formId,
        [...typeSlugs],
      ],
    ),
  };
};

/*
 * Who or what each of these milestones is about, recorded or not, picked as
 * History picks it, so Story's medallions wear the same pictures. A picture
 * only shows: a failed read leaves the milestones' own marks.
 */
export const readMainlinePlayMilestoneSubjects = async (
  supabase: ServerSupabaseClient,
  {
    generationId,
    milestoneIds,
    playId,
  }: {
    generationId: number | null;
    milestoneIds: readonly number[];
    playId: string;
  },
): Promise<[number, MomentMilestoneSubject][]> => {
  if (!milestoneIds.length) {
    return [];
  }

  const context = await readMainlinePlayMomentContext(supabase, {
    events: [],
    generationId,
    milestoneIds,
    playId,
  }).catch(() => null);

  return (context?.milestoneById ?? []).flatMap(([milestoneId, milestone]) => {
    const subject = getMomentMilestoneSubject(milestone);

    return subject
      ? [[milestoneId, subject] as [number, MomentMilestoneSubject]]
      : [];
  });
};
