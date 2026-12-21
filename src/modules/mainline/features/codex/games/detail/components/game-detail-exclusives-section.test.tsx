import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { CodexGameVersionExclusives } from "@/modules/mainline/features/codex/games/detail/types";

import { GameDetailExclusivesSection } from "./game-detail-exclusives-section";

const viewport = vi.hoisted(() => ({ phone: false }));

vi.mock("@/shared/hooks/use-mobile", () => ({
  useIsMobile: () => viewport.phone,
}));

const column = (
  slug: string,
  name: string,
  pokemon: string[],
): CodexGameVersionExclusives =>
  ({
    pokemon: pokemon.map((pokemonName, index) => ({
      href: `/pokemon/${pokemonName.toLowerCase()}`,
      imageUrl: null,
      key: `${slug}-${index}`,
      name: pokemonName,
      nationalNumber: index + 1,
      speciesName: pokemonName.replace(/^Galarian /, ""),
      types: [],
    })),
    version: { coverImageUrl: null, game: { name, slug } },
  }) as unknown as CodexGameVersionExclusives;

const many = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, index) => `${prefix}${index + 1}`);

const sword = column("sword", "Pokémon Sword", ["Farfetch'd", "Seedot"]);
const shield = column("shield", "Pokémon Shield", ["Ponyta", "Lotad"]);

const render = (exclusives: CodexGameVersionExclusives[]) =>
  renderToStaticMarkup(
    <GameDetailExclusivesSection exclusives={exclusives} />,
  ).replace(/<!-- -->/g, "");

beforeEach(() => {
  viewport.phone = false;
});

describe("GameDetailExclusivesSection", () => {
  it("draws nothing for a game with no exclusives", () => {
    expect(render([column("legends-arceus", "Legends: Arceus", [])])).toBe("");
  });

  it("names a form by its species, with its own name read out", () => {
    const markup = render([
      column("sword", "Pokémon Sword", ["Galarian Darumaka"]),
      shield,
    ]);

    expect(markup).toContain('<span aria-hidden="true">Darumaka</span>');
    expect(markup).toContain('<span class="sr-only">Galarian Darumaka</span>');
  });

  it("from 768px shows both games side by side, the other one stepped back", () => {
    const markup = render([sword, shield]);

    /* The title says they are exclusives: a column only names its game. */
    expect(markup).not.toContain("Only in");
    expect(markup).toMatch(/<h3[^>]*>Sword<\/h3>/);
    expect(markup).toMatch(/<h3[^>]*>Shield<\/h3>/);
    expect(markup).toContain("Seedot");
    expect(markup).toContain("Lotad");
    expect(markup.match(/step-back/g)).toHaveLength(1);
    expect(markup.match(/Trade for these/g)).toHaveLength(1);
    expect(markup).not.toContain('aria-label="Exclusives of"');
  });

  it("from 768px counts both games' exclusives on Show all", () => {
    expect(
      render([
        column("sword", "Pokémon Sword", many("Sword mon ", 13)),
        column("shield", "Pokémon Shield", many("Shield mon ", 14)),
      ]),
    ).toContain("Show all 27 exclusives");
  });
});

describe("GameDetailExclusivesSection on a phone", () => {
  beforeEach(() => {
    viewport.phone = true;
  });

  it("switches between the two games, open on the page's own", () => {
    const markup = render([sword, shield]);

    expect(markup).toContain('aria-label="Exclusives of"');
    expect(markup).toMatch(
      /aria-pressed="true"[^>]*>(?:(?!<\/button>).)*Sword/,
    );
    /* The switch names the game: the column under it has no heading. */
    expect(markup).not.toContain("Only in");
    expect(markup).not.toContain("<h3");
    expect(markup).toContain('aria-label="Sword exclusives"');
    expect(markup).toContain("Seedot");
    expect(markup).not.toContain("Lotad");
    /* The one you picked is the one you reach for: nothing steps back. */
    expect(markup).not.toContain("step-back");
    expect(markup).not.toContain("Trade for these");
  });

  it("counts the shown game's exclusives on Show all", () => {
    expect(
      render([
        column("sword", "Pokémon Sword", many("Sword mon ", 13)),
        column("shield", "Pokémon Shield", many("Shield mon ", 14)),
      ]),
    ).toContain("Show all 13 exclusives");
  });

  it("needs no switch for a game alone", () => {
    const markup = render([column("lgp", "Let's Go, Pikachu!", ["Oddish"])]);

    expect(markup).not.toContain('aria-label="Exclusives of"');
    expect(markup).toContain("Oddish");
  });
});
