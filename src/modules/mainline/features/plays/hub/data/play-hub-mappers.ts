import type { OverviewCatch } from "@/modules/mainline/features/plays/hub/views/overview/data/latest-catches-mapper";
import type { PlayTracking } from "@/config/play-tracking";
import { buildMainlinePlayTeamPreview } from "@/modules/mainline/features/plays/hub/data/team-member-mappers";
import { buildMainlinePlayOverviewTeamPreview } from "@/modules/mainline/features/plays/hub/views/overview/data/team-preview-mapper";
import { buildMainlinePlayTeamPlanSummary } from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-mapper";
import type { TeamPlanGuideSource } from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-guide";
import type {
  MainlinePlayAddPokemonData,
  MainlinePlayFollowablePlan,
  MainlinePlayGameContextRows,
  MainlinePlayOverviewData,
  MainlinePlayOverview,
  MainlinePlayRule,
  MainlinePlayShellData,
  MainlinePlayTeamRosterData,
  MainlinePlayTeamPlanData,
  MainlinePlayTeamPlanRows,
  MainlinePlayTeamPreviewRows,
  MainlinePlayTeamRows,
} from "@/modules/mainline/features/plays/hub/types";
import type { MainlinePlayRuleRows } from "@/modules/mainline/features/plays/shared/types";
import type {
  MainlinePlaySummary,
  MainlinePlayTimelineEvent,
} from "@/modules/mainline/features/plays/shared/types";
import { getGameCoverImageUrl } from "@/modules/reference/features/games/data/game-images";
import { resolveGameMechanics } from "@/modules/reference/features/games/domain/game-mechanics";
import {
  emptyBattleReference,
  type BattleReference,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { buildTeamMemberBattles } from "@/modules/mainline/features/plays/hub/views/team/team-roster/data/team-member-battles";
import { isTrophyMilestone } from "@/modules/mainline/features/plays/shared/utils/milestone-icon";
import { buildMainlinePlayBadgeCase } from "@/modules/mainline/features/plays/hub/views/overview/data/badge-case-mapper";
import {
  getOverviewMilestoneSummary,
  type MainlinePlayOverviewMilestoneRows,
  type OverviewMilestone,
} from "@/modules/mainline/features/plays/hub/views/overview/data/overview-milestones-mapper";
import {
  buildOverviewPartnerChoice,
  findPendingPartnerMilestone,
  getOverviewPartnerFormIds,
  type OverviewPartnerFormRows,
} from "@/modules/mainline/features/plays/hub/views/overview/data/partner-choice-mapper";
import {
  collectRuleBreaks,
  describeLevelCap,
  emptyRuleBreaks,
  type RuleCheckContext,
} from "@/modules/mainline/features/plays/shared/data/rule-checks";
import {
  getTeamRosterSummary,
  getTeamRuleBreakers,
} from "@/modules/mainline/features/plays/hub/views/team/team-roster/sections/roster/team-roster-model";
import { getOverviewStartSteps } from "@/modules/mainline/features/plays/hub/views/overview/data/start-here";
import { orderPlayMilestones } from "@/modules/mainline/features/plays/shared/data/play-milestones";
import {
  describeRuleConfig,
  formatRuleLabel,
  getRuleOptionKeys,
  resolveRuleConfig,
} from "@/modules/mainline/shared/data/challenge-rule-options";

/* The Play's rules in the order it took them, each named with its options. */
export const buildMainlinePlayRules = (
  rows: MainlinePlayRuleRows,
): MainlinePlayRule[] => {
  const ruleById = new Map(rows.rules.map((rule) => [rule.id, rule]));
  const typeNameById = new Map(rows.types.map((type) => [type.id, type.name]));

  return rows.links.flatMap((link) => {
    const rule = ruleById.get(link.challenge_rule_id);

    if (!rule) return [];

    const keys = getRuleOptionKeys(rule.config);
    const config = resolveRuleConfig(rule.config, link.config_override);

    return [
      {
        description: rule.description,
        id: rule.id,
        label: formatRuleLabel(
          rule.name,
          describeRuleConfig(keys, config, typeNameById),
        ),
      },
    ];
  });
};

/* Level caps' cap, or why levels aren't checked, beside its rule. */
const getRuleNotes = ({ levelCap, rules }: RuleCheckContext) => {
  const levelCaps = rules.find((rule) => rule.kind === "level_caps");

  return levelCaps && levelCap
    ? { [levelCaps.id]: describeLevelCap(levelCap) }
    : {};
};

export const buildMainlinePlayShellData = (params: {
  collectiblesAvailable: boolean;
  gameContext: MainlinePlayGameContextRows;
  play: MainlinePlaySummary;
  ruleChecks: RuleCheckContext;
  ruleRows: MainlinePlayRuleRows;
  tags: string[];
  /* Null when no rule is checked, so the team wasn't read. */
  teamRows: MainlinePlayTeamRows | null;
  tracking: PlayTracking;
}): MainlinePlayShellData => {
  return {
    collectiblesAvailable: params.collectiblesAvailable,
    coverImageUrl: params.gameContext.game
      ? getGameCoverImageUrl(params.gameContext.game)
      : null,
    game: params.gameContext.game,
    play: params.play,
    region: params.gameContext.region,
    ruleBreaks: params.teamRows
      ? collectRuleBreaks(
          getTeamRuleBreakers(
            buildMainlinePlayTeamPreview(params.teamRows),
            params.ruleChecks,
          ),
        )
      : emptyRuleBreaks,
    ruleNotes: getRuleNotes(params.ruleChecks),
    rules: buildMainlinePlayRules(params.ruleRows),
    tags: params.tags,
    tracking: params.tracking,
  };
};

const getOverviewTeamCount = (overview: MainlinePlayOverview | null) =>
  (overview?.active_team_count ?? 0) + (overview?.reserve_team_count ?? 0);

/*
 * The partner milestone while the partner is still to choose. A Play that
 * tracks no Story has no objective card to choose it in.
 */
const getPendingPartnerMilestone = (params: {
  orderedMilestones: OverviewMilestone[];
  overview: MainlinePlayOverview | null;
  play: MainlinePlaySummary;
}) =>
  params.overview?.story_tracking_enabled === false
    ? null
    : findPendingPartnerMilestone(
        params.orderedMilestones,
        params.play.version_group_id,
      );

/*
 * The partner options to read while the partner is still to choose, or none
 * once it is recorded.
 */
export const getMainlinePlayOverviewPartnerFormIds = (params: {
  milestoneRows: MainlinePlayOverviewMilestoneRows;
  overview: MainlinePlayOverview | null;
  play: MainlinePlaySummary;
}): number[] => {
  const partnerMilestone = getPendingPartnerMilestone({
    orderedMilestones: orderPlayMilestones(params.milestoneRows),
    overview: params.overview,
    play: params.play,
  });

  return partnerMilestone ? getOverviewPartnerFormIds(partnerMilestone) : [];
};

/*
 * The version groups a Play covers: its game's and those of the expansions
 * it turned on.
 */
export const getMainlinePlayVersionGroupIds = (
  play: Pick<MainlinePlaySummary, "version_group_id">,
  overview: Pick<MainlinePlayOverview, "optional_content_scopes"> | null,
) => {
  const scopes = overview?.optional_content_scopes;
  const optionalIds = Array.isArray(scopes)
    ? scopes.flatMap((scope) => {
        const id =
          scope && typeof scope === "object" && !Array.isArray(scope)
            ? scope.version_group_id
            : null;

        return typeof id === "number" ? [id] : [];
      })
    : [];

  return [...new Set([play.version_group_id, ...optionalIds])];
};

export const buildMainlinePlayOverviewData = (params: {
  /* How many Pokédexes the Pokédex card's count covers; one where unread. */
  countedPokedexCount?: number;
  /* Left out where nothing reads the Pokédex card (none caught yet). */
  latestCatches?: OverviewCatch[];
  milestoneRows: MainlinePlayOverviewMilestoneRows;
  overview: MainlinePlayOverview | null;
  /* Read only while the partner is still to choose (see getMainlinePlayOverviewPartnerFormIds). */
  partnerRows: OverviewPartnerFormRows | null;
  play: MainlinePlaySummary;
  teamPreviewRows: MainlinePlayTeamPreviewRows;
  timelinePreview: MainlinePlayTimelineEvent[];
}): MainlinePlayOverviewData => {
  const orderedMilestones = orderPlayMilestones(params.milestoneRows);
  const badgeRows = {
    milestones: orderedMilestones,
    types: params.milestoneRows.types,
  };
  const partnerMilestone = params.partnerRows
    ? getPendingPartnerMilestone({
        orderedMilestones,
        overview: params.overview,
        play: params.play,
      })
    : null;

  return {
    badgeCase: buildMainlinePlayBadgeCase(badgeRows),
    countedPokedexCount: params.countedPokedexCount ?? 1,
    latestCatches: params.latestCatches ?? [],
    nextDecisionMilestone: null,
    ...getOverviewMilestoneSummary(orderedMilestones),
    overview: params.overview,
    partnerChoice:
      partnerMilestone && params.partnerRows
        ? buildOverviewPartnerChoice({
            formRows: params.partnerRows,
            milestone: partnerMilestone,
          })
        : null,
    play: params.play,
    startSteps: getOverviewStartSteps({
      pokedexMarkCount:
        (params.overview?.pokedex_caught_count ?? 0) +
        (params.overview?.pokedex_seen_count ?? 0),
      recordedMilestoneCount: orderedMilestones.filter(
        (milestone) => milestone.is_completed,
      ).length,
      teamCount: getOverviewTeamCount(params.overview),
      /* As the Pokédex card: tracked, and the game has one to fill. */
      tracksPokedex:
        params.overview?.pokedex_tracking_enabled !== false &&
        (params.overview?.required_pokedex_species_count ?? 0) > 0,
      tracksStory: params.overview?.story_tracking_enabled !== false,
    }),
    teamPreview: buildMainlinePlayOverviewTeamPreview(params.teamPreviewRows),
    timelinePreview: params.timelinePreview,
    /* Its trophies (the League, trials), gold in Latest moments as in History. */
    trophyMilestoneIds: orderedMilestones.flatMap((milestone) =>
      milestone.milestone_id !== null &&
      isTrophyMilestone(milestone.milestone_type_slug)
        ? [milestone.milestone_id]
        : [],
    ),
  };
};

type MainlinePlayTeamContextParams = {
  play: MainlinePlaySummary;
  teamRows: MainlinePlayTeamRows;
};

const resolvePlayMechanics = (play: MainlinePlaySummary) =>
  resolveGameMechanics({
    gameId: play.game_id,
    generationId: play.generation_id,
    versionGroupId: play.version_group_id,
  });

/* The Roster: the team and reserve, and what this game records. */
export const buildMainlinePlayTeamRosterData = (
  params: MainlinePlayTeamContextParams & {
    battleReference?: BattleReference;
    moments?: MainlinePlayTeamRosterData["moments"];
    ruleChecks: RuleCheckContext;
  },
): MainlinePlayTeamRosterData => {
  const mechanics = resolvePlayMechanics(params.play);
  const roster = buildMainlinePlayTeamPreview(params.teamRows);

  return {
    battles: buildTeamMemberBattles(
      roster,
      params.battleReference ?? emptyBattleReference,
      mechanics,
    ),
    mechanics,
    moments: params.moments ?? {
      byPokemonId: {},
      context: {
        badgeByMilestoneId: [],
        milestoneById: [],
        trophyMilestoneIds: [],
        typeSlugsByFormId: [],
      },
    },
    play: params.play,
    roster,
    ruleChecks: params.ruleChecks,
  };
};

/* Add Pokémon for a Play: its mechanics, how full the roster is, its rules. */
export const buildMainlinePlayAddPokemonData = (
  params: MainlinePlayTeamContextParams & { ruleChecks: RuleCheckContext },
): MainlinePlayAddPokemonData => {
  const { activeCount, reserveCount } = getTeamRosterSummary(
    buildMainlinePlayTeamPreview(params.teamRows),
  );

  return {
    mechanics: resolvePlayMechanics(params.play),
    reserveCount,
    ruleChecks: params.ruleChecks,
    teamCount: activeCount,
  };
};

export const buildMainlinePlayTeamPlanData = (
  params: MainlinePlayTeamContextParams & {
    followablePlans?: MainlinePlayFollowablePlan[];
    /* The forms on the targets' roads and where this game has them. */
    guide?: TeamPlanGuideSource | null;
    /* Planned forms another game has to itself (see the summary's field). */
    otherVersionExclusives?: Record<number, string>;
    teamPlanRows: MainlinePlayTeamPlanRows;
  },
): MainlinePlayTeamPlanData => {
  const roster = buildMainlinePlayTeamPreview(params.teamRows);
  const teamPlan = buildMainlinePlayTeamPlanSummary(
    params.teamPlanRows.rows,
    roster,
    params.teamRows.evolutionEdges ?? [],
    {
      attributes: params.teamPlanRows.attributes,
      guide: params.guide,
      mechanics: resolvePlayMechanics(params.play),
      types: params.teamPlanRows.types,
    },
  );

  return {
    followablePlans: params.followablePlans ?? [],
    gameSlug: params.play.game_slug ?? null,
    versionGroupSlug: params.play.version_group_slug ?? null,
    teamPlan: teamPlan && {
      ...teamPlan,
      otherVersionExclusives: params.otherVersionExclusives ?? {},
    },
  };
};
