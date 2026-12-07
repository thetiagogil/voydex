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
].map((name, index) => {
  const evolution = species(134 + index, name);
  /* The generation each arrived in: three, two, two and one. */
  const generation = [1, 1, 1, 2, 2, 4, 4, 6][index]!;

  return {
    ...evolution,
    species: { ...evolution.species, introduced_generation_id: generation },
  };
});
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

const wurmple = species(265, "Wurmple");
const silcoon = species(266, "Silcoon");
const beautifly = species(267, "Beautifly");
const cascoon = species(268, "Cascoon");
const dustox = species(269, "Dustox");
/* Two branches of three stages each. */
const forked = family(
  [wurmple, silcoon, beautifly, cascoon, dustox],
  [
    edge(wurmple, silcoon, { minimum_level: 7 }),
    edge(silcoon, beautifly, { minimum_level: 10 }),
    edge(wurmple, cascoon, { minimum_level: 7 }),
    edge(cascoon, dustox, { minimum_level: 10 }),
  ],
  everywhere([wurmple, silcoon, beautifly, cascoon, dustox]),
);

/* The section as a phone's row, open. */
const row = (props: Parameters<typeof PokemonDetailEvolutionSection>[0]) =>
  renderToStaticMarkup(
    <Accordion defaultValue={["evolution"]}>
      <PokemonDetailEvolutionSection {...props} layout="row" />
    </Accordion>,
  ).replace(/<!-- -->/g, "");

describe("PokemonDetailEvolutionSection as a phone's row", () => {
  it("draws three stages down the page, each arrow marked with the level, the one you read picked", () => {
    const markup = row({ ...scope, activeSpeciesId: 2, family: line });
    /* The chart, after the line the closed row says. */
    const chart = markup.slice(markup.indexOf("href="));
    const order = [
      ">Bulbasaur<",
      "Into Ivysaur: Level 16",
      "Lv. 16",
      ">Ivysaur<",
      "Into Venusaur: Level 32",
      "Lv. 32",
      ">Venusaur<",
    ];
    const places = order.map((text) => chart.indexOf(text));

    expect(places).not.toContain(-1);
    expect(places).toEqual(places.toSorted((a, b) => a - b));
    expect(markup.match(/aria-current="page"/g)).toHaveLength(1);
    expect(markup).toMatch(/aria-current="page"[^>]*>(?:(?!<\/a>).)*Ivysaur/);
    /* The words are the tip's and the button's name, never on the chart. */
    expect(markup).not.toContain(">Level 16<");
    /* The arrows point down the page. */
    expect(markup.match(/rotate-90/g)).toHaveLength(2);
  });

  it("says the line itself while closed", () => {
    expect(row({ ...scope, activeSpeciesId: 1, family: line })).toContain(
      "Bulbasaur → Ivysaur → Venusaur",
    );
  });

  it("puts branches of three stages side by side, each going down on its own", () => {
    const markup = row({ ...scope, activeSpeciesId: 265, family: forked });

    expect(markup).toContain("grid-cols-2");
    expect(markup.match(/rotate-90/g)).toHaveLength(4);
  });

  it("reads two stages across, the branches stacked beside the stage", () => {
    const markup = row({
      ...scope,
      activeSpeciesId: 133,
      family: branching(3),
    });

    expect(markup).not.toContain("rotate-90");
    /* The branches share the marks' column and the cards', so cards line up. */
    expect(markup.match(/grid-cols-subgrid/g)).toHaveLength(3);
  });

  it("fans eight branches out under the stage, in a tile for each generation", () => {
    const markup = row({
      ...scope,
      activeSpeciesId: 133,
      family: branching(8),
    });
    const groups = markup.match(
      /<ul class="max-xl:tile[^"]*">(?:(?!<\/ul>).)*<\/ul>/g,
    );

    /* Vaporeon, Jolteon and Flareon, then Espeon and Umbreon, and so on. */
    expect(
      groups?.map((group) => group.match(/sr-only">Into /g)?.length),
    ).toEqual([3, 2, 2, 1]);
    /* Each with its own arrow down from Eevee, never one between two. */
    expect(markup.match(/rotate-90/g)).toHaveLength(8);
    expect(markup.match(/<span class="sr-only">Into /g)).toHaveLength(8);
    expect(markup.match(/>Eevee</g)).toHaveLength(1);
    expect(markup).toContain("Eevee and 8 evolutions");
    expect(markup).toContain("Into Sylveon: Use stone 8");
  });

  it("cuts a big generation into tiles of three, so no card is squeezed", () => {
    /* Milcery's nine Alcremie, all from one generation. */
    const milcery = species(868, "Milcery");
    const alcremie = Array.from({ length: 9 }, (_, index) => {
      const form = species(869 + index, `Alcremie ${index + 1}`);

      return {
        ...form,
        species: { ...form.species, introduced_generation_id: 8 },
      };
    });
    const markup = row({
      ...scope,
      activeSpeciesId: 868,
      family: family(
        [milcery, ...alcremie],
        alcremie.map((form) => edge(milcery, form)),
        everywhere([milcery, ...alcremie]),
      ),
    });
    const groups = markup.match(
      /<ul class="max-xl:tile[^"]*">(?:(?!<\/ul>).)*<\/ul>/g,
    );

    expect(
      groups?.map((group) => group.match(/sr-only">Into /g)?.length),
    ).toEqual([3, 3, 3]);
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
  const card = (props: { activeSpeciesId: number; family: typeof line }) =>
    renderToStaticMarkup(
      <PokemonDetailEvolutionSection {...scope} {...props} />,
    );

  it("reads three stages across, branches stacked in one column", () => {
    const markup = card({ activeSpeciesId: 265, family: forked });

    expect(markup).not.toContain("rotate-90");
    expect(markup).not.toContain("max-xl:tile");
  });

  it("fans more than three branches out under their stage, a tile per generation", () => {
    const markup = card({ activeSpeciesId: 133, family: branching(4) });

    expect(markup).toContain("md:flex-wrap");
    expect(markup.match(/<ul class="max-xl:tile/g)).toHaveLength(2);
    expect(markup.match(/rotate-90/g)).toHaveLength(4);
  });

  it("stays a card with cards for stages", () => {
    const markup = card({ activeSpeciesId: 133, family: branching(3) });

    expect(markup).toMatch(/^<section id="evolution"/);
    expect(markup).not.toContain("tile-link");
    /* Nothing clips the cards' focus rings or their lift. */
    expect(markup).not.toContain("overflow-x-auto");
    expect(markup).not.toContain("accordion");
  });
});
