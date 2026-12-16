import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { Type } from "@/modules/reference/types";

import type { StoryOpponentPokemon } from "../../data/story-battle-reading";
import { BattleTeam } from "./story-battle-opponents";

const gourgeist: StoryOpponentPokemon = {
  abilities: [],
  baseStats: null,
  boss: null,
  formSlug: "gourgeist-small",
  heldItem: null,
  imageUrl: null,
  key: "their-1",
  legendary: null,
  level: 46,
  mechanic: null,
  moves: [],
  name: "Gourgeist (Small)",
  cardName: "Gourgeist",
  teraType: null,
  types: [{ id: 8, name: "Ghost", slug: "ghost" } as Type],
};

describe("BattleTeam", () => {
  const html = renderToStaticMarkup(
    <BattleTeam
      party={{ note: null, pokemon: [gourgeist] }}
      showMoves={false}
    />,
  );

  it("shows the species' name, reading out its form's", () => {
    expect(html).toContain('<span aria-hidden="true">Gourgeist</span>');
    expect(html).toContain('<span class="sr-only">Gourgeist (Small)</span>');
  });

  it("leaves room above the phone's swipe row for a lifted card", () => {
    expect(html).toMatch(/<ul[^>]*max-md:overflow-x-auto[^>]*max-md:pt-1/);
  });
});
