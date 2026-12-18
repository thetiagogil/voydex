import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { StatTile } from "./stat-tile";

/* Each line of the tile, in the order a screen reader reads it. */
const linesOf = (html: string) =>
  [...html.matchAll(/<p[^>]*>(.*?)<\/p>/g)].map((match) => match[1]);

describe("StatTile", () => {
  it("puts the figure first, then its label, then what it means", () => {
    const html = renderToStaticMarkup(
      <StatTile label="Plays" value="12">
        3 finished
      </StatTile>,
    );

    expect(linesOf(html)).toEqual(["12", "Plays", "3 finished"]);
  });

  it("puts the label above the figure when asked, in reading order too", () => {
    const html = renderToStaticMarkup(
      <StatTile label="Started on" labelFirst value="May 28, 2025">
        Last updated
      </StatTile>,
    );

    expect(linesOf(html)).toEqual([
      "Started on",
      "May 28, 2025",
      "Last updated",
    ]);
  });
});
