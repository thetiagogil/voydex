import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { HomeActivityDayMoments } from "./home-activity-day-sheet";
import {
  badge,
  caught,
  contextByPlayId,
  day,
  note,
} from "./home-activity-test-fixtures";

describe("HomeActivityDayMoments", () => {
  const markup = renderToStaticMarkup(
    <HomeActivityDayMoments
      contextByPlayId={contextByPlayId}
      day={day([badge, note, caught])}
    />,
  );

  it("heads each Play with its name and a link to its History, latest Play first", () => {
    const red = markup.indexOf(">Red run<");
    const blue = markup.indexOf(">Blue Nuzlocke<");

    expect(red).toBeGreaterThan(-1);
    expect(blue).toBeGreaterThan(red);
    expect(markup).toContain('href="/app/plays/play/history?id=red"');
    expect(markup).toContain('href="/app/plays/play/history?id=blue"');
  });

  it("draws every moment as its card, newest first within its Play", () => {
    const order = ["Boulder Badge", "Pikachu", "Lost Rattata to a crit"].map(
      (text) => markup.indexOf(text),
    );

    for (const index of order) expect(index).toBeGreaterThan(-1);
    expect(order).toEqual([...order].sort((left, right) => left - right));
    expect(markup.match(/<li class="min-w-0"/g)).toHaveLength(3);
    /* With what its Play knows: the badge's own picture. */
    expect(markup).toContain("https://assets.test/badges/boulder-badge.webp");
  });

  it("says when each moment happened by the time alone, as the day is the title", () => {
    expect(markup).toMatch(
      /<time dateTime="2026-11-18T11:00:00Z">[^<]*\d:\d\d/,
    );
    expect(markup).not.toContain(">Today<");
  });
});
