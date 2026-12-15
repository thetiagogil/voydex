"use client";

import type { ReactNode } from "react";

import { appRoutes } from "@/config/routes";
import { getPlayMomentTypeSlugsByFormId } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import type { MainlinePlayOverviewData } from "@/modules/mainline/features/plays/hub/types";
import type { MilestoneBadge } from "@/modules/mainline/features/plays/shared/data/play-stamps";

import { useIsMobile } from "@/shared/hooks/use-mobile";

import {
  NextObjectiveProvider,
  NextObjectiveSection,
  OverviewStampCard,
} from "./sections/next-objective/next-objective-section";
import { PokedexSummarySection } from "./sections/pokedex-summary/pokedex-summary-section";
import { RecentHistorySection } from "./sections/recent-history/recent-history-section";
import { StartHereSection } from "./sections/start-here/start-here-section";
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
 * them stays quiet. A new Play opens on the same page, its sections empty
 * where nothing is recorded yet: a partner still to choose is its next
 * objective, and "Start here" over the team offers the ways in it has not
 * used.
 * Phones open on what you do next: the broken rules when there are any, the
 * next objective with Record, "Start here", the team as one row, the stamp
 * card, the Pokédex, then the latest moments.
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
    />
  );

  const startHere = (
    <StartHereSection playId={playId} steps={data.startSteps} />
  );
  const team = (
    <TeamSection
      href={appRoutes.mainlinePlayTeam(playId)}
      layout={isPhone ? "row" : "cards"}
      partnerPending={data.partnerChoice !== null}
      playId={playId}
      reserveCount={data.overview?.reserve_team_count ?? null}
      team={data.teamPreview}
    />
  );
  const objective = storyTracked ? (
    <NextObjectiveSection
      decisionRecord={decisionRecord}
      layout={isPhone ? "phone" : "computer"}
      partnerChoice={data.partnerChoice}
      playId={playId}
    />
  ) : null;
  const pokedex = (
    <PokedexSummarySection
      countedPokedexCount={data.countedPokedexCount}
      latestCatches={data.latestCatches}
      overview={data.overview}
      playId={playId}
    />
  );

  return (
    <NextObjectiveProvider
      nextMilestone={data.nextMilestone}
      nextMilestoneChapter={data.nextMilestoneChapter}
      nextMilestonePosition={data.nextMilestonePosition}
      stamps={storyTracked ? (data.badgeCase?.stamps ?? []) : []}
    >
      {isPhone ? (
        <div className="grid min-w-0 gap-4">
          {ruleBreaks ? <div className="flex">{ruleBreaks}</div> : null}
          {objective}
          {startHere}
          {team}
          <OverviewStampCard playId={playId} variant="section" />
          {pokedex}
          {recentMoments}
        </div>
      ) : (
        <div className="grid min-w-0 gap-8 sm:gap-10">
          {startHere}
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
