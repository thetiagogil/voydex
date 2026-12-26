import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { toTypeMatchupRows } from "@/modules/mainline/shared/data/type-matchup-rows";

import { DefensiveMatchupsTable } from "./defensive-matchups-table";

const members = [
  {
    id: "scout",
    name: "Scout",
    pokemon: { imageUrl: null, name: "Luxray", typeSlugs: ["electric"] },
  },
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

const rows = toTypeMatchupRows(
  [
    {
      attackingType: { name: "Electric", slug: "electric" },
      cells: [1, 2, 0],
      immuneCount: 1,
      isPressure: false,
      resistCount: 0,
      weakCount: 1,
    },
    {
      attackingType: { name: "Ice", slug: "ice" },
      cells: [0.5, 2, 4],
      immuneCount: 0,
      isPressure: true,
      resistCount: 1,
      weakCount: 2,
    },
  ],
  members,
);

describe("DefensiveMatchupsTable", () => {
  const markup = renderToStaticMarkup(
    <DefensiveMatchupsTable caption="Matchups" members={members} rows={rows} />,
  );

  it("starts with nothing dimmed and no hover fills of its own", () => {
    expect(markup).not.toContain("opacity-40");
    expect(markup).not.toContain("group-hover");
  });

  it("lets the keyboard reach each Pokémon's head", () => {
    expect(markup.match(/tabindex="0"/g)).toHaveLength(members.length);
  });

  it("opens each Pokémon's tip from its picture as well as its name", () => {
    /* A picture and a name for each, both triggers. */
    expect(markup.match(/data-slot="tooltip-trigger"/g)).toHaveLength(
      members.length * 2,
    );
  });

  it("leaves the counts out in a sheet too narrow for them", () => {
    const narrow = renderToStaticMarkup(
      <DefensiveMatchupsTable
        caption="Matchups"
        counts={false}
        members={members}
        rows={rows}
      />,
    );

    expect(markup).toContain("Resist");
    expect(narrow).not.toContain("Resist");
  });
});
