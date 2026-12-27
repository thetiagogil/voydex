import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  edge,
  family,
  species,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-evolution-test-fixtures";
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

/* A level-up, as the record keeps it. */
const levelUp = (level: number) => ({
  minimum_level: level,
  requirements: [{ mark: "levelUp", text: `Level up to ${level}` }],
});

const bulbasaur = species(1, "Bulbasaur");
const ivysaur = species(2, "Ivysaur");
const venusaur = species(3, "Venusaur");
const line = family(
  [bulbasaur, ivysaur, venusaur],
  [edge(bulbasaur, ivysaur, levelUp(16)), edge(ivysaur, venusaur, levelUp(32))],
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
      edge(eevee, evolution, {
        requirements: [{ mark: "item", text: `Use stone ${index + 1}` }],
      }),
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
    edge(wurmple, silcoon, levelUp(7)),
    edge(silcoon, beautifly, levelUp(10)),
    edge(wurmple, cascoon, levelUp(7)),
    edge(cascoon, dustox, levelUp(10)),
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
      "Into Ivysaur: Level up to 16",
      "Lv. 16",
      ">Ivysaur<",
      "Into Venusaur: Level up to 32",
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
    expect(markup.match(/rotate:90deg/g)).toHaveLength(2);
  });

  /* The closed row's answer: what the trigger holds. */
  const closed = (activeSpeciesId: number, group: typeof line) => {
    const markup = row({ ...scope, activeSpeciesId, family: group });
    const trigger = markup.slice(
      markup.indexOf("<button"),
      markup.indexOf("</button>"),
    );

    return {
      arrows: trigger.match(/→/g)?.length ?? 0,
      names: [...trigger.matchAll(/sr-only">(?:, )?([^<]+)</g)].map(
        ([, name]) => name,
      ),
      pictures: trigger.match(/aspect-square/g)?.length ?? 0,
    };
  };

  it("shows the line itself while closed, an arrow between its pictures", () => {
    expect(closed(1, line)).toEqual({
      arrows: 2,
      names: ["Bulbasaur", "Ivysaur", "Venusaur"],
      pictures: 3,
    });
  });

  it("shows all a stage can become while closed, after one arrow", () => {
    const { arrows, names, pictures } = closed(133, branching(8));

    expect(names[0]).toBe("Eevee");
    expect(names).toHaveLength(9);
    expect(pictures).toBe(9);
    expect(arrows).toBe(1);
  });

  it("puts branches of three stages side by side, each going down on its own", () => {
    const markup = row({ ...scope, activeSpeciesId: 265, family: forked });

    expect(markup).toContain("grid-cols-2");
    /* Each arrow points at the middle of its card: out to either side, then down. */
    expect(markup).toContain("rotate:104deg");
    expect(markup).toContain("rotate:76deg");
    expect(markup.match(/rotate:90deg/g)).toHaveLength(2);
  });

  it("reads two stages across, the branches stacked beside the stage", () => {
    const markup = row({
      ...scope,
      activeSpeciesId: 133,
      family: branching(3),
    });

    expect(markup).not.toContain("rotate:90deg");
    /* Up to the first, straight to the middle one, down to the last. */
    const arrows = markup.match(/lucide-arrow-right[^>]*>/g) ?? [];

    expect(
      arrows.map((arrow) => arrow.match(/rotate:(-?\d+)deg/)?.[1] ?? "0"),
    ).toEqual(["-45", "0", "45"]);
    /* The branches share the marks' column and the cards', so cards line up. */
    expect(markup.match(/grid-cols-subgrid/g)).toHaveLength(3);
  });

  it("fans eight branches out in one row from 1280px, never an arrow between two", () => {
    const markup = row({
      ...scope,
      activeSpeciesId: 133,
      family: branching(8),
    });
    const fan = markup.slice(
      markup.indexOf("hidden w-full xl:block"),
      markup.indexOf("xl:hidden"),
    );

    expect(fan).toContain("grid-flow-col");
    /* Each arrow leans out from Eevee, the same way on each side. */
    expect(
      fan.match(/rotate:\d+deg/g)?.map((angle) => angle.slice(7, -3)),
    ).toEqual(["110", "110", "110", "110", "70", "70", "70", "70"]);
    expect(fan.match(/>Eevee</g)).toHaveLength(1);
    expect(markup).toContain("Into Sylveon: Use stone 8");
  });

  it("groups them by generation below 1280px, Eevee before each group, its link met once", () => {
    const markup = row({
      ...scope,
      activeSpeciesId: 133,
      family: branching(8),
    });
    const groups = markup
      .slice(markup.indexOf("xl:hidden"))
      .split('<li class="flex py-4')
      .slice(1);

    expect(
      groups.map((group) => group.match(/sr-only">Into /g)?.length),
    ).toEqual([3, 2, 2, 1]);
    expect(groups.every((group) => group.includes(">Eevee<"))).toBe(true);
    /* Only the first Eevee is a link the keyboard and a screen reader meet. */
    expect(groups[0]).not.toContain('aria-hidden="true" tabindex="-1"');
    for (const group of groups.slice(1)) {
      expect(group).toContain('aria-hidden="true" tabindex="-1"');
    }
    /* Each group reads across, as Tyrogue does. */
    expect(groups.join("")).not.toContain("rotate:90deg");
  });

  it("cuts a big generation into groups of three", () => {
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
    const groups = markup
      .slice(markup.indexOf("xl:hidden"))
      .split('<li class="flex py-4')
      .slice(1);

    expect(
      groups.map((group) => group.match(/sr-only">Into /g)?.length),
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

    expect(markup).not.toContain("rotate:90deg");
    expect(markup).not.toContain("grid-flow-col");
  });

  it("fans more than three branches out under their stage", () => {
    const markup = card({ activeSpeciesId: 133, family: branching(4) });

    expect(markup).toContain("hidden w-full xl:block");
    expect(markup).toContain("grid-flow-col");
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
