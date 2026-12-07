import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  edge,
  family,
  species,
} from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-test-fixtures";
import { Accordion } from "@/shared/components/ui/accordion";

import { PokemonDetailEvolutionSection } from "./pokemon-detail-evolution-section";

const scope = {
  activeFormId: null,
  activeGenerationSortOrder: 8,
  activeVersionGroupIds: [19],
  activeVersionGroupSlug: "swsh",
};

/* Every member, handed out by the open game. */
const everywhere = (members: ReturnType<typeof species>[]) =>
  members.map((member) => ({
    formId: null,
    speciesId: member.species.id,
    versionGroupId: 19,
  }));

const bulbasaur = species(1, "Bulbasaur");
const ivysaur = species(2, "Ivysaur");
const venusaur = species(3, "Venusaur");
const line = family(
  [bulbasaur, ivysaur, venusaur],
  [
    edge(bulbasaur, ivysaur, { minimum_level: 16 }),
    edge(ivysaur, venusaur, { minimum_level: 32 }),
  ],
  everywhere([bulbasaur, ivysaur, venusaur]),
);

const eevee = species(133, "Eevee");
const eeveelutions = [
  "Vaporeon",
  "Jolteon",
  "Flareon",
  "Espeon",
  "Umbreon",
  "Leafeon",
  "Glaceon",
  "Sylveon",
].map((name, index) => species(134 + index, name));
const branching = (count: number) => {
  const evolutions = eeveelutions.slice(0, count);

  return family(
    [eevee, ...evolutions],
    evolutions.map((evolution, index) =>
      edge(eevee, evolution, { condition_summary: `use stone ${index + 1}` }),
    ),
    everywhere([eevee, ...evolutions]),
  );
};

/* The section as a phone's row, open. */
const row = (props: Parameters<typeof PokemonDetailEvolutionSection>[0]) =>
  renderToStaticMarkup(
    <Accordion defaultValue={["evolution"]}>
      <PokemonDetailEvolutionSection {...props} layout="row" />
    </Accordion>,
  ).replace(/<!-- -->/g, "");

describe("PokemonDetailEvolutionSection as a phone's row", () => {
  it("draws a line down the page, each stage under what it takes, the one you read picked", () => {
    const markup = row({ ...scope, activeSpeciesId: 2, family: line });
    /* The chart, after the line the closed row says. */
    const chart = markup.slice(markup.indexOf("href="));
    const order = ["Bulbasaur", "Level 16", "Ivysaur", "Level 32", "Venusaur"];
    const places = order.map((text) => chart.indexOf(text));

    expect(places).toEqual(places.toSorted((a, b) => a - b));
    expect(markup.match(/aria-current="page"/g)).toHaveLength(1);
    expect(markup).toMatch(/aria-current="page"[^>]*>(?:(?!<\/a>).)*Ivysaur/);
    expect(markup.match(/Evolves: /g)).toHaveLength(2);
    /* The arrows point down the page. */
    expect(markup.match(/rotate-90/g)).toHaveLength(2);
  });

  it("says the line itself while closed", () => {
    expect(row({ ...scope, activeSpeciesId: 1, family: line })).toContain(
      "Bulbasaur → Ivysaur → Venusaur",
    );
  });

  it("puts the branches side by side, three to a row, and counts them while closed", () => {
    const markup = row({
      ...scope,
      activeSpeciesId: 133,
      family: branching(8),
    });

    expect(markup).toContain("grid-cols-3");
    /* Each branch lines its condition and its card up with the others'. */
    expect(markup.match(/grid-rows-subgrid/g)).toHaveLength(8);
    expect(markup).toContain("Eevee and 8 evolutions");
    expect(markup).toContain("Use stone 8");
  });

  it("puts two branches side by side", () => {
    expect(
      row({ ...scope, activeSpeciesId: 133, family: branching(2) }),
    ).toContain("grid-cols-2");
  });

  it("draws nothing for a Pokémon that doesn't evolve", () => {
    expect(
      row({
        ...scope,
        activeSpeciesId: 133,
        family: family([eevee], [], everywhere([eevee])),
      }),
    ).not.toContain("Evolution");
  });
});

describe("PokemonDetailEvolutionSection from 768px", () => {
  const card = (count: number) =>
    renderToStaticMarkup(
      <PokemonDetailEvolutionSection
        {...scope}
        activeSpeciesId={133}
        family={branching(count)}
      />,
    );

  it("reads across, many branches stacked in two columns beside the stage", () => {
    expect(card(8)).toContain("grid-cols-2");
    expect(card(4)).toContain("grid-cols-2");
    /* The arrows point across. */
    expect(card(3)).not.toContain("rotate-90");
  });

  it("stacks a few branches in one column", () => {
    expect(card(3)).toContain("grid-cols-1");
    expect(card(3)).not.toContain("grid-cols-2");
  });

  it("stays a card with cards for stages", () => {
    const markup = card(3);

    expect(markup).toMatch(/^<section id="evolution"/);
    expect(markup).not.toContain("tile-link");
    /* Nothing clips the cards' focus rings or their lift. */
    expect(markup).not.toContain("overflow-x-auto");
    expect(markup).not.toContain("accordion");
  });
});
