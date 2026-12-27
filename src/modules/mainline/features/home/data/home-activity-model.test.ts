import { describe, expect, it } from "vitest";

import type { HomeMoment } from "@/modules/mainline/features/home/types";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";

import {
  buildHomeActivityWeeks,
  countHomeActivityKinds,
  findHomeActivitySheetDay,
  formatHomeActivityDay,
  formatHomeMomentAge,
  getHomeActivityMonthLabels,
  getHomeActivityStart,
  getHomeMomentDay,
  getHomeMomentsStart,
  groupHomeActivityDay,
  type HomeActivityDay,
} from "./home-activity-model";

/* A moment in a Play, recorded at one time and dated another (or not). */
const moment = (
  createdAt: string,
  {
    happenedAt = null,
    id = createdAt,
    playId = "red",
  }: { happenedAt?: string | null; id?: string; playId?: string } = {},
): HomeMoment => ({
  coverImageUrl: null,
  event: {
    created_at: createdAt,
    event_id: id,
    happened_at: happenedAt,
    play_id: playId,
    timeline_order: 0,
  } as unknown as MainlinePlayTimelineEvent,
  gameName: `Game of ${playId}`,
  gameSlug: null,
  playName: `Play ${playId}`,
});

describe("getHomeActivityStart", () => {
  it("reads from a day before the grid's first day, so no time zone cuts it short", () => {
    /*
     * The furthest back the grid reaches from now: the first minute of a
     * Saturday in the zone furthest ahead, whose first day starts 181 days
     * earlier.
     */
    const now = new Date("2026-11-20T10:00:00Z");
    const start = getHomeActivityStart(now);
    const [firstWeek] = buildHomeActivityWeeks([], "Pacific/Kiritimati", now);

    expect(firstWeek[0].day).toBe("2026-05-24");
    expect(start.toISOString()).toBe("2026-05-21T10:00:00.000Z");
    expect(Date.parse(`${firstWeek[0].day}T00:00:00+14:00`)).toBeGreaterThan(
      start.getTime(),
    );
  });
});

describe("getHomeMomentsStart", () => {
  const now = new Date("2026-11-20T10:00:00Z");

  it("starts with the grid while the latest moments are inside it", () => {
    expect(
      getHomeMomentsStart([moment("2026-11-18T09:00:00Z").event], now),
    ).toEqual(getHomeActivityStart(now));
    expect(getHomeMomentsStart([], now)).toEqual(getHomeActivityStart(now));
  });

  it("reaches back past the day of an older latest moment, so its whole day is read", () => {
    expect(
      getHomeMomentsStart(
        [
          moment("2025-03-02T09:00:00Z").event,
          moment("2025-03-01T09:00:00Z").event,
        ],
        now,
      ).toISOString(),
    ).toBe("2025-02-27T09:00:00.000Z");
  });

  it("goes by when the moment happened, not when it was recorded", () => {
    expect(
      getHomeMomentsStart(
        [
          moment("2026-11-18T09:00:00Z", { happenedAt: "2024-01-10T12:00:00Z" })
            .event,
        ],
        now,
      ).toISOString(),
    ).toBe("2024-01-08T12:00:00.000Z");
  });
});

describe("getHomeMomentDay", () => {
  const now = new Date("2026-11-20T10:00:00Z");

  it("is every moment of that day across the Plays, newest first", () => {
    const opened = moment("2026-11-18T09:00:00Z");
    const later = moment("2026-11-18T21:00:00Z", { playId: "blue" });
    const day = getHomeMomentDay(
      opened,
      [moment("2026-11-17T09:00:00Z"), opened, later],
      "UTC",
      now,
    );

    expect(day).toMatchObject({ count: 2, day: "2026-11-18", future: false });
    expect(day?.moments).toEqual([later, opened]);
  });

  it("splits days where the viewer's do", () => {
    const opened = moment("2026-11-18T23:30:00Z");
    const next = moment("2026-11-19T08:00:00Z");

    expect(
      getHomeMomentDay(opened, [opened, next], "Asia/Tokyo", now),
    ).toMatchObject({ count: 2, day: "2026-11-19" });
    expect(getHomeMomentDay(opened, [opened, next], "UTC", now)?.count).toBe(1);
  });

  it("is the moment alone once the rest is gone, never a blank day", () => {
    const opened = moment("2026-11-18T09:00:00Z");

    expect(getHomeMomentDay(opened, [], "UTC", now)?.moments).toEqual([opened]);
  });

  it("has no day for a moment with no time", () => {
    expect(getHomeMomentDay(moment(""), [], "UTC", now)).toBeNull();
  });
});

describe("countHomeActivityKinds", () => {
  const kind = (slug: string, index: number) => {
    const entry = moment(`2026-11-18T0${index}:00:00Z`);

    return {
      ...entry,
      event: {
        ...entry.event,
        event_type_name: "Something new",
        event_type_slug: slug,
        pokemon_refs: [],
        title: "A moment",
      },
    };
  };

  it("counts a Play's moments by kind, in History's order, unknown kinds last", () => {
    expect(
      countHomeActivityKinds(
        [
          "pokemon_added",
          "journal_note",
          "pokemon_evolved",
          "something_new",
          "story_milestone",
          "story_milestone",
          "pokemon_retired",
        ].map(kind),
      ),
    ).toEqual([
      { count: 2, label: "Story" },
      { count: 3, label: "Team" },
      { count: 1, label: "Notes" },
      { count: 1, label: "Something new" },
    ]);
  });

  it("counts nothing for no moments", () => {
    expect(countHomeActivityKinds([])).toEqual([]);
  });
});

describe("groupHomeActivityDay", () => {
  it("lists the Play with the day's latest moment first, each Play's moments newest first", () => {
    const plays = groupHomeActivityDay([
      moment("2026-11-18T08:00:00Z", { id: "red-1" }),
      moment("2026-11-18T09:00:00Z", { id: "blue-1", playId: "blue" }),
      moment("2026-11-18T10:00:00Z", { id: "red-2" }),
      moment("2026-11-18T07:00:00Z", { id: "blue-0", playId: "blue" }),
    ]);

    expect(plays.map((play) => play.playName)).toEqual([
      "Play red",
      "Play blue",
    ]);
    expect(plays[0]).toMatchObject({ gameName: "Game of red", playId: "red" });
    expect(
      plays.map((play) => play.moments.map((entry) => entry.event.event_id)),
    ).toEqual([
      ["red-2", "red-1"],
      ["blue-1", "blue-0"],
    ]);
  });

  it("has no Plays for a day with nothing", () => {
    expect(groupHomeActivityDay([])).toEqual([]);
  });
});

describe("buildHomeActivityWeeks", () => {
  /* Thursday 20 November 2026, midday UTC. */
  const now = new Date("2026-11-20T12:00:00Z");

  it("ends on the week with today, Sunday first, later days empty", () => {
    const weeks = buildHomeActivityWeeks([], "UTC", now, 2);
    const last = weeks.at(-1) ?? [];

    expect(weeks).toHaveLength(2);
    expect(weeks[0][0].day).toBe("2026-11-08");
    expect(last[0].day).toBe("2026-11-15");
    expect(last[4]).toMatchObject({ day: "2026-11-19", future: false });
    expect(last[5]).toMatchObject({ day: "2026-11-20", future: false });
    expect(last[6]).toMatchObject({ day: "2026-11-21", future: true });
  });

  it("counts moments per day in the viewer's time zone", () => {
    const moments = [
      "2026-11-18T10:00:00Z",
      "2026-11-18T11:00:00Z",
      "2026-11-18T12:00:00Z",
      "2026-11-18T13:00:00Z",
      /* 23:30 UTC is the next day in Tokyo. */
      "2026-11-16T23:30:00Z",
      "2025-01-01T10:00:00Z",
    ].map((instant) => moment(instant));
    const utc = buildHomeActivityWeeks(moments, "UTC", now, 2).flat();
    const tokyo = buildHomeActivityWeeks(moments, "Asia/Tokyo", now, 2).flat();
    const find = (days: typeof utc, day: string) =>
      days.find((entry) => entry.day === day);

    expect(find(utc, "2026-11-18")).toMatchObject({ count: 4, level: 3 });
    expect(find(utc, "2026-11-16")).toMatchObject({ count: 1, level: 1 });
    expect(find(tokyo, "2026-11-17")).toMatchObject({ count: 1, level: 1 });
    expect(utc.reduce((total, entry) => total + entry.count, 0)).toBe(5);
  });

  it("counts a moment on the date it was given, not when it was recorded", () => {
    const days = buildHomeActivityWeeks(
      [
        moment("2026-11-19T09:00:00Z", { happenedAt: "2026-11-17T09:00:00Z" }),
        /* Dated before the grid: it draws nowhere. */
        moment("2026-11-19T10:00:00Z", { happenedAt: "2024-03-01T09:00:00Z" }),
        moment("not a time"),
      ],
      "UTC",
      now,
      2,
    ).flat();

    expect(days.find((entry) => entry.day === "2026-11-17")?.count).toBe(1);
    expect(days.find((entry) => entry.day === "2026-11-19")?.count).toBe(0);
    expect(days.reduce((total, entry) => total + entry.count, 0)).toBe(1);
  });

  it("keeps each day's moments, newest first, whatever order they came in", () => {
    const days = buildHomeActivityWeeks(
      [
        moment("2026-11-18T08:00:00Z", { id: "morning" }),
        moment("2026-11-18T20:00:00Z", { id: "evening" }),
        moment("2026-11-18T12:00:00Z", { id: "noon" }),
      ],
      "UTC",
      now,
      2,
    ).flat();
    const day = days.find((entry) => entry.day === "2026-11-18");

    expect(day?.moments.map((entry) => entry.event.event_id)).toEqual([
      "evening",
      "noon",
      "morning",
    ]);
    expect(day?.count).toBe(3);
    expect(days.find((entry) => entry.day === "2026-11-17")?.moments).toEqual(
      [],
    );
  });

  it("labels a week column where its month starts", () => {
    const labels = getHomeActivityMonthLabels(
      buildHomeActivityWeeks([], "UTC", now, 6),
    );

    expect(labels).toEqual(["Oct", null, null, "Nov", null, null]);
  });

  it("drops the first column's month when the next one starts right beside it", () => {
    /* The grid opens on October's last week: "Oct" would run into "Nov". */
    const labels = getHomeActivityMonthLabels(
      buildHomeActivityWeeks([], "UTC", now, 4),
    );

    expect(labels).toEqual([null, "Nov", null, null]);
  });
});

describe("formatHomeMomentAge", () => {
  const now = new Date("2026-11-20T12:00:00Z");

  it("says how long ago, in a feed's words", () => {
    expect(formatHomeMomentAge("2026-11-20T08:00:00Z", "UTC", now)).toBe(
      "today",
    );
    expect(formatHomeMomentAge("2026-11-19T08:00:00Z", "UTC", now)).toBe(
      "yesterday",
    );
    expect(formatHomeMomentAge("2026-11-16T08:00:00Z", "UTC", now)).toBe(
      "4 days ago",
    );
    expect(formatHomeMomentAge("2026-10-30T08:00:00Z", "UTC", now)).toBe(
      "3 weeks ago",
    );
    expect(formatHomeMomentAge("2025-05-20T08:00:00Z", "UTC", now)).toBe(
      "a year ago",
    );
    expect(formatHomeMomentAge(null, "UTC", now)).toBeNull();
  });

  it("reads a day in full", () => {
    expect(formatHomeActivityDay("2026-11-16")).toBe("Mon, Nov 16, 2026");
  });
});

describe("findHomeActivitySheetDay", () => {
  const opened: HomeActivityDay = {
    count: 1,
    day: "2026-12-10",
    future: false,
    level: 1,
    moments: [],
  };

  it("shows the day as it is now, once it has new moments", () => {
    const now: HomeActivityDay = { ...opened, count: 2, level: 2 };

    expect(findHomeActivitySheetDay([now], opened)).toBe(now);
  });

  it("keeps the day it opened on when that day left the weeks", () => {
    expect(findHomeActivitySheetDay([], opened)).toBe(opened);
  });

  it("shows nothing before a day was opened", () => {
    expect(findHomeActivitySheetDay([opened], null)).toBeNull();
  });
});
