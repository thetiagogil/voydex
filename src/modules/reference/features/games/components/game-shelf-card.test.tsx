import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { GameShelfCardGame } from "@/modules/reference/types";

import { getGameCardColour } from "@/modules/reference/features/games/utils/game-color-styles";
import {
  collectorCardGridClassName,
  collectorCardSizeClassNames,
  PokemonCollectorCard,
} from "@/modules/reference/features/pokemon/components/pokemon-collector-card";

import { GameShelfCard, GameShelfGrid } from "./game-shelf-card";

const game: GameShelfCardGame = {
  coverImageUrl: null,
  name: "Pokémon Sword",
  regionName: "Galar",
  releaseYear: 2019,
  slug: "sword",
};

/* A game you've played, as the Collection passes it: with its generation. */
const playedGame = {
  ...game,
  generation: {
    id: 8,
    name: "Generation VIII",
    numeral: "VIII",
    number: 8,
  },
};

const getWords = (markup: string) => markup.replace(/<[^>]+>/g, "");

describe("GameShelfCard", () => {
  it("names the game, its year and region, never your Plays", () => {
    const markup = renderToStaticMarkup(
      <GameShelfCard game={game} href="/app/codex/games/swsh?game=sword" />,
    );

    /* The link reads its own words: the full name, then the year and region. */
    expect(markup).not.toContain("aria-label");
    expect(getWords(markup)).toContain("Pokémon Sword2019 · Galar");
    expect(markup).toContain('href="/app/codex/games/swsh?game=sword"');
    expect(markup).toContain("plain-card");
    expect(markup).not.toContain("sticker");
    expect(markup).not.toContain("empty-slot");
    /* Centred, as a Codex Pokémon card's name is. */
    expect(markup).toContain("items-center");
    expect(markup).toContain("text-center");
  });

  it("is a framed collector card, laid out as a Pokémon one, for a game you've played", () => {
    const markup = renderToStaticMarkup(
      <GameShelfCard game={playedGame} onClick={() => {}} count="2 Plays" />,
    );

    expect(markup).toContain('<button type="button"');
    expect(markup).not.toContain("<a ");
    expect(markup).toContain("card-frame");
    expect(markup).not.toContain("plain-card");
    /*
     * Read as a Pokémon card is: the name, the top line (its generation in
     * full where a Pokémon has its number, then its Plays), then when and
     * where it is set where a Pokémon has its types.
     */
    expect(getWords(markup)).toContain(
      "Pokémon SwordGen VIIIGeneration VIII2 Plays2019 · Galar",
    );
    /* "Gen" is seen, not read, and steps aside on a card three across. */
    expect(markup).toMatch(
      /<span aria-hidden="true"><span class="@max-\[7.5rem\]\/collector:hidden">Gen <\/span>VIII<\/span><span class="sr-only">Generation VIII<\/span>/,
    );
    /* The Pokémon card's face: its band, light panel and top line. */
    expect(markup).toContain("card-face");
    expect(markup).toContain("card-panel");
    expect(markup).toContain('data-slot="collector-top-line"');
    expect(markup).toContain('data-slot="collector-art"');
    expect(markup).toContain("@container/collector");
    /* The Pokémon card's glint, from the one shared piece. */
    expect(markup).toContain("group/collector");
    expect(markup).toContain("group-hover/collector:translate-x-[500%]");
    /* Its frame wears the game's card colour, never a tilted cover. */
    expect(markup).toContain(`--t:${getGameCardColour("sword")}`);
    expect(markup).not.toContain("rotate");
  });

  it("stands as tall as a Pokémon card: the same picture box and foot", () => {
    const pokemon = renderToStaticMarkup(
      <PokemonCollectorCard
        count="2 Plays"
        imageUrl={null}
        name="Pikachu"
        number="#025"
        types={[{ name: "Electric", slug: "electric" }]}
      />,
    );
    const played = renderToStaticMarkup(
      <GameShelfCard game={playedGame} onClick={() => {}} count="2 Plays" />,
    );
    const boxClass = (markup: string, slot: string) =>
      new RegExp(`data-slot="${slot}"[^>]*class="([^"]*)"`).exec(markup)?.[1];

    expect(boxClass(played, "collector-art")).toBe(
      boxClass(pokemon, "collector-art"),
    );
    expect(boxClass(played, "collector-top-line")).toBe(
      boxClass(pokemon, "collector-top-line"),
    );
    /* The foot, where a Pokémon has its types, keeps the types' box. */
    const footClass = (markup: string) =>
      /class="(relative order-4 [^"]*)"/.exec(markup)?.[1];

    expect(footClass(played)).toBe(footClass(pokemon));
    expect(footClass(played)).toContain(
      collectorCardSizeClassNames.md.typesLine,
    );
    /* Its name has room for descenders, as a Pokémon's has. */
    expect(played).toMatch(/<b class="[^"]*descender-room/);
  });

  it("lays played games out on the Collection's grid with `collection`", () => {
    const grid = (layout?: "collection" | "shelf") =>
      renderToStaticMarkup(
        <GameShelfGrid layout={layout}>
          <span />
        </GameShelfGrid>,
      );

    expect(grid("collection")).toContain(collectorCardGridClassName);
    expect(grid()).not.toContain(collectorCardGridClassName);
    expect(grid()).toContain("minmax(150px,1fr)");
  });

  it("turns toward the pointer only as a played game's card", () => {
    const rootClass = (html: string) =>
      /^<[a-z]+ [^>]*class="([^"]*)"/.exec(html)?.[1] ?? "";

    expect(
      rootClass(
        renderToStaticMarkup(
          <GameShelfCard game={game} href="/app/codex/games/swsh" />,
        ),
      ),
    ).not.toMatch(/\bcard-tilt\b/);
    expect(
      rootClass(
        renderToStaticMarkup(
          <GameShelfCard
            count="2 Plays"
            game={playedGame}
            onClick={() => {}}
          />,
        ),
      ),
    ).toMatch(/\bcard-tilt\b/);
  });

  it("never moves its cover by itself: the card moves as one", () => {
    for (const markup of [
      renderToStaticMarkup(
        <GameShelfCard game={game} href="/app/codex/games/swsh" />,
      ),
      renderToStaticMarkup(
        <GameShelfCard count="2 Plays" game={playedGame} onClick={() => {}} />,
      ),
    ]) {
      /* Only the card itself, the first element, may carry a hover move. */
      const inside = markup.slice(markup.indexOf(">") + 1);

      expect(inside).not.toMatch(/hover[^"\s]*:[^"\s]*translate-y/);
      /*
       * Nothing inside is moved off its place but the panel's arc, which
       * stands fixed behind the cover from its corner.
       */
      const moved = [...inside.matchAll(/class="([^"]*)"/g)]
        .map(([, className]) => className)
        .filter((className) => /(?:^|\s)-?translate-y-/.test(className));

      expect(
        moved.filter(
          (className) =>
            !/(?:^|\s)aspect-square(?:\s|$)/.test(className) ||
            !className.includes("rounded-full"),
        ),
      ).toEqual([]);
    }
  });
});
