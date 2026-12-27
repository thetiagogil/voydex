import { describe, expect, it } from "vitest";

import {
  buildLibraryEntries,
  buildNameEntries,
  getSearchHref,
  SEARCH_ROWS_PER_KIND,
  searchEntries,
  type SearchLibrary,
  type SearchRow,
} from "@/modules/mainline/features/search/data/search-model";
import type { SearchNamesFile } from "@/modules/mainline/features/search/search-files";

const names: SearchNamesFile = {
  games: [
    {
      expansions: [],
      games: [
        { name: "Pokémon Omega Ruby", slug: "omega-ruby" },
        { name: "Pokémon Alpha Sapphire", slug: "alpha-sapphire" },
      ],
      name: "Omega Ruby / Alpha Sapphire",
      region: "Hoenn",
      slug: "oras",
      year: 2014,
    },
    {
      expansions: ["The Isle of Armor", "The Crown Tundra"],
      games: [
        { name: "Pokémon Sword", slug: "sword" },
        { name: "Pokémon Shield", slug: "shield" },
      ],
      name: "Sword / Shield",
      region: "Galar",
      slug: "swsh",
      year: 2019,
    },
  ],
  pokedexes: [
    { count: 400, game: "swsh", name: "Galar Pokedex", slug: "galar" },
    { count: 211, game: "swsh", name: "Isle of Armor Pokedex", slug: "ioa" },
  ],
  pokemon: [
    {
      forms: [],
      name: "Yanmega",
      number: 5,
      picture: "yanmega",
      slug: "yanmega",
      types: [2],
    },
    {
      forms: [
        { name: "Mega Charizard X", slug: "mega-charizard-x", types: [0, 3] },
        { name: "Mega Charizard Y", slug: "mega-charizard-y", types: [0, 2] },
      ],
      name: "Charizard",
      number: 6,
      picture: "charizard",
      slug: "charizard",
      types: [0, 2],
    },
    {
      forms: [{ name: "Alolan Vulpix", slug: "alolan-vulpix", types: [1] }],
      name: "Vulpix",
      number: 37,
      picture: "vulpix",
      slug: "vulpix",
      types: [0],
    },
    ...["Swinub", "Swampert", "Swellow", "Swablu", "Swalot"].map(
      (name, place) => ({
        forms: [],
        name,
        number: 220 + place,
        picture: name.toLowerCase(),
        slug: name.toLowerCase(),
        types: [0],
      }),
    ),
  ],
  types: [
    { name: "Fire", slug: "fire" },
    { name: "Ice", slug: "ice" },
    { name: "Flying", slug: "flying" },
    { name: "Dragon", slug: "dragon" },
  ],
};

const library: SearchLibrary = {
  plans: [
    {
      id: "plan-1",
      memberCount: 6,
      name: "Swampert rain team",
      versionGroupName: "Omega Ruby / Alpha Sapphire",
    },
  ],
  plays: [
    {
      gameName: "Pokémon Sword",
      gameSlug: "sword",
      id: "play-1",
      name: "Galar run",
      rules: ["Nuzlocke"],
      statusName: "Playing",
      tags: ["Shiny hunt"],
      trainerName: "Tiago",
      versionGroupSlug: "swsh",
    },
  ],
};

const entries = [...buildLibraryEntries(library), ...buildNameEntries(names)];

const search = (
  typed: string,
  more: Partial<Parameters<typeof searchEntries>[0]> = {},
) => searchEntries({ entries, typed, ...more });

const found = (typed: string) => {
  const results = search(typed);

  if (results.status !== "found") throw new Error(results.status);

  return results.groups;
};

/* A text with its marked letters in brackets: "[Sw]ampert". */
const shown = (text: string, marks: SearchRow["titleMarks"]) =>
  marks.reduceRight(
    (marked, [start, end]) =>
      `${marked.slice(0, start)}[${marked.slice(start, end)}]${marked.slice(end)}`,
    text,
  );

const rowsOf = (typed: string) =>
  found(typed).flatMap((group) =>
    group.rows.map(
      (row) =>
        `${row.kind}: ${shown(row.title, row.titleMarks)} | ${shown(row.line, row.lineMarks)}`,
    ),
  );

describe("searchEntries", () => {
  it("lists yours first, then Pokémon, games and Pokédexes", () => {
    expect(found("sw").map((group) => group.title)).toEqual([
      "Your Plays",
      "Your Plans",
      "Pokémon",
      "Games",
      "Pokédexes",
    ]);
  });

  it("marks the typed letters in the name, and in the grey line when the match is there", () => {
    expect(rowsOf("sw")).toEqual([
      "play: Galar run | Pokémon [Sw]ord, playing",
      "plan: [Sw]ampert rain team | Omega Ruby and Alpha Sapphire, 6 Pokémon",
      "pokemon: [Sw]inub | #220",
      "pokemon: [Sw]ampert | #221",
      "pokemon: [Sw]ellow | #222",
      "pokemon: [Sw]ablu | #223",
      "game: [Sw]ord and Shield | 2019, Galar",
      "pokedex: Galar Pokédex | [Sw]ord and Shield, 400 Pokémon",
      "pokedex: Isle of Armor Pokédex | [Sw]ord and Shield, 211 Pokémon",
    ]);
  });

  it("shows a few of a kind with the count of them all, and more once opened", () => {
    const [pokemon] = found("sw").filter((group) => group.kind === "pokemon");

    expect(pokemon?.rows).toHaveLength(SEARCH_ROWS_PER_KIND);
    expect(pokemon?.total).toBe(5);

    const opened = search("sw", { opened: new Set(["pokemon"]) });

    expect(
      opened.status === "found" &&
        opened.groups.find((group) => group.kind === "pokemon")?.rows.length,
    ).toBe(5);
  });

  it("puts a name that starts with it before one that only holds it", () => {
    expect(rowsOf("ruby")[0]).toBe(
      "plan: Swampert rain team | Omega [Ruby] and Alpha Sapphire, 6 Pokémon",
    );
    expect(rowsOf("swa").slice(1, 4)).toEqual([
      "pokemon: [Swa]mpert | #221",
      "pokemon: [Swa]blu | #223",
      "pokemon: [Swa]lot | #224",
    ]);
  });

  it("says why on the grey line when a row is found by something it doesn't show", () => {
    expect(rowsOf("nuzlocke")).toEqual(["play: Galar run | Rule: [Nuzlocke]"]);
    expect(rowsOf("shiny")).toEqual(["play: Galar run | Tag: [Shiny] hunt"]);
    expect(rowsOf("tiago")).toEqual(["play: Galar run | Trainer: [Tiago]"]);
    expect(rowsOf("crown")).toEqual([
      "game: Sword and Shield | Expansion: The [Crown] Tundra",
    ]);
  });

  it("finds a Pokémon by a form, drawn as that form and opening it", () => {
    expect(rowsOf("alolan vulpix")).toEqual([
      "pokemon: [Vulpix] | Form: [Alolan] [Vulpix]",
    ]);
    expect(rowsOf("mega y")).toEqual([
      "pokemon: Charizard | Form: [Mega] Charizard [Y]",
      "pokemon: [Y]an[mega] | #005",
    ]);

    const [row] = found("mega y")[0]?.rows ?? [];

    expect(row?.picture).toEqual({
      kind: "pokemon",
      name: "Mega Charizard Y",
      slug: "mega-charizard-y",
      types: [
        { name: "Fire", slug: "fire" },
        { name: "Flying", slug: "flying" },
      ],
    });
    expect(row?.key).toBe("pokemon:charizard");
    expect(row && getSearchHref(row.target)).toBe(
      "/app/codex/pokemon/charizard?form=mega-charizard-y",
    );
  });

  it("finds a game by one version's full name, on that version's box", () => {
    const [row] = found("pokemon shield")[0]?.rows ?? [];

    expect(row?.title).toBe("Sword and Shield");
    expect(row?.line).toBe("2019, Galar");
    expect(row?.picture).toEqual({
      gameName: "Pokémon Shield",
      gameSlug: "shield",
      kind: "cover",
    });
    expect(row && getSearchHref(row.target)).toBe(
      "/app/codex/games/swsh?version=shield",
    );
  });

  it("finds a Pokémon by its number", () => {
    expect(rowsOf("037")).toEqual(["pokemon: Vulpix | #[037]"]);
  });

  it("offers the closest names for a misspelt search, unmarked", () => {
    const results = search("charzard");

    expect(results.status).toBe("close");
    expect(
      results.status === "close" &&
        results.groups.map((group) => group.rows.map((row) => row.title)),
    ).toEqual([["Charizard"]]);
    expect(
      results.status === "close" && results.groups[0]?.rows[0]?.titleMarks,
    ).toEqual([]);
  });

  it("says so when nothing is close either", () => {
    expect(search("  zzzzzz ")).toEqual({ status: "none", typed: "zzzzzz" });
  });

  it("shows what was last opened when nothing is typed, by kind", () => {
    const results = search(" ", {
      recent: ["pokedex:swsh:galar", "play:gone", "play:play-1"],
    });

    expect(
      results.status === "recent" &&
        results.rows.map((row) => `${row.title} | ${row.line}`),
    ).toEqual([
      "Galar Pokédex | Pokédex in Sword and Shield",
      "Galar run | Your Play",
    ]);
  });
});

describe("getSearchHref", () => {
  it("opens each kind's own page", () => {
    expect(getSearchHref({ kind: "play", playId: "p1" })).toBe(
      "/app/plays/play?id=p1",
    );
    expect(getSearchHref({ kind: "plan", planId: "t1" })).toBe(
      "/app/plans/plan?id=t1",
    );
    expect(
      getSearchHref({
        kind: "pokedex",
        pokedexSlug: "galar",
        versionGroupSlug: "swsh",
      }),
    ).toBe("/app/codex/games/swsh/pokedexes/galar");
  });

  it("opens a Pokémon in the game of the Play you are in", () => {
    const target = { kind: "pokemon", speciesSlug: "vulpix" } as const;

    expect(getSearchHref(target)).toBe("/app/codex/pokemon/vulpix");
    expect(getSearchHref(target, "swsh")).toBe(
      "/app/codex/pokemon/vulpix?game=swsh",
    );
  });
});
