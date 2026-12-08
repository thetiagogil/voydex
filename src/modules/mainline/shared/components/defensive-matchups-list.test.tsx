import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { toTypeMatchupRows } from "@/modules/mainline/shared/data/type-matchup-rows";

import { DefensiveMatchupsList } from "./defensive-matchups-list";

const members = [
  {
    id: "staraptor",
    name: "Staraptor",
    pokemon: { imageUrl: null, name: "Staraptor", typeSlugs: [] },
  },
  {
    id: "garchomp",
    name: "Garchomp",
    pokemon: { imageUrl: null, name: "Garchomp", typeSlugs: [] },
  },
];

const electric = {
  attackingType: { name: "Electric", slug: "electric" },
  cells: [2, 0],
  immuneCount: 1,
  isPressure: false,
  resistCount: 0,
  weakCount: 1,
};
const ice = {
  attackingType: { name: "Ice", slug: "ice" },
  cells: [2, 4],
  immuneCount: 0,
  isPressure: true,
  resistCount: 0,
  weakCount: 2,
};

const render = (matchups: (typeof electric)[]) =>
  renderToStaticMarkup(
    <DefensiveMatchupsList
      members={members}
      rows={toTypeMatchupRows(matchups, members)}
    />,
  );

describe("DefensiveMatchupsList", () => {
  it("shows only the types to watch, with a way to see all", () => {
    const markup = render([electric, ice]);

    expect(markup).toContain("Ice");
    expect(markup).not.toContain("Electric");
    expect(markup).toContain("See all 2 types");
    expect(markup).toContain('aria-expanded="false"');
  });

  it("says so when no type is to watch", () => {
    const ground = {
      ...electric,
      attackingType: { name: "Ground", slug: "ground" },
    };
    const markup = render([electric, ground]);

    expect(markup).toContain("No type to watch");
    expect(markup).not.toContain("Electric");
    expect(markup).toContain("See all 2 types");
  });

  it("has nothing to fold when every type is to watch", () => {
    const markup = render([ice]);

    expect(markup).toContain("Ice");
    expect(markup).not.toContain("See all");
  });
});
