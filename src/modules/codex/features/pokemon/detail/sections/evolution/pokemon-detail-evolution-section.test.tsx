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
  it("lists a line's stages down the page, each a step in, the one you read picked", () => {
    const markup = row({ ...scope, activeSpeciesId: 2, family: line });
    const stages = markup.match(/<li[^>]*>/g) ?? [];

    expect(stages).toHaveLength(3);
    expect(stages[0]).not.toContain("ml-");
    expect(stages[1]).toContain("ml-4");
    expect(stages[2]).toContain("ml-8");
    expect(markup.match(/aria-current="page"/g)).toHaveLength(1);
    expect(markup).toMatch(/aria-current="page"[^>]*>(?:(?!<\/a>).)*Ivysaur/);
    /* What it takes sits under the stage it leads to; the first has none. */
    expect(markup).toContain("Level 16");
    expect(markup).toContain("Level 32");
    expect(markup.match(/Evolves: /g)).toHaveLength(2);
    /* No cards and no arrows between them: a list of rows. */
    expect(markup.match(/tile-link/g)).toHaveLength(3);
  });

  it("says the line itself while closed", () => {
    expect(row({ ...scope, activeSpeciesId: 1, family: line })).toContain(
      "Bulbasaur → Ivysaur → Venusaur",
    );
  });

  it("lists every branch under its first stage and counts them while closed", () => {
    const markup = row({
      ...scope,
      activeSpeciesId: 133,
      family: branching(8),
    });
    const stages = markup.match(/<li[^>]*>/g) ?? [];

    expect(stages).toHaveLength(9);
    expect(stages.slice(1).every((stage) => stage.includes("ml-4"))).toBe(true);
    expect(markup).toContain("Eevee and 8 evolutions");
    expect(markup).toContain("Use stone 8");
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

  it("wraps many branches into two even rows", () => {
    /* Eight: four and four. Seven: four and three. */
    expect(card(8)).toMatch(/<ul style="max-width:40rem"/);
    expect(card(7)).toMatch(/<ul style="max-width:40rem"/);
    expect(card(6)).toMatch(/<ul style="max-width:30rem"/);
  });

  it("keeps a few branches on one row", () => {
    expect(card(5)).not.toContain("max-width");
    expect(card(3)).not.toContain("max-width");
  });

  it("stays a card with cards for stages", () => {
    const markup = card(3);

    expect(markup).toMatch(/^<section id="evolution"/);
    expect(markup).not.toContain("tile-link");
    expect(markup).not.toContain("accordion");
  });
});
