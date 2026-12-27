import type { HomeMoment } from "@/modules/mainline/features/home/types";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";
import { getPlayMomentRecord } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import {
  comparePlayMoments,
  getPlayCalendarDay,
  getPlayMomentInstant,
} from "@/modules/mainline/features/plays/shared/utils/play-moment-date";

/* How many weeks of days Home's activity history shows. */
export const HOME_ACTIVITY_WEEKS = 26;

/*
 * The most moments a day's tip lists one by one. A busier day sums each
 * Play up by kind instead, so the tip stays short and nothing is cut.
 */
export const HOME_ACTIVITY_LISTED_MOMENTS = 6;

/* The most Plays a busy day's tip names: the rest are counted. */
export const HOME_ACTIVITY_LISTED_PLAYS = 5;

export type HomeActivityDay = {
  count: number;
  /* "YYYY-MM-DD" in the viewer's time zone. */
  day: string;
  /* A day after today, in the last week: drawn empty. */
  future: boolean;
  /* 0 nothing, 1 one moment, 2 two or three, 3 four or more. */
  level: 0 | 1 | 2 | 3;
  /* The day's moments, newest first. */
  moments: HomeMoment[];
};

/* One Play's moments on a day, for the day's tip. */
export type HomeActivityPlay = {
  coverImageUrl: string | null;
  gameName: string;
  gameSlug: string | null;
  /* Newest first. */
  moments: HomeMoment[];
  playId: string;
  playName: string;
};

const dayMs = 86_400_000;

const shiftDay = (day: string, days: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * dayMs)
    .toISOString()
    .slice(0, 10);

const toLevel = (count: number): HomeActivityDay["level"] =>
  count >= 4 ? 3 : count >= 2 ? 2 : count === 1 ? 1 : 0;

/*
 * Where Home's read of moments for the activity history starts: a day
 * before the grid's first day can be in any time zone, so no day it draws
 * is ever short.
 */
export const getHomeActivityStart = (
  now = new Date(),
  weeks = HOME_ACTIVITY_WEEKS,
) => new Date(now.getTime() - (weeks * 7 + 1) * dayMs);

/*
 * Where that read starts so the whole day of each of the latest moments is
 * in it too: further back when they are older than the grid (a trainer back
 * after a long break), as a press on one opens its day. Two days back, as
 * the day the clocks go back is longer than 24 hours.
 */
export const getHomeMomentsStart = (
  latest: MainlinePlayTimelineEvent[],
  now = new Date(),
) =>
  new Date(
    Math.min(
      getHomeActivityStart(now).getTime(),
      ...latest.flatMap((event) => {
        const time = Date.parse(getPlayMomentInstant(event) ?? "");

        return Number.isNaN(time) ? [] : [time - 2 * dayMs];
      }),
    ),
  );

/* The day a moment happened on, "YYYY-MM-DD" in the viewer's time zone. */
const getMomentDay = (moment: HomeMoment, timeZone: string) => {
  const instant = getPlayMomentInstant(moment.event);
  const date = instant ? new Date(instant) : null;

  return date && !Number.isNaN(date.getTime())
    ? getPlayCalendarDay(timeZone, date)
    : null;
};

/* A day with its moments, newest first. */
const toActivityDay = (
  day: string,
  today: string,
  moments: HomeMoment[],
): HomeActivityDay => ({
  count: moments.length,
  day,
  future: day > today,
  level: toLevel(moments.length),
  moments: [...moments].sort((left, right) =>
    comparePlayMoments(right.event, left.event),
  ),
});

/*
 * The whole day one moment happened on, for the sheet it opens: every
 * moment recorded that day, not only the latest few Home lists. Gone from
 * them (a backup replaced them), the moment alone, never a blank sheet.
 */
export const getHomeMomentDay = (
  moment: HomeMoment,
  moments: HomeMoment[],
  timeZone: string,
  now = new Date(),
): HomeActivityDay | null => {
  const day = getMomentDay(moment, timeZone);

  if (!day) return null;

  const dayMoments = moments.filter(
    (other) => getMomentDay(other, timeZone) === day,
  );

  return toActivityDay(
    day,
    getPlayCalendarDay(timeZone, now),
    dayMoments.length ? dayMoments : [moment],
  );
};

/*
 * The last weeks as columns of seven days, Sunday at the top, the week with
 * today last: each day with the moments that happened on it, newest first,
 * counted in the viewer's time zone.
 */
export const buildHomeActivityWeeks = (
  moments: HomeMoment[],
  timeZone: string,
  now = new Date(),
  weeks = HOME_ACTIVITY_WEEKS,
): HomeActivityDay[][] => {
  const today = getPlayCalendarDay(timeZone, now);
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const lastDay = shiftDay(today, 6 - weekday);
  const firstDay = shiftDay(lastDay, -(weeks * 7 - 1));
  const byDay = new Map<string, HomeMoment[]>();

  for (const moment of moments) {
    const day = getMomentDay(moment, timeZone);

    if (day && day >= firstDay && day <= today) {
      const dayMoments = byDay.get(day);

      if (dayMoments) dayMoments.push(moment);
      else byDay.set(day, [moment]);
    }
  }

  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, offset) => {
      const day = shiftDay(firstDay, week * 7 + offset);

      return toActivityDay(day, today, byDay.get(day) ?? []);
    }),
  );
};

/*
 * A day's moments by Play, for its tip: the Play with the day's latest
 * moment first, each Play's moments newest first.
 */
export const groupHomeActivityDay = (
  moments: HomeMoment[],
): HomeActivityPlay[] => {
  const plays = new Map<string, HomeActivityPlay>();

  for (const moment of [...moments].sort((left, right) =>
    comparePlayMoments(right.event, left.event),
  )) {
    const playId = moment.event.play_id ?? "";
    const play = plays.get(playId);

    if (play) {
      play.moments.push(moment);
    } else {
      plays.set(playId, {
        coverImageUrl: moment.coverImageUrl,
        gameName: moment.gameName,
        gameSlug: moment.gameSlug,
        moments: [moment],
        playId,
        playName: moment.playName,
      });
    }
  }

  return [...plays.values()];
};

/*
 * How long ago a moment happened, in the words a feed uses: "today",
 * "yesterday", "4 days ago", "3 weeks ago", "2 months ago", "a year ago".
 */
export const formatHomeMomentAge = (
  instant: string | null,
  timeZone: string,
  now = new Date(),
): string | null => {
  const date = instant ? new Date(instant) : null;

  if (!date || Number.isNaN(date.getTime())) {
    return null;
  }

  const days = Math.round(
    (Date.parse(`${getPlayCalendarDay(timeZone, now)}T00:00:00Z`) -
      Date.parse(`${getPlayCalendarDay(timeZone, date)}T00:00:00Z`)) /
      dayMs,
  );
  const count = (value: number, unit: string) =>
    value === 1 ? `a ${unit} ago` : `${value} ${unit}s ago`;

  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return count(Math.round(days / 7), "week");
  if (days < 365) return count(Math.max(1, Math.round(days / 30)), "month");

  return count(Math.floor(days / 365), "year");
};

/* "Sun, Nov 16, 2026": a day of the activity history, read in full. */
export const formatHomeActivityDay = (day: string) =>
  new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    weekday: "short",
    year: "numeric",
  }).format(new Date(`${day}T00:00:00Z`));

/* A month's name is about three columns wide. */
const monthLabelWeeks = 3;

/*
 * The month each week column starts, shown once where the month changes.
 * The first column's month gives way when the next one starts within its
 * label's width (the grid opened on a month's last week or two), so two
 * names never run into each other.
 */
export const getHomeActivityMonthLabels = (weeks: HomeActivityDay[][]) => {
  const labels = weeks.map((week, index) => {
    const month = week[0].day.slice(0, 7);
    const previous = index ? weeks[index - 1][0].day.slice(0, 7) : null;

    return month !== previous
      ? new Intl.DateTimeFormat("en-US", {
          month: "short",
          timeZone: "UTC",
        }).format(new Date(`${week[0].day}T00:00:00Z`))
      : null;
  });

  if (labels.slice(1, monthLabelWeeks).some(Boolean)) labels[0] = null;

  return labels;
};

/* The kinds as History's filters name and order them. */
const kindOrder = ["Story", "Team", "Notes"];

/*
 * A Play's moments on a busy day, counted by kind as History's filters name
 * them: "Story 3", "Team 12", "Notes 1", in that order, any other kind
 * after.
 */
export const countHomeActivityKinds = (moments: HomeMoment[]) => {
  const counts = new Map<string, number>();

  for (const moment of moments) {
    const { label } = getPlayMomentRecord(moment.event);
    const kind = label === "Note" ? "Notes" : label;

    counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }

  const rank = (kind: string) => {
    const index = kindOrder.indexOf(kind);

    return index === -1 ? kindOrder.length : index;
  };

  return [...counts]
    .map(([label, count]) => ({ count, label }))
    .sort(
      (left, right) =>
        rank(left.label) - rank(right.label) ||
        left.label.localeCompare(right.label),
    );
};

/*
 * The day a day's sheet shows: the day as it is now, so a moment recorded
 * meanwhile shows. Gone from the weeks (a backup replaced them, or the
 * weeks moved on at midnight), the day it opened on, never a blank sheet.
 */
export const findHomeActivitySheetDay = (
  days: HomeActivityDay[],
  opened: HomeActivityDay | null,
) => days.find((day) => day.day === opened?.day) ?? opened;
