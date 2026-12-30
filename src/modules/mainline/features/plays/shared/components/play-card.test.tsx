import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

/* The card reads its Play ahead on a press, which needs the device database. */
vi.mock(
  "@/modules/mainline/features/plays/shared/client/use-play-read-ahead",
  () => ({
    usePlayReadAhead: () => () => undefined,
  }),
);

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
    expect(markup).toContain("grid-cols-[repeat(6,minmax(0,3.5rem))]");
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

describe("PlayCard on a wide card", () => {
  it("is the same card in one row: the cover, the name and status, then the team over its bar", () => {
    const markup = renderToStaticMarkup(<PlayCard play={play} />);
    const team = markup.match(/<ul aria-label="Active team" class="([^"]*)"/);

    /* The card is the measure: nothing on the page picks a form. */
    expect(markup).toContain("@container/play");
    expect(markup).toContain(
      "@[36rem]/play:grid-cols-[auto_minmax(0,1fr)_auto]",
    );
    /* Six across a narrow card, six of one size at a wide one's end. */
    expect(team?.[1]).toContain("grid-cols-[repeat(6,minmax(0,3.5rem))]");
    expect(team?.[1]).toContain("justify-between");
    expect(team?.[1]).toContain("@[36rem]/play:grid-cols-[repeat(6,40px)]");
    /* The bar shares the team's box, so it is as wide as the team. */
    expect(markup).toMatch(
      /<div class="col-span-2 flex flex-col[^"]*"><ul aria-label="Active team"[\s\S]*?<\/ul><div[^>]*><div[^>]*role="progressbar"/,
    );
  });

  it("keeps the team clear of the menu in the corner", () => {
    const markup = renderToStaticMarkup(
      <PlayCard actions={<button type="button">More</button>} play={play} />,
    );

    expect(markup).toContain("@[36rem]/play:pr-10");
  });

  it("takes a word over its name, as the Plays tab's first card does", () => {
    const markup = renderToStaticMarkup(
      <PlayCard eyebrow="Continue" play={play} />,
    );

    expect(markup).toContain("Continue");
    expect(markup).toContain('aria-label="Active team"');
    expect(markup).toContain('role="progressbar"');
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
