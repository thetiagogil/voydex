import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { PlayBrowseItem } from "@/modules/mainline/features/plays/shared/types";

import { PlayCard } from "./play-card";

const play = {
  activeTeam: { members: [], state: "available", typeSlugsByFormId: {} },
  coverImageUrl: null,
  created_at: "2026-01-01T00:00:00Z",
  game_name: "Pokémon Red",
  game_slug: "red",
  play_id: "play-1",
  play_name: "Kanto run",
  playtime_minutes: 125,
  progress: { items: [{ label: "Story", percent: 40 }], state: "available" },
  regionName: "Kanto",
  status_name: "Playing",
  status_slug: "playing",
  storyPosition: null,
  storyTracked: true,
  tags: [],
  updated_at: "2026-02-01T00:00:00Z",
} as unknown as PlayBrowseItem;

const getCard = (markup: string) =>
  markup.match(/<div data-slot="card"[^>]*>/)?.[0] ?? "";

describe("PlayCard on a phone", () => {
  it("is a short row in the list: cover, name, status and a bar", () => {
    const markup = renderToStaticMarkup(<PlayCard phone play={play} />);

    expect(markup).toMatch(/^<li>/);
    expect(markup).toContain('href="/app/plays/play?id=play-1"');
    /* The short card, on one line of name that ends in an ellipsis. */
    expect(getCard(markup)).toContain("--card-spacing:--spacing(2)");
    expect(markup).toMatch(/<h3 class="[^"]*truncate[^"]*">Kanto run<\/h3>/);
    expect(markup).toContain("Playing");
    expect(markup).toContain('role="progressbar"');
    expect(markup).toContain("40%");
    /* What a row leaves to the Play: its game, its time, its team, a ring. */
    expect(markup).not.toContain("Kanto ·");
    expect(markup).not.toContain("2h");
    expect(markup).not.toContain("Active team");
    expect(markup).not.toContain("<circle");
  });

  it("says a row has no figure in words as wide as they are, not in the bar's width", () => {
    const markup = renderToStaticMarkup(
      <PlayCard
        phone
        play={{ ...play, progress: { items: [], state: "available" } }}
      />,
    );
    const note = markup.match(/<p class="([^"]*)">Progress not recorded<\/p>/);

    expect(note).not.toBeNull();
    /* The bar's 112px would break the words onto two lines. */
    expect(note![1]).not.toContain("w-28");
    expect(markup).not.toContain('role="progressbar"');
  });

  it("is the Continue card with the team six across and the bar", () => {
    const markup = renderToStaticMarkup(
      <PlayCard phone eyebrow="Continue" play={play} size="sm" />,
    );

    /* Not a list item: it stands alone over the list. */
    expect(markup).toMatch(/^<a /);
    expect(markup).toContain("Continue");
    expect(markup).toContain("Kanto run");
    expect(markup).toContain('aria-label="Active team"');
    expect(markup).toContain("grid-cols-6");
    expect(markup.match(/Open slot \d/g)).toHaveLength(6);
    expect(markup).toContain('role="progressbar"');
    expect(markup).not.toContain("<circle");
    /* One line under the name: the status and the time, no date. */
    expect(markup).toContain("2h 5m");
    expect(markup).not.toContain("Updated");
  });

  it("stays shut without an id", () => {
    const markup = renderToStaticMarkup(
      <PlayCard
        phone
        play={{ ...play, play_id: null } as unknown as PlayBrowseItem}
      />,
    );

    expect(markup).not.toContain("<a ");
    expect(getCard(markup)).not.toContain("shadow-open");
  });
});

describe("PlayCard on a computer", () => {
  it("keeps its ring, its team and the date", () => {
    const markup = renderToStaticMarkup(<PlayCard play={play} />);

    expect(markup).toContain("<circle");
    expect(markup).toContain('aria-label="Active team"');
    expect(markup).toContain("2h 5m played");
    expect(markup).toContain("Updated Feb 1");
    /* Its parts are spaced apart, never strung on dots. */
    expect(markup).not.toContain(" · ");
    expect(markup).not.toContain('role="progressbar"');
  });
});

describe("PlayCard's line under the name", () => {
  it("sets the status, the time and the date apart by one gap, as the Play's header does", () => {
    const markup = renderToStaticMarkup(<PlayCard play={play} />);
    const line =
      markup.match(/<span data-slot="fact-row"[^>]*>.*?<\/span><\/p>/)?.[0] ??
      "";

    /* One row holds all three, so no part keeps a margin of its own. */
    expect(line).toContain("gap-x-4");
    expect(line).toContain("Playing");
    expect(line).toContain("2h 5m played");
    expect(line).toContain("Updated");
    expect(line).not.toMatch(/\bmr-\d/);
    expect(line).not.toContain("·");
  });
});
