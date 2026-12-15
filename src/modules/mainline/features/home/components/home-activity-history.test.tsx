import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { HomeMoment } from "@/modules/mainline/features/home/types";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";

import { HomeActivityHistory } from "./home-activity-history";

/* A moment recorded at a time, in a Play, as the timeline reads it. */
const moment = (
  createdAt: string,
  fields: Partial<Record<string, unknown>> = {},
): HomeMoment => ({
  coverImageUrl: null,
  event: {
    body: null,
    created_at: createdAt,
    event_id: createdAt,
    event_type_name: null,
    event_type_slug: "journal_note",
    happened_at: null,
    milestone_id: null,
    play_id: "red",
    pokemon_refs: [],
    timeline_order: 0,
    title: "Reached Pewter",
    ...fields,
  } as unknown as MainlinePlayTimelineEvent,
  gameName: "Pokémon Red",
  gameSlug: null,
  playName: "Red run",
});

/* Two moments today and one yesterday, in the time zone the server reads. */
const now = Date.now();
const moments = [
  moment(new Date(now).toISOString()),
  moment(new Date(now - 60_000).toISOString(), { play_id: "blue" }),
  moment(new Date(now - 86_400_000).toISOString()),
];

const render = (given: HomeMoment[]) =>
  renderToStaticMarkup(
    <HomeActivityHistory activity={{ contextByPlayId: {}, moments: given }} />,
  );

const daysOf = (markup: string) =>
  [
    ...markup.matchAll(
      /<(?:span aria-hidden="true"|button)[^>]*class="([^"]*aspect-square[^"]*)"/g,
    ),
  ].map(([, className]) => className);

describe("HomeActivityHistory", () => {
  it("draws a day with nothing as an empty square with a thin line", () => {
    const days = daysOf(render(moments));
    const empty = days.filter((className) => className.includes("border-lip"));

    expect(empty.length).toBeGreaterThan(100);
    for (const className of empty) expect(className).not.toMatch(/bg-calm/);
  });

  it("fills any day with a moment in blue, so one moment never reads as none", () => {
    const filled = daysOf(render(moments)).filter((className) =>
      className.includes("bg-calm"),
    );

    expect(filled).toHaveLength(2);
    for (const className of filled) expect(className).not.toContain("border");
  });

  it("opens a day with moments in a tip card, named for a screen reader too", () => {
    const markup = render(moments);

    /* A card that opens on hover, focus and a tap, not a bare name tag. */
    expect(markup.match(/data-slot="popover-trigger"/g)).toHaveLength(2);
    expect(markup).not.toContain("tooltip-trigger");
    expect(markup).toMatch(
      /aria-label="[A-Z][a-z]{2}, [A-Z][a-z]{2} \d+, \d{4}, 2 moments in 2 Plays"/,
    );
    expect(markup).toMatch(
      /aria-label="[A-Z][a-z]{2}, [A-Z][a-z]{2} \d+, \d{4}, 1 moment"/,
    );
    expect(markup).not.toContain("aria-live");
    expect(markup).toContain("Moments on 2 days in the last 26 weeks");
  });

  it("sums up an empty half year and offers no tips", () => {
    const markup = render([]);

    expect(markup).toContain("Nothing recorded in the last 26 weeks");
    expect(markup).not.toContain("popover-trigger");
  });
});
