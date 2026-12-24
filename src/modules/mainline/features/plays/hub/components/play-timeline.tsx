import type { ReactNode } from "react";

import { formatPlayDate } from "@/modules/mainline/features/plays/shared/utils/play-formatters";
import { RangeHeading } from "@/shared/components/rows/range-heading";
import { landingProps } from "@/shared/utils/landing";
import { cn } from "@/shared/utils/cn";

/*
 * History's line: a Play's months on one dashed line, each month's moment
 * cards beside it, and where the Play began as the line's origin. Only
 * History draws it, where it joins the months: a short list of moments has
 * no line (`MomentList`).
 *
 * Below 1024px the line runs down a 24px column on the left, drawn once for
 * the whole list, and every card, month name and the start line up on one
 * edge beside it. From 1024px it runs down the middle in pieces: a stop's
 * mark sits on it with its name centred underneath, alone on its row, so
 * the line breaks at each month and no card is mistaken for another
 * month's. Under the name the month's cards step down the line, left then
 * right, each half a card below the last with its own dot on the line, so
 * two columns still read top to bottom.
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
      "before:timeline-line relative grid min-w-0 before:absolute before:inset-y-3.5 before:left-2.5 before:w-1 lg:before:hidden",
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
}) => (
  <li
    className={cn(
      "min-w-0 pb-6 last:pb-0",
      /*
       * From 1024px each stop draws its own piece of the line, from under
       * its name to the next stop's mark, so a name breaks the line.
       */
      "lg:after:timeline-line lg:relative lg:pb-10 lg:after:absolute lg:after:top-16 lg:after:bottom-1.5 lg:after:left-1/2 lg:after:w-1 lg:after:-translate-x-1/2",
      className,
    )}
  >
    {children}
  </li>
);

/*
 * A stop's head: its mark on the line, its words beside it, or from 1024px
 * centred under it.
 */
const PlayTimelineHead = ({
  children,
  mark,
}: {
  children: ReactNode;
  mark: string;
}) => (
  <div className="grid min-h-7 grid-cols-[24px_minmax(0,1fr)] items-center gap-3 sm:gap-4 lg:flex lg:min-h-16 lg:flex-col lg:justify-start lg:gap-1.5">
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
 * A month on the line: its mark, its name and how many moments, and the
 * month's moment cards: one column under it on phones, and from 1024px two
 * columns stepping down the line, never more, as a card says a line of its
 * moment's text, which needs the width.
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
        className={cn(
          "grid gap-3 pt-3 lg:grid-cols-2 lg:gap-x-14 lg:gap-y-4 lg:pt-4 lg:pl-0",
          besideLine,
        )}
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
  "data-tour": tour,
  id,
}: {
  children: ReactNode;
  className?: string;
  /* The name the tour points at it by. */
  "data-tour"?: string;
  /*
   * A moment's anchor, so a link to it (Home's moments, a day's moments, a
   * Collection "Before" row) lands here and marks it (`useLanding`).
   */
  id?: string;
}) => (
  <li
    {...landingProps(id)}
    data-tour={tour}
    className={cn(
      "landed-ring min-w-0",
      /*
       * From 1024px a card spans two rows of its month's grid, odd ones on
       * the left and even ones on the right, the second starting a row
       * down: each sits half a card below the last. Its dot is on the line,
       * in the middle of the 56px between the columns.
       */
      "lg:after:bg-mute lg:relative lg:row-span-2 lg:after:absolute lg:after:top-1/2 lg:after:size-2.5 lg:after:-translate-y-1/2 lg:after:rounded-full lg:odd:col-start-1 lg:odd:after:-right-8.25 lg:even:col-start-2 lg:even:after:-left-8.25 lg:nth-2:row-start-2",
      className,
    )}
  >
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
