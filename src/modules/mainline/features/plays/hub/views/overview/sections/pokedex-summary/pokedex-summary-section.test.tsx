import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { MainlinePlayOverview } from "@/modules/mainline/features/plays/hub/types";

import { PokedexSummarySection } from "./pokedex-summary-section";

const overview = {
  caught_required_pokedex_species_count: 12,
  pokedex_mode: "caught_and_seen",
  required_pokedex_species_count: 584,
  seen_required_pokedex_species_count: 219,
} as MainlinePlayOverview;

const render = (
  countedPokedexCount: number,
  shown: MainlinePlayOverview = overview,
) =>
  renderToStaticMarkup(
    <PokedexSummarySection
      countedPokedexCount={countedPokedexCount}
      latestCatches={[]}
      overview={shown}
      playId="play-1"
    />,
  );

describe("PokedexSummarySection", () => {
  it("says what it counts in a game with more than one Pokédex", () => {
    const markup = render(3);

    expect(markup).toContain("12 of 584 caught");
    expect(markup.replace(/<[^>]+>/g, "")).toContain("All Pokédexes, 219 seen");
  });

  it("says nothing more where the game has one Pokédex", () => {
    const markup = render(1);

    expect(markup).not.toContain("All Pokédexes");
    expect(markup).toContain("219 seen");
  });

  it("names its scope alone where the Play doesn't track seen", () => {
    const markup = render(2, { ...overview, pokedex_mode: "caught_only" });

    expect(markup).toContain(">All Pokédexes<");
    expect(markup).not.toContain("seen");
  });
});
