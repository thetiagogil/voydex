import type { ReactNode } from "react";

import { formatPlayDate } from "@/modules/mainline/features/plays/shared/utils/play-formatters";
import { RangeHeading } from "@/shared/components/range-heading";
import { landingProps } from "@/shared/utils/landing";
import { cn } from "@/shared/utils/cn";

/*
 * History's line: a Play's months on one dashed line, each month's moment
 * cards beside it, and where the Play began as the line's origin. Only
 * History draws it, where it joins the months: a short list of moments has
 * no line (`MomentList`). The line runs down a 24px column, from the first
 * stop's mark to the last one's, and every card, month name and the start
 * line up on one edge beside it. It is drawn once for the whole list, so
 * its dashes keep their rhythm.
 */
export const PlayTimeline = ({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  /* Names the list. */
  label: string;
}) => (
  <ol
    aria-label={label}
    className={cn(
      "before:timeline-line relative grid min-w-0 before:absolute before:inset-y-3.5 before:left-2.5 before:w-1",
      className,
    )}
  >
    {children}
  </ol>
);

/* One stop on the line: a month, or where the Play began. */
const PlayTimelineStop = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => <li className={cn("min-w-0 pb-6 last:pb-0", className)}>{children}</li>;

/* A stop's head: its mark on the line, its words beside it. */
const PlayTimelineHead = ({
  children,
  mark,
}: {
  children: ReactNode;
  mark: string;
}) => (
  <div className="grid min-h-7 grid-cols-[24px_minmax(0,1fr)] items-center gap-3 sm:gap-4">
    <span
      aria-hidden
      className={cn("relative mx-auto size-4.5 rounded-full", mark)}
    />
    {children}
  </div>
);

/* Beside the line: where a stop's cards and words start. */
const besideLine = "pl-9 sm:pl-10";

/*
 * A month on the line: its mark, its name and how many moments, and under it
 * the month's moment cards, one column on phones and two from 1024px, never
 * more: a card says a line of its moment's text, which needs the width.
 */
export const PlayTimelineMonth = ({
  children,
  count,
  label,
  titleId,
}: {
  /* The month's moments, each a `PlayTimelineMoment`. */
  children?: ReactNode;
  count: number;
  label: string;
  titleId: string;
}) => (
  <PlayTimelineStop>
    <PlayTimelineHead mark="bg-surface inset-ring-mute inset-ring-[3px]">
      <RangeHeading
        headingLevel={3}
        title={label}
        titleId={titleId}
        count={`${count} ${count === 1 ? "moment" : "moments"}`}
      />
    </PlayTimelineHead>
    {children ? (
      <ol
        aria-labelledby={titleId}
        className={cn("grid gap-3 pt-3 lg:grid-cols-2 lg:gap-4", besideLine)}
      >
        {children}
      </ol>
    ) : null}
  </PlayTimelineStop>
);

/* One moment card in a month. */
export const PlayTimelineMoment = ({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  /*
   * A moment's anchor, so a link to it (Home's moments, a day's moments, a
   * Collection "Before" row) lands here and marks it (`useLanding`).
   */
  id?: string;
}) => (
  <li {...landingProps(id)} className={cn("landed-ring min-w-0", className)}>
    {children}
  </li>
);

/*
 * Where the Play began: the line's origin, below the months when the newest
 * come first, above them when the oldest do. Its mark wears the accent.
 */
export const PlayTimelineStart = ({
  startedOn,
}: {
  startedOn: string | null;
}) => {
  const startedOnLabel = formatPlayDate(startedOn, "");

  return (
    <PlayTimelineStop>
      <PlayTimelineHead mark="bg-action">
        <RangeHeading
          headingLevel={3}
          title="Started"
          count={startedOnLabel || undefined}
        />
      </PlayTimelineHead>
    </PlayTimelineStop>
  );
};
