"use client";

import type { RefObject } from "react";

import { describeHomeActivityCount } from "@/modules/mainline/features/home/components/home-activity-day-tip";
import { HomeMomentCard } from "@/modules/mainline/features/home/components/home-moment-card";
import {
  formatHomeActivityDay,
  groupHomeActivityDay,
  type HomeActivityDay,
} from "@/modules/mainline/features/home/data/home-activity-model";
import { OverlaySheet } from "@/shared/components/overlay-sheet";
import { SheetSection } from "@/shared/components/sheet-section";

/*
 * Every moment of a day, by Play: each Play with a moment that day (the Play
 * with the latest one first) under its name as a title, then its moments,
 * newest first, as Home's latest moments draw them, each with the time it
 * happened and opening it in the Play's History. Nothing is left out.
 */
export const HomeActivityDayMoments = ({ day }: { day: HomeActivityDay }) => (
  <div className="flex flex-col gap-6">
    {groupHomeActivityDay(day.moments).map((play) => {
      const titleId = `activity-day-${play.playId}`;

      return (
        <SheetSection
          key={play.playId}
          className="gap-3"
          title={<span id={titleId}>{play.playName}</span>}
          aside={`${play.moments.length} ${play.moments.length === 1 ? "moment" : "moments"}`}
        >
          <ul aria-labelledby={titleId} className="flex flex-col gap-3">
            {play.moments.map((moment, index) => (
              <li key={moment.event.event_id ?? index} className="min-w-0">
                <HomeMomentCard inDay moment={moment} />
              </li>
            ))}
          </ul>
        </SheetSection>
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
  day,
  finalFocus,
  onOpenChange,
  open,
}: {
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
    {day ? <HomeActivityDayMoments day={day} /> : null}
  </OverlaySheet>
);
