"use client";

import type { ReactNode } from "react";

import { toPokedexMode } from "@/config/play-tracking";
import { appRoutes } from "@/config/routes";
import { getPlayMomentTypeSlugsByFormId } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import type { MainlinePlayOverviewData } from "@/modules/mainline/features/plays/hub/types";
import type { MilestoneBadge } from "@/modules/mainline/features/plays/shared/data/play-stamps";

import { useIsMobile } from "@/shared/hooks/use-mobile";

import { FirstStepsSection } from "./sections/first-steps/first-steps-section";
import {
  NextObjectiveProvider,
  NextObjectiveSection,
  OverviewStampCard,
} from "./sections/next-objective/next-objective-section";
import { PartnerHeroSection } from "./sections/partner/partner-hero-section";
import { PokedexSummarySection } from "./sections/pokedex-summary/pokedex-summary-section";
import { RecentHistorySection } from "./sections/recent-history/recent-history-section";
import { TeamSection } from "./sections/team/team-section";

type MainlinePlayOverviewProps = {
  data: MainlinePlayOverviewData;
  /* The route's main button for a choice milestone, recording in place. */
  decisionRecord?: ReactNode;
  playId: string;
  /* The chip when the team breaks the Play's rules, on top on phones. */
  ruleBreaks?: ReactNode;
};

/*
 * Overview: the team as its cards first, then the journey card (the next
 * objective with the game's stamp card beside it), then recent moments
 * beside the Pokédex. The cards and stamps are the loud parts; everything around
 * them stays quiet. A brand-new Play opens instead on its partner choice and
 * first steps (v3 `fresh`).
 * Phones open on what you do next: the broken rules when there are any, the
 * next objective with Record, the team as one row, the stamp card, the
 * Pokédex, then the latest moments.
 */
export const MainlinePlayOverview = ({
  data,
  decisionRecord,
  playId,
  ruleBreaks,
}: MainlinePlayOverviewProps) => {
  const isPhone = useIsMobile();
  /* Story turned off: no journey card and no partner milestone. */
  const storyTracked = data.overview?.story_tracking_enabled ?? true;
  const partner = storyTracked ? (data.freshPlay?.partner ?? null) : null;
  const chosenPartner = partner?.isRecorded
    ? (partner.options.find(
        (option) => option.decisionOptionId === partner.chosenOptionId,
      ) ?? null)
    : null;
  const teamCount =
    (data.overview?.active_team_count ?? 0) +
    (data.overview?.reserve_team_count ?? 0);
  const recentMoments = (
    <RecentHistorySection
      context={{
        badgeByMilestoneId: new Map(
          (data.badgeCase?.stamps ?? []).flatMap(
            (stamp): [number, MilestoneBadge][] =>
              stamp.badge ? [[stamp.milestoneId, stamp.badge]] : [],
          ),
        ),
        trophyMilestoneIds: new Set(data.trophyMilestoneIds),
        typeSlugsByFormId: getPlayMomentTypeSlugsByFormId(data.teamPreview),
      }}
      events={data.timelinePreview}
      historyHref={appRoutes.mainlinePlayHistory(playId)}
      startedOn={data.play.started_on}
    />
  );

  const partnerSection = partner ? (
    <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:gap-6">
      <PartnerHeroSection
        nextMilestone={data.nextMilestone}
        nextChapter={data.nextMilestoneChapter}
        partner={partner}
        playId={playId}
      />
      <FirstStepsSection
        addedCount={Math.max(0, teamCount - (chosenPartner ? 1 : 0))}
        partnerName={chosenPartner?.name ?? null}
        pokedexMode={toPokedexMode(data.overview?.pokedex_mode)}
        playId={playId}
      />
    </div>
  ) : null;
  const showsObjective = !partner && storyTracked;
  const team = (
    <TeamSection
      activeCount={data.overview?.active_team_count ?? null}
      fresh={partner ? { partnerChosen: Boolean(chosenPartner) } : null}
      href={appRoutes.mainlinePlayTeam(playId)}
      layout={isPhone ? "row" : "cards"}
      playId={playId}
      reserveCount={data.overview?.reserve_team_count ?? null}
      team={data.teamPreview}
    />
  );
  const objective = showsObjective ? (
    <NextObjectiveSection
      decisionRecord={decisionRecord}
      playId={playId}
      layout={isPhone ? "phone" : "computer"}
    />
  ) : null;
  const pokedex = partner ? null : (
    <PokedexSummarySection
      countedPokedexCount={data.countedPokedexCount}
      latestCatches={data.latestCatches}
      overview={data.overview}
      playId={playId}
    />
  );

  return (
    <NextObjectiveProvider
      /* Fresh past its partner, the objective opens as it stands. */
      key={showsObjective ? "objective" : "partner"}
      nextMilestone={data.nextMilestone}
      nextMilestoneChapter={data.nextMilestoneChapter}
      nextMilestonePosition={data.nextMilestonePosition}
      stamps={showsObjective ? (data.badgeCase?.stamps ?? []) : []}
    >
      {isPhone ? (
        <div className="grid min-w-0 gap-4">
          {ruleBreaks ? <div className="flex">{ruleBreaks}</div> : null}
          {partnerSection}
          {objective}
          {team}
          <OverviewStampCard playId={playId} variant="section" />
          {pokedex}
          {recentMoments}
        </div>
      ) : (
        <div className="grid min-w-0 gap-8 sm:gap-10">
          {/* A brand-new Play opens on its partner; any other, on its team. */}
          {partnerSection}
          {team}
          {objective}
          {/*
           * Latest moments beside the Pokédex. A Play that tracks no Pokédex
           * and has no collectibles draws no second card, so moments take the row.
           */}
          <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:gap-6 *:only:lg:col-span-2">
            {recentMoments}
            {pokedex}
          </div>
        </div>
      )}
    </NextObjectiveProvider>
  );
};
