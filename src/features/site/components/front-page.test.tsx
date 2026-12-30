import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { PublicArt, PublicPlayArt } from "@/config/public-art";
import { frontShelfGames } from "@/features/site/data/front-shelf";

import { FrontPage } from "./front-page";

vi.mock("@/features/site/components/start-action", () => ({
  StartAction: () => null,
  StartNote: () => null,
}));

/* Art that draws each picture as a mark saying how it loads. */
const art: PublicArt = {
  gameCover: ({ eager, game }) => (
    <i data-cover={game.slug} data-eager={eager ? "yes" : "no"} />
  ),
  pokemon: () => null,
  pokemonAvatar: ({ eager, pokemon }) => (
    <i data-avatar={pokemon.slug} data-eager={eager ? "yes" : "no"} />
  ),
  pokemonAvatarSlot: () => null,
};

const playArt: PublicPlayArt = {
  badgeStamp: ({ eager, spriteSlug }) => (
    <i data-badge={spriteSlug} data-eager={eager ? "yes" : "no"} />
  ),
  momentCard: () => null,
};

const markup = renderToStaticMarkup(<FrontPage art={art} playArt={playArt} />);
const band = markup.slice(0, markup.indexOf('id="how-it-works"'));
const marks = (source: string, kind: string) =>
  [
    ...source.matchAll(
      new RegExp(`<i data-${kind}="[^"]+" data-eager="(yes|no)"`, "g"),
    ),
  ].map((match) => match[1]);

describe("the front page's first screen", () => {
  it("loads the example Play's pictures at once, so they are drawn with the page", () => {
    const avatars = marks(band, "avatar");
    const badges = marks(band, "badge");

    expect(avatars).toHaveLength(6);
    expect(badges).toHaveLength(8);
    expect([...avatars, ...badges]).not.toContain("no");
    expect(marks(band, "cover")[0]).toBe("yes");
  });

  it("loads the shelf's covers in view at once and leaves the rest until the shelf reaches them", () => {
    const shelf = marks(band, "cover").slice(1);

    expect(shelf).toHaveLength(frontShelfGames.length);
    expect(shelf.filter((eager) => eager === "yes")).toHaveLength(20);
    expect(shelf.slice(0, 20)).not.toContain("no");
  });

  it("gives a phone, which hides the shelf, a blank picture for its covers", () => {
    const pictures = band.match(/<picture[^>]*><source[^>]*>/g) ?? [];

    expect(pictures).toHaveLength(20);
    expect(pictures[0]).toContain('media="(width &lt; 40rem)"');
    expect(pictures[0]).toContain('srcSet="data:image/gif');
  });

  it("leaves the pictures further down the page to load as they come near", () => {
    const below = markup.slice(band.length);

    expect(marks(below, "cover").concat(marks(below, "avatar"))).not.toContain(
      "yes",
    );
  });
});
