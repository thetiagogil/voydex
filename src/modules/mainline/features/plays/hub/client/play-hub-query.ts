import { readLocalClaims } from "@/platform/local-db/local-claims";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import {
  buildMainlinePlayAddPokemonData,
  buildMainlinePlayOverviewData,
  getMainlinePlayOverviewPartnerFormIds,
  getMainlinePlayVersionGroupIds,
  buildMainlinePlayShellData,
  buildMainlinePlayTeamRosterData,
  buildMainlinePlayTeamPlanData,
} from "@/modules/mainline/features/plays/hub/data/play-hub-mappers";
import {
  readMainlinePlayOverviewMilestoneRows,
  readMainlinePlayOverview,
} from "@/modules/mainline/features/plays/hub/views/overview/client/play-overview-reader";
import {
  readMainlinePlayCatchForms,
  readMainlinePlayCountedPokedexCount,
  readMainlinePlayLatestCatchRows,
} from "@/modules/mainline/features/plays/hub/views/overview/client/play-overview-catches-reader";
import {
  buildOverviewLatestCatches,
  getLatestCatchForms,
  pickLatestCatchRows,
} from "@/modules/mainline/features/plays/hub/views/overview/data/latest-catches-mapper";
import { readMainlinePlayOverviewPartnerRows } from "@/modules/mainline/features/plays/hub/views/overview/client/play-overview-partner-reader";
import { readMainlinePlayOverviewTeamRows } from "@/modules/mainline/features/plays/hub/views/overview/client/play-overview-team-reader";
import { defaultPlayTracking } from "@/config/play-tracking";
import { readPlayTracking } from "@/modules/mainline/features/plays/hub/client/play-tracking-reader";
import { readMainlinePlayCollectiblesAvailability } from "@/modules/mainline/features/plays/hub/client/play-collectibles-availability-reader";
import { readMainlinePlayTeamRows } from "@/modules/mainline/features/plays/hub/client/play-team-reader";
import {
  readMainlinePlayGameContext,
  readMainlinePlayRuleRows,
  readMainlinePlaySummary,
  readMainlinePlayTagNames,
  readPlayHeaderEditing,
} from "@/modules/mainline/features/plays/hub/client/play-hub-context-reader";
import type {
  MainlinePlayAddPokemonData,
  MainlinePlayOverviewData,
  MainlinePlayTeamRows,
  MainlinePlayShellData,
  MainlinePlayTeamRosterData,
  MainlinePlayHistoryData,
  MainlinePlayTeamPlanData,
  MainlinePlayTeamPlanRows,
  PlayHeaderEditing,
} from "@/modules/mainline/features/plays/hub/types";
import { readMainlinePlayMomentContext } from "@/modules/mainline/features/plays/shared/client/play-moment-context-reader";
import {
  readMainlinePlayPokemonMoments,
  readMainlinePlayTimeline,
  readMainlinePlayTimelinePreview,
} from "@/modules/mainline/features/plays/shared/client/play-timeline-reader";
import {
  readMainlinePlayFollowablePlans,
  readMainlinePlayOtherVersionExclusives,
  readMainlinePlayTeamPlanRows,
} from "@/modules/mainline/features/plays/hub/views/team/client/team-plan-reader";
import { readMainlinePlayTeamPlanGuide } from "@/modules/mainline/features/plays/hub/views/team/client/team-plan-guide-reader";
import { emptyRuleCheckContext } from "@/modules/mainline/features/plays/shared/data/rule-checks";
import { readPlayRuleCheckContext } from "@/modules/mainline/features/plays/hub/views/team/team-roster/client/rule-check-reader";
import { resolveGameMechanics } from "@/modules/reference/features/games/domain/game-mechanics";
import { hasAnyBattleMechanic } from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { readBattleReference } from "@/modules/reference/features/pokemon/server/battle-form-reader";
import { uniqueNumberIds } from "@/shared/utils/collections";
import { buildMainlinePlayTeamAnalysisData } from "@/modules/mainline/features/plays/hub/views/team/team-analysis/data/team-analysis-mapper";
import {
  readMainlinePlayLevelCap,
  readMainlinePlayStoryMatchupRows,
} from "@/modules/mainline/features/plays/hub/views/progress/progress-story/client/story-matchups-reader";
import { readMainlinePlayTeamAnalysisRows } from "@/modules/mainline/features/plays/hub/views/team/team-analysis/client/team-analysis-reader";
import type { MainlinePlayTeamAnalysisData } from "@/modules/mainline/features/plays/hub/views/team/team-analysis/types";
import { readMainlinePlayStoryProgress } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/client/story-progress-reader";
import {
  buildPlayStoryMatchups,
  type StoryMatchupsModel,
} from "@/modules/mainline/features/plays/hub/views/progress/progress-story/data/story-matchups-model";
import {
  buildStoryProgressModel,
  findStoryMilestone,
} from "@/modules/mainline/features/plays/hub/views/progress/progress-story/data/story-progress-model";
import type { MainlinePlayProgressStoryData } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/types";
import { readMainlinePlayPokedexProgress } from "@/modules/mainline/features/plays/hub/views/progress/progress-pokedex/client/pokedex-progress-reader";
import type { MainlinePlayProgressPokedexData } from "@/modules/mainline/features/plays/hub/views/progress/progress-pokedex/types";
import { readMainlinePlayCollectiblesProgress } from "@/modules/mainline/features/plays/hub/views/progress/progress-collectibles/client/collectibles-progress-reader";
import type { MainlinePlayProgressCollectiblesData } from "@/modules/mainline/features/plays/hub/views/progress/progress-collectibles/types";
import { readMainlinePlaySettings } from "@/modules/mainline/features/plays/hub/views/settings/client/play-settings-reader";
import type { MainlinePlaySettingsData } from "@/modules/mainline/features/plays/hub/views/settings/types";
import { isUuid } from "@/shared/utils/identifiers";

const getMainlinePlayRequestContext = async (playId: string) => {
  if (!isUuid(playId)) {
    return null;
  }

  const supabase = await getLocalQueryClient();
  const claimsResult = await readLocalClaims(supabase);
  const userId = claimsResult?.data?.claims?.sub;

  if (!userId) {
    throw new Error("Unable to load play for the current account.");
  }

  const play = await readMainlinePlaySummary(supabase, userId, playId);

  if (!play) {
    return null;
  }

  return { play, supabase, userId };
};

/* What the Play tracks, once per request: the tabs and the Progress pages share it. */
export const getMainlinePlayTracking = async (playId: string) => {
  const context = await getMainlinePlayRequestContext(playId);

  return context
    ? readPlayTracking(context.supabase, playId)
    : defaultPlayTracking;
};

/* The team and reserve, once per request: the head's rule count and the Roster share them. */
const getMainlinePlayTeamRows = async (playId: string) => {
  const context = await getMainlinePlayRequestContext(playId);

  return context
    ? readMainlinePlayTeamRows(
        context.supabase,
        playId,
        context.play.generation_id,
        context.play.version_group_id,
      )
    : null;
};

/* What the Play's rules check, once per request, as for the team rows. */
const getMainlinePlayRuleChecks = async (playId: string) => {
  const context = await getMainlinePlayRequestContext(playId);

  return context
    ? readPlayRuleCheckContext(context.supabase, context.play, context.userId, {
        readLevelCap: () =>
          readMainlinePlayLevelCap(context.supabase, {
            ...context.play,
            play_id: playId,
          }),
      })
    : emptyRuleCheckContext;
};

export const getMainlinePlayShellData = async (
  playId: string,
): Promise<MainlinePlayShellData | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  const [
    collectiblesAvailable,
    gameContext,
    ruleRows,
    tags,
    ruleChecks,
    tracking,
  ] = await Promise.all([
    readMainlinePlayCollectiblesAvailability(context.supabase, playId),
    readMainlinePlayGameContext(context.supabase, context.play.game_id),
    readMainlinePlayRuleRows(context.supabase, playId),
    readMainlinePlayTagNames(context.supabase, playId),
    getMainlinePlayRuleChecks(playId),
    getMainlinePlayTracking(playId),
  ]);
  /* The team is only read when a rule could be broken. */
  const teamRows = ruleChecks.rules.length
    ? await getMainlinePlayTeamRows(playId)
    : null;

  return buildMainlinePlayShellData({
    collectiblesAvailable,
    gameContext,
    play: context.play,
    ruleChecks,
    ruleRows,
    tags,
    teamRows,
    tracking,
  });
};

/* The statuses and trainer names the Play head's tap-to-edit dialogs offer. */
export const getPlayHeaderEditing = async (
  playId: string,
): Promise<PlayHeaderEditing | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  return context
    ? readPlayHeaderEditing(context.supabase, {
        currentTrainerName: context.play.trainer_name,
        playId,
        userId: context.userId,
      })
    : null;
};

export const getMainlinePlayOverviewData = async (
  playId: string,
): Promise<MainlinePlayOverviewData | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  const [overview, teamPreviewRows, milestoneRows, timelinePreview, catchRows] =
    await Promise.all([
      readMainlinePlayOverview(context.supabase, context.userId, playId),
      readMainlinePlayOverviewTeamRows(
        context.supabase,
        playId,
        context.play.generation_id,
      ),
      readMainlinePlayOverviewMilestoneRows(context.supabase, playId),
      readMainlinePlayTimelinePreview(context.supabase, playId, 8),
      readMainlinePlayLatestCatchRows(context.supabase, playId),
    ]);

  const latestCatchRows = pickLatestCatchRows(catchRows);
  const catchFormBySpeciesId = getLatestCatchForms(
    latestCatchRows,
    await readMainlinePlayCatchForms(
      context.supabase,
      latestCatchRows.flatMap((row) =>
        row.species_id === null ? [] : [row.species_id],
      ),
    ),
  );
  const catchFormIds = [...catchFormBySpeciesId.values()].map(
    (form) => form.id,
  );
  const partnerFormIds = getMainlinePlayOverviewPartnerFormIds({
    milestoneRows,
    overview,
    play: context.play,
  });
  /* The same read gives a caught Pokémon its type, for the tint behind it. */
  const [partnerRows, catchFormRows, countedPokedexCount] = await Promise.all([
    partnerFormIds.length
      ? readMainlinePlayOverviewPartnerRows(
          context.supabase,
          partnerFormIds,
          context.play.generation_id,
        )
      : null,
    catchFormIds.length
      ? readMainlinePlayOverviewPartnerRows(
          context.supabase,
          catchFormIds,
          context.play.generation_id,
        )
      : null,
    readMainlinePlayCountedPokedexCount(context.supabase, {
      includesOptionalPokedexes: Boolean(
        overview?.include_optional_pokedexes_in_completion,
      ),
      versionGroupIds: getMainlinePlayVersionGroupIds(context.play, overview),
    }),
  ]);
  const data = buildMainlinePlayOverviewData({
    countedPokedexCount,
    latestCatches: buildOverviewLatestCatches(
      latestCatchRows,
      catchFormBySpeciesId,
      catchFormRows,
    ),
    milestoneRows,
    overview,
    partnerRows,
    play: context.play,
    teamPreviewRows,
    timelinePreview,
  });
  const next = data.nextMilestone;

  /*
   * A choice records through Story's form, so Overview reads it as Story
   * does. The partner is chosen on its card instead.
   */
  if (
    !data.partnerChoice &&
    next?.milestone_id != null &&
    Array.isArray(next.decision_options) &&
    next.decision_options.length > 0
  ) {
    const story = await readMainlinePlayStoryProgress(
      context.supabase,
      playId,
      context.play.generation_id,
    );

    return {
      ...data,
      nextDecisionMilestone: findStoryMilestone(
        buildStoryProgressModel(story),
        next.milestone_id,
      ),
    };
  }

  return data;
};

/*
 * The latest moments of each Pokémon on the team or in reserve, and of the
 * one a link asked for (a retired Pokémon opens too), for the Roster's
 * detail. A failure hides them, not the Roster.
 */
const readTeamMoments = async (
  context: NonNullable<
    Awaited<ReturnType<typeof getMainlinePlayRequestContext>>
  >,
  {
    playId,
    requestedPokemonId,
    teamRows,
  }: {
    playId: string;
    requestedPokemonId: string | null;
    teamRows: MainlinePlayTeamRows;
  },
): Promise<MainlinePlayTeamRosterData["moments"] | undefined> => {
  const playPokemonIds = teamRows.members.flatMap((member) =>
    member.play_pokemon_id &&
    (member.slot !== null || member.play_pokemon_id === requestedPokemonId)
      ? [member.play_pokemon_id]
      : [],
  );

  try {
    return await readMainlinePlayPokemonMoments(context.supabase, {
      generationId: context.play.generation_id,
      playId,
      playPokemonIds,
    });
  } catch {
    return undefined;
  }
};

export const getMainlinePlayTeamRosterData = async (
  playId: string,
  /* The Pokémon a link opens on, whose moments are read even off the team. */
  requestedPokemonId: string | null = null,
): Promise<MainlinePlayTeamRosterData | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  const [teamRows, ruleChecks] = await Promise.all([
    getMainlinePlayTeamRows(playId),
    getMainlinePlayRuleChecks(playId),
  ]);

  if (!teamRows) {
    return null;
  }

  const mechanics = resolveGameMechanics({
    gameId: context.play.game_id,
    generationId: context.play.generation_id,
    versionGroupId: context.play.version_group_id,
  });
  const moments = readTeamMoments(context, {
    playId,
    requestedPokemonId,
    teamRows,
  });
  const battleReference = hasAnyBattleMechanic(mechanics)
    ? await readBattleReference(context.supabase, {
        formIds: uniqueNumberIds(
          teamRows.members.map((member) => member.form_id),
        ),
        generationId: context.play.generation_id,
        mechanics,
        speciesIds: uniqueNumberIds(
          teamRows.members.map((member) => member.species_id),
        ),
        versionGroupId: context.play.version_group_id,
      })
    : undefined;

  return buildMainlinePlayTeamRosterData({
    battleReference,
    moments: await moments,
    play: context.play,
    ruleChecks,
    teamRows,
  });
};

/*
 * What Add Pokémon needs of a Play, read on its own: the Codex adds to a Play
 * the page isn't showing, so it can't wait for the whole Roster read.
 */
export const getMainlinePlayAddPokemonData = async (
  playId: string,
): Promise<MainlinePlayAddPokemonData | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  const [teamRows, ruleChecks] = await Promise.all([
    getMainlinePlayTeamRows(playId),
    getMainlinePlayRuleChecks(playId),
  ]);

  return teamRows
    ? buildMainlinePlayAddPokemonData({
        play: context.play,
        ruleChecks,
        teamRows,
      })
    : null;
};

const plannedFormIdsOf = (rows: MainlinePlayTeamPlanRows) =>
  rows.rows.flatMap((row) =>
    row.target_form_id === null ? [] : [row.target_form_id],
  );

export const getMainlinePlayTeamPlanData = async (
  playId: string,
): Promise<MainlinePlayTeamPlanData | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  const teamPlanRowsPromise = readMainlinePlayTeamPlanRows(
    context.supabase,
    context.userId,
    playId,
    context.play.generation_id,
  );
  const teamRowsPromise = readMainlinePlayTeamRows(
    context.supabase,
    playId,
    context.play.generation_id,
    context.play.version_group_id,
  );
  const [
    teamRows,
    teamPlanRows,
    followablePlans,
    otherVersionExclusives,
    guide,
  ] = await Promise.all([
    teamRowsPromise,
    teamPlanRowsPromise,
    readMainlinePlayFollowablePlans(context.supabase, {
      userId: context.userId,
      versionGroupId: context.play.version_group_id,
    }),
    /* Chained on the Plan's rows: it needs their planned forms. */
    teamPlanRowsPromise.then((rows) =>
      readMainlinePlayOtherVersionExclusives(context.supabase, {
        formIds: plannedFormIdsOf(rows),
        gameId: context.play.game_id,
        playId,
        versionGroupId: context.play.version_group_id,
      }),
    ),
    /* And on the game's evolutions, for the stages before each target. */
    Promise.all([teamRowsPromise, teamPlanRowsPromise]).then(([team, rows]) =>
      readMainlinePlayTeamPlanGuide(context.supabase, {
        edges: team?.evolutionEdges ?? [],
        gameId: context.play.game_id,
        generationId: context.play.generation_id,
        plannedFormIds: plannedFormIdsOf(rows),
        versionGroupId: context.play.version_group_id,
      }),
    ),
  ]);

  return buildMainlinePlayTeamPlanData({
    followablePlans,
    guide,
    otherVersionExclusives,
    play: context.play,
    teamPlanRows,
    teamRows,
  });
};

export const getMainlinePlayTeamAnalysisData = async (
  playId: string,
): Promise<MainlinePlayTeamAnalysisData | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  const rows = await readMainlinePlayTeamAnalysisRows(
    context.supabase,
    playId,
    context.play.generation_id,
    context.play.version_group_id,
  );

  return buildMainlinePlayTeamAnalysisData({ play: context.play, rows });
};

export const getMainlinePlayHistoryData = async (
  playId: string,
): Promise<MainlinePlayHistoryData | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  const events = await readMainlinePlayTimeline(context.supabase, playId);
  const momentContext = await readMainlinePlayMomentContext(context.supabase, {
    events,
    generationId: context.play.generation_id,
    playId,
  });

  return {
    context: momentContext,
    events,
    play: context.play,
  };
};

export const getMainlinePlayProgressStoryData = async (
  playId: string,
): Promise<MainlinePlayProgressStoryData | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  return readMainlinePlayStoryProgress(
    context.supabase,
    playId,
    context.play.generation_id,
  );
};

/*
 * Story's battles, each read against the active team as Team analysis reads
 * it, for the milestone sheets. Null without the game's type chart.
 */
export const getMainlinePlayStoryMatchups = async (
  playId: string,
): Promise<StoryMatchupsModel | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  const [teamRows, storyRows] = await Promise.all([
    readMainlinePlayTeamAnalysisRows(
      context.supabase,
      playId,
      context.play.generation_id,
      context.play.version_group_id,
    ),
    readMainlinePlayStoryMatchupRows(
      context.supabase,
      playId,
      context.play.generation_id,
      { versionGroupId: context.play.version_group_id },
    ),
  ]);

  /* The battle estimate's damage calculator loads with Story alone. */
  const { createBattleEstimator } =
    await import("@/modules/reference/features/battle-estimate/domain/battle-estimator");

  return buildPlayStoryMatchups({
    createEstimator: createBattleEstimator,
    generation: teamRows.generation,
    play: context.play,
    storyRows,
    teamRows: teamRows.teamRows,
  });
};

export const getMainlinePlayProgressPokedexData = async (
  playId: string,
): Promise<MainlinePlayProgressPokedexData | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  if (
    !context.play.game_name ||
    !context.play.version_group_slug ||
    !context.play.generation_id
  ) {
    throw new Error("This Play does not have a complete game context.");
  }

  const tracking = await getMainlinePlayTracking(playId);

  return readMainlinePlayPokedexProgress(context.supabase, {
    gameName: context.play.game_name,
    generationId: context.play.generation_id,
    playId,
    pokedexMode: tracking.pokedexMode,
  });
};

export const getMainlinePlayProgressCollectiblesData = async (
  playId: string,
): Promise<MainlinePlayProgressCollectiblesData | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  if (!context.play.game_name) {
    throw new Error("This Play does not have a complete game context.");
  }

  return readMainlinePlayCollectiblesProgress(context.supabase, {
    gameName: context.play.game_name,
    playId,
  });
};

export const getMainlinePlaySettingsData = async (
  playId: string,
): Promise<MainlinePlaySettingsData | null> => {
  const context = await getMainlinePlayRequestContext(playId);

  if (!context) {
    return null;
  }

  return readMainlinePlaySettings(context.supabase, {
    playId,
    userId: context.userId,
  });
};
