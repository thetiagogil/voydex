"use client";

import type { RefObject } from "react";

import { appRoutes } from "@/config/routes";
import { describeHomeActivityCount } from "@/modules/mainline/features/home/components/home-activity-day-tip";
import {
  formatHomeActivityDay,
  groupHomeActivityDay,
  type HomeActivityDay,
} from "@/modules/mainline/features/home/data/home-activity-model";
import type { HomeProfile } from "@/modules/mainline/features/home/types";
import { MomentList } from "@/modules/mainline/features/plays/shared/components/moment-card";
import { PlayMomentCard } from "@/modules/mainline/features/plays/shared/components/play-moment-card";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import { toPlayMomentContext } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import { getPlayMomentInstant } from "@/modules/mainline/features/plays/shared/utils/play-moment-date";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { plural } from "@/shared/utils/plural";

/*
 * Every moment of a day, by Play: each Play with a moment that day (the Play
 * with the latest one first) under its game's cover and its name, then its
 * moments, newest first, each the moment card with its medallion inside and
 * the text cut short, at every size, with the time it happened, and an arrow
 * as it goes to the moment in the Play's History. Nothing is left out.
 */
export const HomeActivityDayMoments = ({
  contextByPlayId,
  day,
}: {
  contextByPlayId: HomeProfile["contextByPlayId"];
  day: HomeActivityDay;
}) => (
  <div className="flex flex-col gap-6">
    {groupHomeActivityDay(day.moments).map((play) => {
      const entries = contextByPlayId[play.playId];
      const context = entries ? toPlayMomentContext(entries) : undefined;
      const titleId = `activity-day-${play.playId}`;

      return (
        <SheetSection
          key={play.playId}
          className="gap-3"
          title={
            /*
             * The cover beside the name, and the count on the name's line:
             * a section's own aside would sit on the cover's baseline.
             */
            <span className="flex min-w-0 items-center gap-3">
              <GameCover
                alt=""
                coverImageUrl={play.coverImageUrl}
                gameName={play.gameName}
                gameSlug={play.gameSlug ?? undefined}
                size="bar"
              />
              <span className="flex min-w-0 items-baseline gap-3">
                <span id={titleId} className="min-w-0">
                  {play.playName}
                </span>
                <span className="text-ink-3 copy-meta shrink-0 font-sans">
                  {plural(play.moments.length, "moment", "moments")}
                </span>
              </span>
            </span>
          }
        >
          <MomentList labelledBy={titleId}>
            {play.moments.map((moment, index) => {
              const happenedAt = getPlayMomentInstant(moment.event);

              return (
                <li key={moment.event.event_id ?? index} className="min-w-0">
                  <PlayMomentCard
                    context={context}
                    event={moment.event}
                    href={appRoutes.mainlinePlayHistoryMoment(
                      play.playId,
                      moment.event.event_id ?? "",
                    )}
                    when={
                      happenedAt ? (
                        <PlayMomentTime value={happenedAt} format="time" />
                      ) : null
                    }
                  />
                </li>
              );
            })}
          </MomentList>
        </SheetSection>
      );
    })}
  </div>
);

/*
 * The whole of a day, which pressing it in the activity history or pressing
 * one of its moments under Latest moments opens:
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
  contextByPlayId: HomeProfile["contextByPlayId"];
  /* The day or the moment that opened it: focus goes back there as it closes. */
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
