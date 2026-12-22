"use client";

import { Fragment } from "react";

import {
  countHomeActivityKinds,
  formatHomeActivityDay,
  groupHomeActivityDay,
  HOME_ACTIVITY_LISTED_MOMENTS,
  HOME_ACTIVITY_LISTED_PLAYS,
  type HomeActivityPlay,
  type HomeActivityDay,
} from "@/modules/mainline/features/home/data/home-activity-model";
import { Medallion } from "@/modules/mainline/features/plays/shared/components/medallion";
import type { HomeActivity } from "@/modules/mainline/features/home/types";
import {
  getPlayMomentRecord,
  toPlayMomentContext,
} from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import {
  TipBody,
  TipCard,
  TipHead,
  TipLine,
  TipRow,
  TipRows,
  TipNote,
  TipRule,
} from "@/shared/components/tips/tip-parts";
import { plural } from "@/shared/utils/plural";
import { FactRow } from "@/shared/components/surfaces/fact-row";

/* "3 moments", and in how many Plays when more than one. */
export const describeHomeActivityCount = (day: HomeActivityDay) => {
  const plays = new Set(day.moments.map((moment) => moment.event.play_id)).size;
  const moments = plural(day.count, "moment", "moments");

  return plays > 1
    ? `${moments} in ${plural(plays, "Play", "Plays")}`
    : moments;
};

/* A Play's cover, as wide as a medallion, so a Play and its moments line up. */
const PlayCover = ({ play }: { play: HomeActivityPlay }) => (
  <span className="grid w-7 shrink-0 place-items-center">
    <GameCover
      alt=""
      coverImageUrl={play.coverImageUrl}
      gameName={play.gameName}
      gameSlug={play.gameSlug ?? undefined}
      className="text-12 h-8 w-auto max-w-7 rounded-xs"
    />
  </span>
);

/*
 * A busy day's Plays, one row each with its moments counted by kind, the
 * first five and then how many more.
 */
const PlaySummaries = ({ plays }: { plays: HomeActivityPlay[] }) => {
  const shown = plays.slice(0, HOME_ACTIVITY_LISTED_PLAYS);
  const more = plays.length - shown.length;

  return (
    <>
      <TipRows>
        {shown.map((play) => (
          <TipRow
            key={play.playId}
            chip={play.moments.length}
            detail={
              <FactRow
                facts={countHomeActivityKinds(play.moments).map(
                  ({ count, label }) => `${label} ${count}`,
                )}
              />
            }
            leading={<PlayCover play={play} />}
            name={play.playName}
            tone="plain"
          />
        ))}
      </TipRows>
      {more ? (
        <TipNote>and {plural(more, "more Play", "more Plays")}</TipNote>
      ) : null}
    </>
  );
};

/*
 * What happened on a day of the activity history: the day and how many
 * moments on the frame, then each Play with a moment that day, the Play
 * with the latest moment first. Up to six moments, each Play (its cover and
 * name) lists its own, newest first, each with its medallion (a badge's
 * picture, a Pokémon on its type, as History draws it) and what happened,
 * as its card says it. A busier day gives each Play one row instead, its
 * moments counted by kind ("Story 3", "Team 12"), the first five Plays and
 * then how many more, so the tip stays short and never scrolls. Pressing
 * the day opens all of it (`HomeActivityDaySheet`).
 */
export const HomeActivityDayTip = ({
  contextByPlayId,
  day,
}: {
  contextByPlayId: HomeActivity["contextByPlayId"];
  day: HomeActivityDay;
}) => (
  <TipCard width="lg">
    <TipHead
      name={formatHomeActivityDay(day.day)}
      sub={describeHomeActivityCount(day)}
    />
    <TipBody>
      {day.count > HOME_ACTIVITY_LISTED_MOMENTS ? (
        <PlaySummaries plays={groupHomeActivityDay(day.moments)} />
      ) : (
        groupHomeActivityDay(day.moments).map((play, index) => {
          const entries = contextByPlayId[play.playId];
          const context = entries ? toPlayMomentContext(entries) : undefined;

          return (
            <Fragment key={play.playId}>
              {index ? <TipRule /> : null}
              <TipLine>
                <PlayCover play={play} />
                <span className="min-w-0 flex-1 wrap-break-word">
                  {play.playName}
                </span>
              </TipLine>
              <TipRows>
                {play.moments.map((moment, momentIndex) => {
                  const record = getPlayMomentRecord(moment.event, context);

                  return (
                    <TipRow
                      key={moment.event.event_id ?? momentIndex}
                      leading={
                        <Medallion
                          content={record.medallion}
                          faded={record.faded}
                          size="xs"
                        />
                      }
                      name={record.headline.map((part) => part.text).join("")}
                    />
                  );
                })}
              </TipRows>
            </Fragment>
          );
        })
      )}
    </TipBody>
  </TipCard>
);
