import type { PlayMomentContextEntries } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import {
  buildMomentMilestones,
  getMomentMilestoneFormIds,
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
import {
  getFormTypeSlugsByFormId,
  toTypeSlugById,
} from "@/modules/reference/features/pokemon/data/form-type-slugs";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { readFormTypeSource } from "@/modules/reference/features/pokemon/server/form-type-reader";
import { loadChunkedReferenceRows } from "@/modules/reference/reference-rows";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import { uniqueNumberIds } from "@/shared/utils/collections";

type StoryBattleRow = {
  battle_id: number | null;
  game_id: number | null;
  milestone_id: number | null;
  opponent_id: number | null;
  sort_order: number | null;
};

/*
 * Who a milestone's moment is about, from the game data: who you battled
 * there in this game (and, for one you met alone, its Pokémon), and the
 * art of the Pokémon on the choices. A picture only shows, so a failed read
 * leaves the milestones' own marks rather than failing the page.
 */
const readMomentMilestoneSources = async (
  supabase: ServerSupabaseClient,
  {
    battles,
    playIds,
  }: {
    battles: readonly StoryBattleRow[];
    playIds: string[];
  },
) => {
  const battleIds = uniqueNumberIds(battles.map((battle) => battle.battle_id));
  const opponentIds = uniqueNumberIds(
    battles.map((battle) => battle.opponent_id),
  );
  const [playsResult, opponentsResult, teamResult, decisionsResult] =
    await Promise.all([
      supabase
        .schema("gameplay")
        .from("mainline_plays")
        .select("id, game_id")
        .in("id", playIds),
      supabase
        .schema("tracking")
        .from("mainline_opponents")
        .select(
          "id, game_id, name, opponent_role, primary_type_id, sprite_slug",
        )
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
        .select("play_id, milestone_id, decision_option_id")
        .in("play_id", playIds),
    ]);
  const teamRows = (teamResult.data ?? []) as MomentOpponentTeamRow[];
  /* Only the choices a team here follows need their option's slug. */
  const teamDecisionIds = new Set(
    teamRows.map((row) => row.decision_milestone_id),
  );
  const decisions = (decisionsResult.data ?? []).filter((decision) =>
    teamDecisionIds.has(decision.milestone_id),
  );
  const optionIds = uniqueNumberIds(
    decisions.map((decision) => decision.decision_option_id),
  );
  const optionsResult = optionIds.length
    ? await supabase
        .schema("tracking")
        .from("mainline_milestone_decision_options")
        .select("id, milestone_id, slug")
        .in("id", optionIds)
    : null;
  const optionById = new Map(
    (optionsResult?.data ?? []).map((option) => [option.id, option] as const),
  );

  const opponentById = new Map(
    (opponentsResult.data ?? []).map(
      (opponent) => [opponent.id, opponent] as const,
    ),
  );
  const battlesByMilestoneId = new Map<number, StoryBattleRow[]>();

  for (const battle of battles) {
    if (battle.milestone_id === null) continue;

    const own = battlesByMilestoneId.get(battle.milestone_id);

    if (own) own.push(battle);
    else battlesByMilestoneId.set(battle.milestone_id, [battle]);
  }

  return {
    getChosenOptionSlugs: (playId: string) =>
      new Map(
        decisions.flatMap((decision) => {
          const option = optionById.get(decision.decision_option_id);

          return decision.play_id === playId && option
            ? [[option.milestone_id, option.slug] as const]
            : [];
        }),
      ),
    /* Who you battle for a milestone in one game, as its view names them. */
    getOpponentRefs: (milestoneId: number, gameId: number | null) =>
      (battlesByMilestoneId.get(milestoneId) ?? []).flatMap((battle) => {
        const opponent =
          battle.opponent_id === null
            ? undefined
            : opponentById.get(battle.opponent_id);

        return opponent &&
          (battle.game_id === null || battle.game_id === gameId)
          ? [
              {
                battle_id: battle.battle_id,
                name: opponent.name,
                opponent_id: opponent.id,
                opponent_role: opponent.opponent_role,
                primary_type_id: opponent.primary_type_id,
                sort_order: battle.sort_order,
                sprite_slug: opponent.sprite_slug,
              },
            ]
          : [];
      }),
    gameIdByPlayId: new Map(
      (playsResult.data ?? []).map((play) => [play.id, play.game_id] as const),
    ),
    opponentGameIdById: new Map(
      (opponentsResult.data ?? []).map(
        (opponent) => [opponent.id, opponent.game_id] as const,
      ),
    ),
    teamRows,
  };
};

/* One Play's moments, for what they need beyond the events themselves. */
export type PlayMomentContextRequest = {
  events: MainlinePlayTimelineEvent[];
  generationId: number | null;
  /* Milestones to read besides the events' own: Story's, recorded or not. */
  milestoneIds?: readonly number[];
  playId: string;
};

/*
 * What moment medallions and tips need beyond the events themselves: each
 * gym's (or Alola trial's) badge, who or what each milestone was about, and
 * the types of every form the moments name (read at the Play's generation),
 * so a Pokémon medallion's tip shows them all.
 *
 * Several Plays' moments are read together, by Play, and who you battled at
 * each milestone is read once per game rather than with the milestones,
 * whose view works a whole game's battles out again for every one of them:
 * Home with 44 Plays spent half its time there.
 */
export const readMainlinePlayMomentContexts = async (
  supabase: ServerSupabaseClient,
  requests: readonly PlayMomentContextRequest[],
): Promise<Map<string, PlayMomentContextEntries>> => {
  if (!requests.length) return new Map();

  const playIds = [...new Set(requests.map((request) => request.playId))];
  const milestoneIdsByRequest = requests.map(
    ({ events, milestoneIds = [] }) =>
      new Set(
        uniqueNumberIds([
          ...events.map((event) => event.milestone_id),
          ...milestoneIds,
        ]),
      ),
  );
  const milestoneIds = [
    ...new Set(milestoneIdsByRequest.flatMap((ids) => [...ids])),
  ];

  const [milestonesResult, typesResult] = await Promise.all([
    supabase
      .schema("views")
      .from("mainline_play_milestone_detail")
      .select(
        "play_id, milestone_id, milestone_name, milestone_slug, milestone_type_slug, milestone_type_name, version_group_id, location_name, badge_refs, decision_options, selected_decision_option_id, history_title",
      )
      .in("play_id", playIds)
      .in("milestone_id", milestoneIds.length ? milestoneIds : [-1]),
    /* Badges need the types even when no Pokémon is in the moments. */
    supabase.schema("reference").from("types").select("id, slug"),
  ]);

  if (milestonesResult.error || typesResult.error) {
    throw new Error("Unable to load the Play's moment details.");
  }

  const milestones = milestonesResult.data ?? [];
  const readMilestoneIds = uniqueNumberIds(
    milestones.map((milestone) => milestone.milestone_id),
  );
  const battlesResult = readMilestoneIds.length
    ? await supabase
        .schema("views")
        .from("mainline_story_battles")
        .select("battle_id, game_id, milestone_id, opponent_id, sort_order")
        /* Named so only these games' battles are worked out. */
        .in(
          "version_group_id",
          uniqueNumberIds(
            milestones.map((milestone) => milestone.version_group_id),
          ),
        )
        .in("milestone_id", readMilestoneIds)
    : null;
  const sources = milestones.length
    ? await readMomentMilestoneSources(supabase, {
        battles: battlesResult?.data ?? [],
        playIds,
      }).catch(() => null)
    : null;
  /* Each Play's own milestones, teams and forms, out of what came back. */
  const plays = requests.map((request, index) => {
    const gameId = sources?.gameIdByPlayId.get(request.playId) ?? null;
    const battleIds = new Set<number | null>();
    const own = milestones.flatMap((milestone) => {
      const { milestone_id: milestoneId, play_id: playId } = milestone;

      if (
        playId !== request.playId ||
        milestoneId === null ||
        !milestoneIdsByRequest[index].has(milestoneId)
      ) {
        return [];
      }

      const opponentRefs = sources?.getOpponentRefs(milestoneId, gameId) ?? [];

      for (const ref of opponentRefs) battleIds.add(ref.battle_id);

      return [{ ...milestone, opponent_refs: opponentRefs }];
    });
    const teamRows = (sources?.teamRows ?? []).filter((row) =>
      battleIds.has(row.battle_id),
    );
    const milestoneFormIds = getMomentMilestoneFormIds(own, teamRows);

    return {
      formIds: uniqueNumberIds([
        ...getMainlineTimelinePokemonFormIds(request.events),
        ...milestoneFormIds,
      ]),
      gameId,
      milestoneFormIds,
      milestones: own,
      request,
      teamRows,
    };
  });
  const milestoneFormIds = uniqueNumberIds(
    plays.flatMap((play) => play.milestoneFormIds),
  );
  const [typeSource, forms] = await Promise.all([
    readFormTypeSource(
      supabase,
      plays.flatMap((play) => play.formIds),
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
  const formById = new Map(forms.map((form) => [form.id, form]));

  return new Map(
    plays.map(({ formIds, gameId, milestones: own, request, teamRows }) => {
      const typeSlugsByFormId = new Map(
        Object.entries(
          getFormTypeSlugsByFormId(typeSource, formIds, request.generationId),
        ).map(([formId, typeSlugs]) => [Number(formId), typeSlugs] as const),
      );

      return [
        request.playId,
        {
          badgeByMilestoneId: own.flatMap(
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
          ),
          milestoneById: buildMomentMilestones({
            chosenOptionSlugByMilestoneId:
              sources?.getChosenOptionSlugs(request.playId) ?? new Map(),
            formById,
            gameId,
            /* As the Play's game words it, where the two games of a pair differ. */
            historyTitleByMilestoneId: new Map(
              own.flatMap((milestone) =>
                milestone.milestone_id !== null && milestone.history_title
                  ? [[milestone.milestone_id, milestone.history_title] as const]
                  : [],
              ),
            ),
            milestones: own,
            opponentGameIdById: sources?.opponentGameIdById ?? new Map(),
            teamRows,
            typeSlugById,
            typeSlugsByFormId,
          }),
          trophyMilestoneIds: own.flatMap((milestone) =>
            milestone.milestone_id !== null &&
            isTrophyMilestone(milestone.milestone_type_slug)
              ? [milestone.milestone_id]
              : [],
          ),
          typeSlugsByFormId: [...typeSlugsByFormId].map(
            ([formId, typeSlugs]): [number, PokemonTypeSlug[]] => [
              formId,
              [...typeSlugs],
            ],
          ),
        },
      ];
    }),
  );
};

/* The same, for one Play. */
export const readMainlinePlayMomentContext = async (
  supabase: ServerSupabaseClient,
  request: PlayMomentContextRequest,
): Promise<PlayMomentContextEntries> => {
  const contexts = await readMainlinePlayMomentContexts(supabase, [request]);

  /* Every Play asked for has an answer, empty or not. */
  return contexts.get(request.playId)!;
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
