"use client";

import type { RefObject } from "react";

import { appRoutes } from "@/config/routes";
import { describeHomeActivityCount } from "@/modules/mainline/features/home/components/home-activity-day-tip";
import {
  countHomeActivityKinds,
  formatHomeActivityDay,
  groupHomeActivityDay,
  type HomeActivityDay,
} from "@/modules/mainline/features/home/data/home-activity-model";
import type { HomeActivity } from "@/modules/mainline/features/home/types";
import { PlayMomentRow } from "@/modules/mainline/features/plays/shared/components/play-moment-row";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import { toPlayMomentContext } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import { getPlayMomentInstant } from "@/modules/mainline/features/plays/shared/utils/play-moment-date";
import { OverlaySheet } from "@/shared/components/overlay-sheet";
import { Link } from "@/shared/components/link";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";

/*
 * Every moment of a day, by Play: one panel for each Play with a moment that
 * day (the Play with the latest one first), its cover and name on top with
 * how many moments of each kind and a link to its History, then its moments
 * between rules, newest first, each the moment row every list draws, with
 * the time it happened. Nothing is left out.
 */
export const HomeActivityDayMoments = ({
  contextByPlayId,
  day,
}: {
  contextByPlayId: HomeActivity["contextByPlayId"];
  day: HomeActivityDay;
}) => (
  <div className="flex flex-col gap-4">
    {groupHomeActivityDay(day.moments).map((play) => {
      const entries = contextByPlayId[play.playId];
      const context = entries ? toPlayMomentContext(entries) : undefined;
      const titleId = `activity-day-${play.playId}`;

      return (
        <Card
          key={play.playId}
          role="group"
          aria-labelledby={titleId}
          size="sm"
          variant="inset"
          className="gap-1"
        >
          <div className="flex min-w-0 items-center gap-3">
            <GameCover
              alt=""
              coverImageUrl={play.coverImageUrl}
              gameName={play.gameName}
              gameSlug={play.gameSlug ?? undefined}
              size="row"
            />
            <div className="min-w-0 flex-1">
              <h3 id={titleId} className="title-card truncate">
                {play.playName}
              </h3>
              <p className="text-ink-2 copy-meta">
                {[
                  `${play.moments.length} ${play.moments.length === 1 ? "moment" : "moments"}`,
                  ...countHomeActivityKinds(play.moments).map(
                    ({ count, label }) => `${label} ${count}`,
                  ),
                ].join(" · ")}
              </p>
            </div>
            <Link
              href={appRoutes.mainlinePlayHistory(play.playId)}
              aria-label={`History of ${play.playName}`}
              className={buttonVariants({ variant: "quiet" })}
            >
              History
            </Link>
          </div>
          <ul aria-labelledby={titleId} className="divide-line divide-y">
            {play.moments.map((moment, index) => {
              const happenedAt = getPlayMomentInstant(moment.event);

              return (
                <li key={moment.event.event_id ?? index} className="min-w-0">
                  <PlayMomentRow
                    context={context}
                    event={moment.event}
                    when={
                      happenedAt ? (
                        <PlayMomentTime value={happenedAt} format="time" />
                      ) : null
                    }
                  />
                </li>
              );
            })}
          </ul>
        </Card>
      );
    })}
  </div>
);

/*
 * The whole of a day of the activity history, which pressing the day opens:
 * the day and how many moments in the sheet's head, then its moments by
 * Play (`HomeActivityDayMoments`).
 */
export const HomeActivityDaySheet = ({
  contextByPlayId,
  day,
  finalFocus,
  onOpenChange,
  open,
}: {
  contextByPlayId: HomeActivity["contextByPlayId"];
  /* The day that opened it: focus goes back there as it closes. */
  finalFocus: RefObject<HTMLButtonElement | null>;
  /* The day it shows, kept while it closes so its words never blank. */
  day: HomeActivityDay | null;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) => (
  <OverlaySheet
    finalFocus={finalFocus}
    open={open}
    onOpenChange={onOpenChange}
    title={day ? formatHomeActivityDay(day.day) : ""}
    meta={day ? describeHomeActivityCount(day) : null}
  >
    {day ? (
      <HomeActivityDayMoments contextByPlayId={contextByPlayId} day={day} />
    ) : null}
  </OverlaySheet>
);
