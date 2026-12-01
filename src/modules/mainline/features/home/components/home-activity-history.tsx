"use client";

import {
  buildHomeActivityWeeks,
  formatHomeActivityDay,
  getHomeActivityMonthLabels,
  type HomeActivityDay,
} from "@/modules/mainline/features/home/data/home-activity-model";
import { useViewerClock } from "@/modules/mainline/features/plays/shared/client/use-viewer-clock";
import { IconTip } from "@/shared/components/icon-tip";
import { cn } from "@/shared/utils/cn";

/* Phones show the last half of the weeks, so each day stays a fair size. */
const PHONE_WEEKS = 13;

/*
 * A day with nothing is an empty square with a thin line. Any moment fills
 * it in blue, deeper the more there were, so a day with one moment never
 * reads like a day with none.
 */
const levelClassNames = [
  "border-lip border",
  "bg-calm/45",
  "bg-calm/70",
  "bg-calm",
] as const;

const describeDay = (day: HomeActivityDay) =>
  `${formatHomeActivityDay(day.day)} · ${day.count} ${day.count === 1 ? "moment" : "moments"}`;

/*
 * A square for each of the last 26 weeks' days, Sunday at the top, with the
 * months over the columns and a legend. Pointing at (or tabbing to) a day
 * with moments shows the app's white tip with the day and how many, and the
 * line under the grid always sums the weeks up.
 */
export const HomeActivityHistory = ({ instants }: { instants: string[] }) => {
  const { timeZone } = useViewerClock();
  const weeks = buildHomeActivityWeeks(instants, timeZone);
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
            const className = cn(
              "aspect-square rounded-[3px]",
              day.future ? "bg-transparent" : levelClassNames[day.level],
              hiddenOnPhone(weekIndex),
            );

            return day.count ? (
              <IconTip
                key={day.day}
                label={describeDay(day)}
                trigger={
                  <button
                    type="button"
                    aria-label={describeDay(day)}
                    className={cn(className, "focus-ring")}
                  />
                }
              />
            ) : (
              <span key={day.day} aria-hidden className={className} />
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
          {levelClassNames.map((levelClassName) => (
            <span
              key={levelClassName}
              className={cn("size-3 rounded-[3px]", levelClassName)}
            />
          ))}
          More
        </p>
      </div>
    </div>
  );
};
