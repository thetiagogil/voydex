import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Accordion } from "@/shared/components/ui/accordion";

import { PokemonDetailHeroWords } from "./pokemon-detail-hero-words";
import { PokemonDetailPokedexEntryCard } from "./pokemon-detail-pokedex-entry-card";

const entries = [
  { gameNames: ["Sword"], text: "It stores electricity in its cheeks." },
  { gameNames: ["Shield"], text: "They greet each other with their tails." },
];
const sentence = [
  { emphasis: true, text: "0.4 m" },
  { emphasis: false, text: " tall." },
];

const row = (props: Parameters<typeof PokemonDetailPokedexEntryCard>[0]) =>
  renderToStaticMarkup(
    <Accordion defaultValue={["pokedex-entry"]}>
      <PokemonDetailPokedexEntryCard {...props} />
    </Accordion>,
  ).replace(/<!-- -->/g, "");

describe("PokemonDetailPokedexEntryCard", () => {
  it("holds the hero's words as a row, the first entry its answer", () => {
    const markup = row({ entries, sentence });

    expect(markup).toContain('id="pokedex-entry"');
    expect(markup).toMatch(
      /truncate[^"]*">It stores electricity in its cheeks\.</,
    );
    expect(markup).toContain(">Sword</b>");
    expect(markup).toContain(">Shield</b>");
    expect(markup).toContain(">0.4 m</b>");
  });

  it("starts flush under the row's title", () => {
    const markup = row({ entries, sentence });

    expect(markup).not.toContain("mt-5");
    /* The sentence still keeps its distance from the entries. */
    expect(markup).toContain("mt-4");
    expect(row({ entries: [], sentence })).not.toContain("mt-4");
  });

  it("draws nothing with no words", () => {
    expect(row({ entries: [], sentence: [] })).not.toContain("Pokédex entry");
  });
});

describe("PokemonDetailHeroWords", () => {
  it("keeps its room under the hero's actions from 768px", () => {
    const markup = renderToStaticMarkup(
      <PokemonDetailHeroWords entries={entries} sentence={sentence} />,
    );

    expect(markup).toContain("mt-5 max-md:mt-4");
    expect(markup).toContain("mt-4 max-md:mt-3");
  });

  it("names a version only when two say different things", () => {
    expect(
      renderToStaticMarkup(
        <PokemonDetailHeroWords entries={entries.slice(0, 1)} sentence={[]} />,
      ),
    ).not.toContain("<b");
  });
});
