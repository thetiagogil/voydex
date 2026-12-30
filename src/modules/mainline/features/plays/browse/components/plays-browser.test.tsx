import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

/* The card reads its Play ahead on a press, which needs the device database. */
vi.mock(
  "@/modules/mainline/features/plays/shared/client/use-play-read-ahead",
  () => ({
    usePlayReadAhead: () => () => undefined,
  }),
);
vi.mock("next/navigation", () => ({
  usePathname: () => "/app",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

import type { PlayBrowseItem } from "@/modules/mainline/features/plays/shared/types";

import { PHONE_TOOLS_FROM_PLAYS, PlaysBrowser } from "./plays-browser";

const buildPlay = (index: number, overrides: Partial<PlayBrowseItem> = {}) =>
  ({
    activeTeam: { members: [], state: "available", typeSlugsByFormId: {} },
    coverImageUrl: null,
    created_at: "2026-01-01T00:00:00Z",
    game_name: "Pokémon Red",
    game_slug: "red",
    generation_id: 1,
    generation_name: "Generation I",
    generation_slug: "generation-i",
    last_opened_at: null,
    play_id: `play-${index}`,
    play_name: `Run ${index}`,
    progress: {
      items: [{ label: "Story", percent: 40 }],
      state: "available",
    },
    regionName: "Kanto",
    status_name: "Playing",
    status_slug: "playing",
    storyPosition: null,
    storyTracked: true,
    tags: [],
    /* The higher the number, the later it was touched. */
    updated_at: `2026-02-${String(index + 1).padStart(2, "0")}T00:00:00Z`,
    ...overrides,
  }) as PlayBrowseItem;

const buildPlays = (count: number) =>
  Array.from({ length: count }, (_, index) => buildPlay(index + 1));

const render = (
  plays: PlayBrowseItem[],
  props: Partial<Parameters<typeof PlaysBrowser>[0]> = {},
) =>
  renderToStaticMarkup(
    <PlaysBrowser phone head={<h1>Plays</h1>} plays={plays} {...props} />,
  );

/* The names in the order the page says them (not a row's "⋯" label). */
const namesIn = (markup: string) =>
  Array.from(
    markup.matchAll(/Run \d+(?!: more actions)/g),
    (match) => match[0],
  );

const section = (markup: string, label: string) =>
  markup.match(
    new RegExp(`<section aria-label="${label}".*?</section>`, "s"),
  )?.[0] ?? "";

describe("PlaysBrowser on a phone", () => {
  it("puts the Play touched last on Continue and never says it twice", () => {
    const markup = render(buildPlays(3));

    expect(namesIn(section(markup, "Continue"))).toEqual(["Run 3"]);
    expect(namesIn(section(markup, "Play library"))).toEqual([
      "Run 2",
      "Run 1",
    ]);
    /* Continue comes first. */
    expect(markup.indexOf('aria-label="Continue"')).toBeLessThan(
      markup.indexOf('aria-label="Play library"'),
    );
  });

  it("lets the address pick Continue's Play, a finished one too", () => {
    const plays = [
      ...buildPlays(2),
      buildPlay(3, { status_name: "Completed", status_slug: "completed" }),
    ];

    /* By itself Continue skips a finished Play. */
    expect(namesIn(section(render(plays), "Continue"))).toEqual(["Run 2"]);

    const asked = render(plays, { requestedPlayId: "play-3" });

    expect(namesIn(section(asked, "Continue"))).toEqual(["Run 3"]);
    expect(namesIn(section(asked, "Play library"))).toEqual(["Run 2", "Run 1"]);
  });

  it("is Continue alone with one Play, with no empty list under it", () => {
    const markup = render(buildPlays(1));

    expect(namesIn(section(markup, "Continue"))).toEqual(["Run 1"]);
    expect(markup).not.toContain('aria-label="Play library"');
    expect(markup).not.toContain("No Plays match.");
  });

  it("shows the search and Filters once the list is longer than a screen", () => {
    const short = render(buildPlays(PHONE_TOOLS_FROM_PLAYS - 1));
    const long = render(buildPlays(PHONE_TOOLS_FROM_PLAYS));

    expect(short).not.toContain('role="search"');
    expect(short).not.toContain("Search Plays");
    expect(long).toContain('role="search"');
    expect(long).toContain('aria-label="Search and filter Plays"');
    expect(long).toContain("Search Plays");
  });

  it("makes a search the answer: Continue steps aside and every match is listed", () => {
    const markup = render(buildPlays(3), { params: { q: "Run" } });

    expect(markup).not.toContain('aria-label="Continue"');
    expect(namesIn(section(markup, "Play library"))).toEqual([
      "Run 3",
      "Run 2",
      "Run 1",
    ]);
    /* A short list still shows the bar while it is searched. */
    expect(markup).toContain('role="search"');
  });

  it("says so when nothing matches, with the way back", () => {
    const markup = render(buildPlays(2), { params: { q: "Johto" } });

    expect(markup).toContain("No Plays match.");
    expect(markup).not.toContain('aria-label="Continue"');
  });

  it("draws every Play as the one card: its team and a bar, not a ring", () => {
    const library = section(render(buildPlays(3)), "Play library");

    expect(library.match(/role="progressbar"/g)).toHaveLength(2);
    expect(library.match(/aria-label="Active team"/g)).toHaveLength(2);
    expect(library).not.toContain('role="meter"');
  });
});

describe("PlaysBrowser on a computer", () => {
  it("lists every Play in the one list, the latest too", () => {
    const markup = renderToStaticMarkup(
      <PlaysBrowser head={<h1>Plays</h1>} plays={buildPlays(3)} />,
    );

    expect(markup).not.toContain('aria-label="Continue"');
    expect(namesIn(section(markup, "Play library"))).toEqual([
      "Run 3",
      "Run 2",
      "Run 1",
    ]);
    expect(markup).not.toContain('role="search"');
  });

  it("shows the Plays one way, with no List and Grid switch", () => {
    const markup = renderToStaticMarkup(
      <PlaysBrowser head={<h1>Plays</h1>} plays={buildPlays(3)} />,
    );

    expect(markup).not.toContain("Plays display");
    expect(markup.match(/aria-label="Active team"/g)).toHaveLength(3);
    expect(markup.match(/role="progressbar"/g)).toHaveLength(3);
  });
});
