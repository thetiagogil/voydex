import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PokemonDetailStatsCard } from "@/modules/mainline/features/codex/pokemon/detail/sections/stats/pokemon-detail-stats-card";
import { getPokemonDetailStats } from "@/modules/mainline/features/codex/pokemon/detail/sections/stats/pokemon-detail-stats-model";
import { DetailSectionRows } from "@/shared/components/surfaces/detail-section-rows";
import type { Generation, PokemonAttributes } from "@/modules/reference/types";

const attributes = {
  base_attack: 125,
  base_defense: 79,
  base_hp: 95,
  base_special_attack: 60,
  base_special_defense: 100,
  base_speed: 81,
} as PokemonAttributes;

const readRow = (generation: number, gameName?: string) =>
  renderToStaticMarkup(
    <DetailSectionRows defaultOpen={[]}>
      <PokemonDetailStatsCard
        gameName={gameName}
        generationName="Generation"
        layout="row"
        stats={getPokemonDetailStats(attributes, {
          sort_order: generation,
        } as Generation)}
      />
    </DetailSectionRows>,
  )
    /* What a screen reader hears: the three letters are for the eye. */
    .replace(/<span aria-hidden="true">\w+<\/span>/g, "")
    .replace(/<[^>]+>/g, "")
    .trim();

describe("PokemonDetailStatsCard", () => {
  it("says every stat by name in a phone's closed row", () => {
    expect(readRow(7)).toContain(
      "HP 95, Attack 125, Defense 79, Special Attack 60, Special Defense 100, Speed 81",
    );
  });

  it("has Generation I's one Special", () => {
    expect(readRow(1)).toContain("Defense 79, Special 60, Speed 81");
  });

  it("names the game when the generation's games give other stats", () => {
    expect(readRow(8, "Sword and Shield")).toContain(
      "Speed 81 In Sword and Shield",
    );
  });
});
