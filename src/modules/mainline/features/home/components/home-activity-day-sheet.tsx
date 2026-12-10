"use client";

import type { RefObject } from "react";

import { appRoutes } from "@/config/routes";
import { describeHomeActivityCount } from "@/modules/mainline/features/home/components/home-activity-day-tip";
import {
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
import { SectionHead } from "@/shared/components/section-head";

/*
 * Every moment of a day, by Play: each Play with a moment that day (the
 * Play with the latest one first, a link to its History beside its name)
 * and its moments, newest first, each the moment card every page draws,
 * with the time it happened. Nothing is left out.
 */
export const HomeActivityDayMoments = ({
  contextByPlayId,
  day,
}: {
  contextByPlayId: HomeActivity["contextByPlayId"];
  day: HomeActivityDay;
}) => (
  <div className="flex flex-col gap-6">
    {groupHomeActivityDay(day.moments).map((play) => {
      const entries = contextByPlayId[play.playId];
      const context = entries ? toPlayMomentContext(entries) : undefined;
      const titleId = `activity-day-${play.playId}`;

      return (
        <section
          key={play.playId}
          aria-labelledby={titleId}
          className="flex flex-col gap-3"
        >
          <SectionHead
            headingLevel={3}
            title={play.playName}
            titleId={titleId}
            more={{
              href: appRoutes.mainlinePlayHistory(play.playId),
              label: "History",
            }}
          />
          <ul aria-labelledby={titleId} className="flex flex-col gap-3">
            {play.moments.map((moment, index) => {
              const happenedAt = getPlayMomentInstant(moment.event);

              return (
                <li key={moment.event.event_id ?? index} className="min-w-0">
                  <PlayMomentRow
                    context={context}
                    event={moment.event}
                    variant="card"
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
        </section>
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
