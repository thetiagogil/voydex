import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { HomeActivityHistory } from "./home-activity-history";

/* Two moments today and one yesterday, in the time zone the server reads. */
const now = Date.now();
const instants = [
  new Date(now).toISOString(),
  new Date(now - 60_000).toISOString(),
  new Date(now - 86_400_000).toISOString(),
];

const render = (given: string[]) =>
  renderToStaticMarkup(<HomeActivityHistory instants={given} />);

const daysOf = (markup: string) =>
  [
    ...markup.matchAll(
      /<(?:span aria-hidden="true"|button)[^>]*class="(aspect-square[^"]*)"/g,
    ),
  ].map(([, className]) => className);

describe("HomeActivityHistory", () => {
  it("draws a day with nothing as an empty square with a thin line", () => {
    const days = daysOf(render(instants));
    const empty = days.filter((className) => className.includes("border-lip"));

    expect(empty.length).toBeGreaterThan(100);
    for (const className of empty) expect(className).not.toMatch(/bg-calm/);
  });

  it("fills any day with a moment in blue, so one moment never reads as none", () => {
    const filled = daysOf(render(instants)).filter((className) =>
      className.includes("bg-calm"),
    );

    expect(filled).toHaveLength(2);
    for (const className of filled) expect(className).not.toContain("border");
  });

  it("names a day with moments in the app's tip, not in the line under the grid", () => {
    const markup = render(instants);

    expect(markup.match(/data-slot="tooltip-trigger"/g)).toHaveLength(2);
    expect(markup).toMatch(
      /aria-label="[A-Z][a-z]{2}, [A-Z][a-z]{2} \d+, \d{4} · 2 moments"/,
    );
    expect(markup).not.toContain("aria-live");
    expect(markup).toContain("Moments on 2 days in the last 26 weeks");
  });

  it("sums up an empty half year and offers no tips", () => {
    const markup = render([]);

    expect(markup).toContain("Nothing recorded in the last 26 weeks");
    expect(markup).not.toContain("tooltip-trigger");
  });
});
