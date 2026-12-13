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

describe("PlayCard", () => {
  it("is a card to pick: cover, name, status and time, the team and one bar", () => {
    const markup = renderToStaticMarkup(<PlayCard play={play} />);

    expect(markup).toContain('href="/app/plays/play?id=play-1"');
    expect(getCard(markup)).toContain("shadow-open");
    expect(markup).toContain("Pokémon Red cover art");
    expect(markup).toContain("Kanto run");
    expect(markup).toContain("Playing");
    expect(markup).toContain("2h 5m played");
    /* The team six across the card, open slots included. */
    expect(markup).toContain('aria-label="Active team"');
    expect(markup).toContain("grid-cols-6");
    expect(markup.match(/Open slot \d/g)).toHaveLength(6);
    expect(markup).toContain('role="progressbar"');
    expect(markup).toContain("40%");
  });

  it("keeps a long name on one line, cut with …, so no card grows taller", () => {
    const markup = renderToStaticMarkup(
      <PlayCard
        play={{
          ...play,
          play_name:
            "Let's Go, Pikachu! - Midgame Journey with a very long name",
        }}
      />,
    );
    const name = markup.match(/<h3[^>]*>/)?.[0] ?? "";

    expect(name).toContain("truncate");
    expect(name).not.toContain("line-clamp");
  });

  it("has no ring, which read as a seventh Pokémon beside the team", () => {
    const markup = renderToStaticMarkup(<PlayCard play={play} />);

    expect(markup).not.toContain("<circle");
  });

  it("leaves the game's name to the cover and the date to the Play", () => {
    const markup = renderToStaticMarkup(<PlayCard play={play} />);

    expect(markup).not.toContain(">Red<");
    expect(markup).not.toContain("Updated");
    /* Its parts are spaced apart, never strung on dots. */
    expect(markup).not.toContain("·");
  });

  it("keeps its menu inside the card, after the link and not in it", () => {
    const markup = renderToStaticMarkup(
      <PlayCard actions={<button type="button">More</button>} play={play} />,
    );

    expect(markup).toContain('data-slot="card-open"');
    expect(markup.indexOf(">More<")).toBeGreaterThan(markup.indexOf("</a>"));
  });

  it("says Continue over the name of the Play you're on", () => {
    const markup = renderToStaticMarkup(
      <PlayCard eyebrow="Continue" play={play} />,
    );

    expect(markup).toContain("Continue");
    expect(markup).toContain("Kanto run");
  });

  it("stays shut without an id", () => {
    const markup = renderToStaticMarkup(
      <PlayCard
        play={{ ...play, play_id: null } as unknown as PlayBrowseItem}
      />,
    );

    expect(markup).not.toContain("<a ");
    expect(getCard(markup)).not.toContain("shadow-open");
  });
});

describe("PlayCard as Home's row", () => {
  it("runs across the page with the same parts and the same bar", () => {
    const markup = renderToStaticMarkup(
      <PlayCard eyebrow="Continue" form="row" play={play} />,
    );

    expect(markup).toMatch(/^<a /);
    expect(markup).toContain("Continue");
    expect(markup).toContain('aria-label="Active team"');
    expect(markup).toContain('role="progressbar"');
    expect(markup).not.toContain("<circle");
    expect(markup).not.toContain("Updated");
  });
});

describe("PlayCard's line under the name", () => {
  it("sets the status and the time apart by one gap, as the Play's header does", () => {
    const markup = renderToStaticMarkup(<PlayCard play={play} />);
    const line =
      markup.match(/<span data-slot="fact-row"[^>]*>.*?<\/span><\/p>/)?.[0] ??
      "";

    /* One row holds both, so no part keeps a margin of its own. */
    expect(line).toContain("gap-x-4");
    expect(line).toContain("Playing");
    expect(line).toContain("2h 5m played");
    expect(line).not.toMatch(/\bmr-\d/);
  });
});
