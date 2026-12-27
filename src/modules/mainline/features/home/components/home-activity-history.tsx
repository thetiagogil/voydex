"use client";

import { useRef, useState } from "react";

import { HomeActivityDaySheet } from "@/modules/mainline/features/home/components/home-activity-day-sheet";
import {
  describeHomeActivityCount,
  HomeActivityDayTip,
} from "@/modules/mainline/features/home/components/home-activity-day-tip";
import {
  buildHomeActivityWeeks,
  findHomeActivitySheetDay,
  formatHomeActivityDay,
  getHomeActivityMonthLabels,
  type HomeActivityDay,
} from "@/modules/mainline/features/home/data/home-activity-model";
import type { HomeProfile } from "@/modules/mainline/features/home/types";
import { useViewerClock } from "@/modules/mainline/features/plays/shared/client/use-viewer-clock";
import {
  ActivitySquare,
  ActivitySquareButton,
  activityLevels,
} from "@/shared/components/labels/activity-square";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { cn } from "@/shared/utils/cn";

/* Phones show the last half of the weeks, so each day stays a fair size. */
const PHONE_WEEKS = 13;

const describeDay = (day: HomeActivityDay) =>
  `${formatHomeActivityDay(day.day)}, ${describeHomeActivityCount(day)}`;

/*
 * A square for each of the last 26 weeks' days, Sunday at the top, with the
 * months over the columns and a legend. Pointing at or tabbing to a day
 * with moments opens its tip card: what happened that day, in which Plays.
 * Pressing it (a tap on a phone) opens every moment of the day in a sheet.
 * The line under the grid always sums the weeks up.
 */
export const HomeActivityHistory = ({
  contextByPlayId,
  moments,
}: {
  contextByPlayId: HomeProfile["contextByPlayId"];
  moments: HomeProfile["activityMoments"];
}) => {
  const { timeZone } = useViewerClock();
  const weeks = buildHomeActivityWeeks(moments, timeZone);
  /* The day the sheet shows, kept while it closes. */
  const [sheetDay, setSheetDay] = useState<HomeActivityDay | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  /* The day that opened it, where focus goes back as it closes. */
  const opener = useRef<HTMLButtonElement | null>(null);
  const months = getHomeActivityMonthLabels(weeks);
  const activeDays = weeks.flat().filter((day) => day.count > 0);
  const hiddenOnPhone = (weekIndex: number) =>
    weekIndex < weeks.length - PHONE_WEEKS && "max-sm:hidden";

  return (
    <div className="flex flex-col gap-2">
      <div
        aria-hidden
        className="text-ink-3 copy-meta grid auto-cols-fr grid-flow-col gap-1 sm:gap-1.5"
      >
        {months.map((month, weekIndex) => (
          <span
            key={weeks[weekIndex][0].day}
            className={cn(
              "overflow-visible whitespace-nowrap",
              hiddenOnPhone(weekIndex),
            )}
          >
            {month ?? ""}
          </span>
        ))}
      </div>
      <div
        role="group"
        aria-label="Activity history"
        /* A chart's squares: under a phone's 44px tap, each with its tip. */
        data-small-marks
        className="grid auto-cols-fr grid-flow-col grid-rows-7 gap-1 sm:gap-1.5"
      >
        {weeks.flatMap((week, weekIndex) =>
          week.map((day) => {
            const className = cn(hiddenOnPhone(weekIndex));

            return day.count ? (
              <ExplanatoryTip
                key={day.day}
                /* A press opens the whole day, not a pinned tip. */
                pinOnPress={false}
                content={
                  <HomeActivityDayTip
                    contextByPlayId={contextByPlayId}
                    day={day}
                  />
                }
                trigger={
                  <ActivitySquareButton
                    level={day.level}
                    future={day.future}
                    aria-label={describeDay(day)}
                    aria-haspopup="dialog"
                    className={className}
                    onClick={(event) => {
                      opener.current = event.currentTarget;
                      setSheetDay(day);
                      setSheetOpen(true);
                    }}
                  />
                }
              />
            ) : (
              <ActivitySquare
                key={day.day}
                level={day.level}
                future={day.future}
                className={className}
              />
            );
          }),
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-ink-2 copy-note">
          {activeDays.length
            ? `Moments on ${activeDays.length} ${activeDays.length === 1 ? "day" : "days"} in the last ${weeks.length} weeks`
            : `Nothing recorded in the last ${weeks.length} weeks`}
        </p>
        <p aria-hidden className="text-ink-3 copy-meta flex items-center gap-1">
          Less
          {activityLevels.map((level) => (
            <ActivitySquare key={level} legend level={level} />
          ))}
          More
        </p>
      </div>
      <HomeActivityDaySheet
        contextByPlayId={contextByPlayId}
        day={findHomeActivitySheetDay(activeDays, sheetDay)}
        finalFocus={opener}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  );
};
