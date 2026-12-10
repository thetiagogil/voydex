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

  it("titles each Play by its name with its count, latest Play first", () => {
    const red = markup.indexOf(">Red run<");
    const blue = markup.indexOf(">Blue Nuzlocke<");

    expect(red).toBeGreaterThan(-1);
    expect(blue).toBeGreaterThan(red);
    expect(markup).toContain(">2 moments<");
    expect(markup).toContain(">1 moment<");
  });

  it("draws every moment as a Play's latest moments do, newest first within its Play", () => {
    const order = ["Boulder Badge", "Pikachu", "Lost Rattata to a crit"].map(
      (text) => markup.indexOf(text),
    );

    for (const index of order) expect(index).toBeGreaterThan(-1);
    expect(order).toEqual([...order].sort((left, right) => left - right));
    expect(markup.match(/<li class="min-w-0"/g)).toHaveLength(3);
    /* Its medallion inside the card at every size, from what its Play knows. */
    expect(markup).not.toContain("lg:hidden");
    expect(markup).toContain("https://assets.test/badges/boulder-badge.webp");
    /* Each card opens its moment in its Play's History. */
    expect(markup).toContain(
      'href="/app/plays/play/history?id=red#moment-badge"',
    );
    expect(markup).toContain(
      'href="/app/plays/play/history?id=blue#moment-note"',
    );
  });

  it("puts each Play's game cover by its title and says each moment's time", () => {
    /* The game's cover (its stand-in letter here) right before its name. */
    expect(markup).toMatch(
      /data-stand-in="R"[^>]*><\/span><\/span><span[^>]*><span id="activity-day-red"/,
    );
    expect(markup).toMatch(
      /data-stand-in="B"[^>]*><\/span><\/span><span[^>]*><span id="activity-day-blue"/,
    );
    expect(markup).toMatch(
      /<time dateTime="2026-11-18T11:00:00Z">[^<]*\d:\d\d/,
    );
    expect(markup).not.toContain(">Today<");
  });
});
