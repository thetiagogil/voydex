import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PokemonSheetArt } from "./pokemon-sheet-head";

/* The square's classes: the first span, whatever order its attributes take. */
const squareOf = (html: string) =>
  html.match(/<span [^>]*class="([^"]*)"/)?.[1] ?? "";

describe("PokemonSheetArt", () => {
  it("draws a Pokémon that is yours as a sticker", () => {
    const html = renderToStaticMarkup(
      <PokemonSheetArt imageUrl="/pikachu.webp" name="Pikachu" />,
    );

    expect(squareOf(html)).toContain("sticker");
    expect(html).not.toContain("brightness-0");
  });

  it("draws a plain square, or the art alone, with no edge when asked", () => {
    const html = renderToStaticMarkup(
      <PokemonSheetArt imageUrl="/pikachu.webp" name="Pikachu" look="plain" />,
    );

    expect(squareOf(html)).toContain("bg-white/70");
    expect(squareOf(html)).not.toMatch(/sticker|border/);

    const bare = squareOf(
      renderToStaticMarkup(
        <PokemonSheetArt imageUrl="/pikachu.webp" name="Pikachu" look="bare" />,
      ),
    );

    expect(bare).not.toMatch(/sticker|border|bg-/);
    /* It keeps the square's room, so the head never moves. */
    expect(bare).toContain("size-20 sm:size-27.5");
  });

  it("darkens a Pokémon not caught yet, but never its stand-in letter", () => {
    const art = renderToStaticMarkup(
      <PokemonSheetArt
        imageUrl="/pikachu.webp"
        name="Pikachu"
        look="bare"
        silhouette
      />,
    );
    const letter = renderToStaticMarkup(
      <PokemonSheetArt imageUrl={null} name="Pikachu" look="bare" silhouette />,
    );

    expect(art).toContain("brightness-0");
    expect(letter).toContain("brightness-100");
  });

  it("keeps the sizes every sheet head had", () => {
    const flush = renderToStaticMarkup(
      <PokemonSheetArt imageUrl="/pikachu.webp" name="Pikachu" />,
    );
    const inset = renderToStaticMarkup(
      <PokemonSheetArt imageUrl="/pikachu.webp" name="Pikachu" size="inset" />,
    );

    expect(squareOf(flush)).toContain("size-20 sm:size-27.5");
    expect(flush).toContain("size-17.5 sm:size-24");
    expect(squareOf(inset)).toContain("size-21");
    expect(inset).toContain("size-18");
  });
});
