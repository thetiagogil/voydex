import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PokemonDetailLaterSectionsNote } from "./pokemon-detail-later-sections-note";

const render = (
  sections: Parameters<typeof PokemonDetailLaterSectionsNote>[0]["sections"],
) =>
  renderToStaticMarkup(
    <PokemonDetailLaterSectionsNote sections={sections} />,
  ).replace(/<!-- -->/g, "");

describe("PokemonDetailLaterSectionsNote", () => {
  it("says where each section arrives, the generation a link to the entry there", () => {
    const markup = render([
      {
        href: "/app/codex/pokemon/pikachu?game=gsc",
        note: { arrivesIn: 2, text: "Breeding arrives in" },
      },
    ]);

    expect(markup.replace(/<[^>]+>/g, "")).toBe(
      "Breeding arrives in Generation II.",
    );
    expect(markup).toContain('href="/app/codex/pokemon/pikachu?game=gsc"');
  });

  it("names a generation it can't link to and a game that leaves it out", () => {
    const text = render([
      { href: null, note: { arrivesIn: 3, text: "Abilities arrive in" } },
      {
        href: null,
        note: {
          arrivesIn: null,
          text: "No eggs or Day Care in Legends: Arceus",
        },
      },
    ]).replace(/<[^>]+>/g, "");

    expect(text).toBe(
      "Abilities arrive in Generation III. No eggs or Day Care in Legends: Arceus.",
    );
  });
});
