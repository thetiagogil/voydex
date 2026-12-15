import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { GameCover } from "./game-cover";

const coverUrl = (slug: string) =>
  `https://assets.test/games/covers/${slug}.webp`;

describe("GameCover", () => {
  it("loads a shelf cover as the plain file, without Next.js's image hosts", () => {
    const markup = renderToStaticMarkup(
      <GameCover
        alt="Pokémon Red cover art"
        coverImageUrl={coverUrl("red")}
        gameName="Pokémon Red"
        gameSlug="red"
        size="picker"
      />,
    );

    expect(markup).toContain('src="https://assets.test/games/covers/red.webp"');
    expect(markup).not.toContain("/_next/image");
  });

  it("holds the stored art's shape before it loads, at every size", () => {
    const sizes = ["row", "header", "token", "picker", undefined] as const;

    for (const size of sizes) {
      const markup = renderToStaticMarkup(
        <GameCover
          alt=""
          coverImageUrl={coverUrl("sword")}
          gameName="Pokémon Sword"
          gameSlug="sword"
          size={size}
        />,
      );

      expect(markup).toContain('width="720"');
      expect(markup).toContain('height="1170"');
    }
  });

  it("knows the shape from the cover's address when no game is named", () => {
    const markup = renderToStaticMarkup(
      <GameCover
        alt=""
        coverImageUrl={coverUrl("heartgold")}
        gameName="Pokémon HeartGold"
        size="dock"
      />,
    );

    expect(markup).toContain('width="720"');
    expect(markup).toContain('height="657"');
  });

  it("fills the side of a square its box reaches first", () => {
    const tall = renderToStaticMarkup(
      <GameCover
        alt=""
        coverImageUrl={coverUrl("sword")}
        gameName="Pokémon Sword"
        size="shelf"
      />,
    );
    const wide = renderToStaticMarkup(
      <GameCover
        alt=""
        coverImageUrl={coverUrl("heartgold")}
        gameName="Pokémon HeartGold"
        size="shelf"
      />,
    );

    expect(tall).toContain("h-22.5");
    expect(tall).not.toContain("max-h-22.5");
    expect(wide).toContain("w-22.5");
    expect(wide).not.toContain("max-w-22.5");
  });

  it("leaves a cover it doesn't know to its own size", () => {
    const markup = renderToStaticMarkup(
      <GameCover
        alt=""
        coverImageUrl={coverUrl("virtual-boy")}
        gameName="A new game"
        size="shelf"
      />,
    );

    expect(markup).not.toContain("width=");
    expect(markup).toContain("max-h-22.5");
  });

  it("loads at once only where it is asked to", () => {
    const props = {
      alt: "",
      coverImageUrl: coverUrl("red"),
      gameName: "Pokémon Red",
    };

    expect(renderToStaticMarkup(<GameCover {...props} />)).toContain(
      'loading="lazy"',
    );
    expect(renderToStaticMarkup(<GameCover {...props} eager />)).toContain(
      'loading="eager"',
    );
  });

  it("draws a missing cover's initials as picture, not as text", () => {
    const markup = renderToStaticMarkup(
      <GameCover
        alt=""
        coverImageUrl={null}
        gameName="Pokémon Brilliant Diamond"
        gameSlug="brilliant-diamond"
        size="picker"
      />,
    );

    expect(markup).toContain('data-stand-in="BD"');
    expect(markup.replace(/<[^>]*>/g, "")).toBe("");
  });

  it("gives a missing cover's stand-in the game's box shape", () => {
    const markup = renderToStaticMarkup(
      <GameCover
        alt=""
        coverImageUrl={null}
        gameName="Pokémon HeartGold"
        gameSlug="heartgold"
        size="picker"
      />,
    );

    expect(markup).toContain("aspect-ratio:720 / 657");
  });
});
