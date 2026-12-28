import { describe, expect, it } from "vitest";

import {
  getPokemonDetailSharedWhereToFindRows,
  getPokemonDetailWhereToFindSummary,
  getPokemonDetailWhereToFindRows,
  type PokemonDetailWhereToFindRow,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/availability/pokemon-detail-availability-display";
import type { PokemonDetailVersionGroupScope } from "@/modules/mainline/features/codex/pokemon/detail/types";
import { kantoGen1Map } from "@/modules/reference/features/maps/data/kanto-gen-1-map";
import type {
  EncounterWay,
  Game,
  Location,
  PokemonAvailabilitySummary,
  PokemonEncounter,
  PokemonEncounterSummary,
  VersionGroup,
} from "@/modules/reference/types";

const versionGroup = (
  id: number,
  slug: string,
  name: string,
  parentId: number | null = null,
) =>
  ({
    generation_id: 8,
    id,
    name,
    parent_version_group_id: parentId,
    slug,
    sort_order: id,
  }) as VersionGroup;

const game = (id: number, slug: string, name: string) =>
  ({
    generation_id: 8,
    id,
    name,
    slug,
    sort_order: id,
    version_group_id: 18,
  }) as Game;

const swsh = versionGroup(18, "swsh", "Sword / Shield");
const isleOfArmor = versionGroup(19, "swsh-ioa", "The Isle of Armor", 18);
const sword = game(31, "sword", "Pokémon Sword");
const shield = game(32, "shield", "Pokémon Shield");
const scope: PokemonDetailVersionGroupScope = {
  expansions: [isleOfArmor],
  games: [sword, shield],
  versionGroup: swsh,
};

const place = (id: number, name: string) =>
  ({ id, name, region_id: 8, slug: `galar-${id}` }) as Location;
const way = (id: number, slug: string, name: string) =>
  ({ id, name, slug, sort_order: id }) as EncounterWay;
const walking = way(1, "walking", "Walking");
const fishing = way(3, "fishing-rod", "Fishing Rod");
const raid = way(19, "raid", "Raid dens");

const met = (
  id: number,
  location: Location,
  encounterWay: EncounterWay,
  storyOrder: number,
  levels: [number | null, number | null],
  options: {
    condition?: string;
    game?: Game | null;
    group?: VersionGroup;
    price?: string;
  } = {},
): PokemonEncounterSummary => ({
  encounter: {
    condition: options.condition ?? null,
    encounter_way_id: encounterWay.id,
    form_id: 2500,
    game_id: options.game?.id ?? null,
    id,
    level_max: levels[1],
    level_min: levels[0],
    location_id: location.id,
    price: options.price ?? null,
    species_id: 25,
    version_group_id: (options.group ?? swsh).id,
  } as PokemonEncounter,
  game: options.game ?? null,
  location,
  storyOrder,
  versionGroup: options.group ?? swsh,
  way: encounterWay,
});

const route4 = place(4, "Route 4");
const route1 = place(1, "Route 1");
const slumberingWeald = place(9, "Slumbering Weald");
const fieldsOfHonor = place(40, "Fields of Honor");

describe("getPokemonDetailWhereToFindRows places", () => {
  it("lists each game's places in story order, every way of a place on one line", () => {
    const rows = getPokemonDetailWhereToFindRows({
      availability: [],
      encounters: [
        met(1, route4, walking, 5, [10, 14]),
        met(2, route4, fishing, 5, [20, 20]),
        met(3, route1, walking, 2, [2, 5], { condition: "Night" }),
        met(4, slumberingWeald, raid, 3, [15, 65], { game: shield }),
      ],
      listWhenAbsent: true,
      versionGroup: scope,
    });

    expect(rows[0]?.places).toEqual([
      {
        finds: [
          {
            facts: ["Lv 2–5", "Night"],
            key: "walking:all",
            name: "Walking",
            order: 1,
            slug: "walking",
          },
        ],
        key: "place-1",
        label: "Route 1",
        slug: "galar-1",
        ways: [{ label: "Walking, Lv 2–5 (night)", slug: "walking" }],
      },
      {
        finds: [
          {
            facts: ["Lv 10–14"],
            key: "walking:all",
            name: "Walking",
            order: 1,
            slug: "walking",
          },
          {
            facts: ["Lv 20"],
            key: "fishing-rod:all",
            name: "Fishing Rod",
            order: 3,
            slug: "fishing-rod",
          },
        ],
        key: "place-4",
        label: "Route 4",
        slug: "galar-4",
        ways: [
          { label: "Walking, Lv 10–14", slug: "walking" },
          { label: "Fishing Rod, Lv 20", slug: "fishing-rod" },
        ],
      },
    ]);
    /* Shield's own row shows only in Shield. */
    expect(rows[1]?.places.map((row) => row.label)).toEqual([
      "Route 1",
      "Slumbering Weald",
      "Route 4",
    ]);
    expect(rows[1]?.places[1]?.ways).toEqual([
      { label: "Raid dens, Lv 15–65", slug: "raid" },
    ]);
  });

  it("names the rod each line takes, with a rod's own condition", () => {
    const oldRod = way(7, "old-rod", "Old Rod");
    const goodRod = way(8, "good-rod", "Good Rod");
    const superRod = way(9, "super-rod", "Super Rod");
    const rows = getPokemonDetailWhereToFindRows({
      availability: [],
      encounters: [
        /* The summaries arrive in the ways' order, Old Rod first. */
        met(7, route4, oldRod, 5, [10, 10], { condition: "During a swarm" }),
        met(8, route4, goodRod, 5, [20, 20], { condition: "Night" }),
        met(9, route4, superRod, 5, [40, 40]),
      ],
      listWhenAbsent: true,
      versionGroup: scope,
    });

    expect(rows[0]?.places[0]?.ways).toEqual([
      { label: "Old Rod, Lv 10 (during a swarm)", slug: "old-rod" },
      { label: "Good Rod, Lv 20 (night)", slug: "good-rod" },
      { label: "Super Rod, Lv 40", slug: "super-rod" },
    ]);
  });

  it("adds an expansion's row for its places alone, marks its version exclusives, and reads a trade without levels", () => {
    const trade = way(24, "trade", "In-game trade");
    const rows = getPokemonDetailWhereToFindRows({
      availability: [],
      encounters: [
        met(5, fieldsOfHonor, trade, 1, [null, null], { group: isleOfArmor }),
        met(6, fieldsOfHonor, raid, 1, [15, 20], {
          game: sword,
          group: isleOfArmor,
        }),
      ],
      listWhenAbsent: true,
      versionGroup: scope,
    });

    expect(rows.map((row) => row.label)).toEqual([
      "Sword",
      "Shield",
      "The Isle of Armor",
    ]);
    expect(rows[2]?.places.map((row) => [row.label, row.ways])).toEqual([
      [
        "Fields of Honor",
        [
          { label: "In-game trade", slug: "trade" },
          { label: "Raid dens, Lv 15–20, Sword only", slug: "raid" },
        ],
      ],
    ]);
    expect(rows[2]?.places[0]?.finds.map((find) => find.facts)).toEqual([
      [],
      ["Lv 15–20", "Sword only"],
    ]);
    expect(rows[2]?.ways).toEqual([]);
  });

  it("says what a prize or a bought Pokémon costs after its level", () => {
    const prize = way(34, "prize", "Game Corner prize");
    const rows = getPokemonDetailWhereToFindRows({
      availability: [],
      encounters: [met(10, route4, prize, 5, [15, 15], { price: "230 coins" })],
      listWhenAbsent: true,
      versionGroup: scope,
    });

    expect(rows[0]?.places[0]?.ways).toEqual([
      { label: "Game Corner prize for 230 coins, Lv 15", slug: "prize" },
    ]);
    expect(rows[0]?.places[0]?.finds[0]?.facts).toEqual(["230 coins", "Lv 15"]);
  });

  it("keeps a game with no place and no way as missing", () => {
    const rows = getPokemonDetailWhereToFindRows({
      availability: [],
      listWhenAbsent: true,
      versionGroup: scope,
    });

    expect(rows.map((row) => [row.places.length, row.ways.length])).toEqual([
      [0, 0],
      [0, 0],
    ]);
  });
});

describe("getPokemonDetailWhereToFindRows map", () => {
  const yellow = versionGroup(2, "yellow", "Yellow");
  const yellowScope: PokemonDetailVersionGroupScope = {
    expansions: [],
    games: [game(3, "yellow", "Pokémon Yellow")],
    versionGroup: yellow,
  };
  const route5 = {
    id: 60,
    name: "Route 5",
    region_id: 1,
    slug: "kanto-route-5",
  } as Location;

  it("gives a game its map when a place of its is on it", () => {
    const [row] = getPokemonDetailWhereToFindRows({
      availability: [],
      encounters: [met(1, route5, walking, 5, [7, 7], { group: yellow })],
      listWhenAbsent: true,
      versionGroup: yellowScope,
    });

    expect(row?.map).toBe(kantoGen1Map);
    expect(row?.places[0]?.slug).toBe("kanto-route-5");
  });

  it("gives no map to a game with no place to show on it", () => {
    const [row] = getPokemonDetailWhereToFindRows({
      availability: [],
      listWhenAbsent: true,
      versionGroup: yellowScope,
    });

    expect(row?.map).toBeNull();
  });

  it("gives no map to a game that has none yet, nor to an expansion", () => {
    const rows = getPokemonDetailWhereToFindRows({
      availability: [],
      encounters: [
        met(1, route4, walking, 5, [10, 14]),
        met(5, fieldsOfHonor, raid, 1, [15, 20], { group: isleOfArmor }),
      ],
      listWhenAbsent: true,
      versionGroup: scope,
    });

    expect(rows.map((row) => row.map)).toEqual([null, null, null]);
  });
});

describe("getPokemonDetailWhereToFindRows ways", () => {
  const found = (
    method: { name: string; slug: string },
    notes: string | null,
  ): PokemonAvailabilitySummary =>
    ({
      availability: { notes },
      game: null,
      method: { ...method, description: "How this way works." },
      sourceVersionGroup: null,
      targetVersionGroup: swsh,
    }) as PokemonAvailabilitySummary;
  const getWay = (row: PokemonAvailabilitySummary) =>
    getPokemonDetailWhereToFindRows({
      availability: [row],
      versionGroup: scope,
    })[0]?.ways[0];

  it("keeps a game's own note apart from a general description", () => {
    expect(
      getWay(
        found(
          { name: "Gift", slug: "gift" },
          "Received after becoming Champion.",
        ),
      ),
    ).toEqual({
      detail: "Received after becoming Champion.",
      key: "Gift:Received after becoming Champion.",
      label: "Gift",
      note: "Received after becoming Champion.",
      saidByPlaces: false,
    });
  });

  it("keeps no note for a way with its general description alone", () => {
    expect(getWay(found({ name: "Gift", slug: "gift" }, null))).toEqual({
      detail: "How this way works.",
      key: "Gift:How this way works.",
      label: "Gift",
      note: null,
      saidByPlaces: false,
    });
  });

  it("says the places cover a way met in the wild or in dens", () => {
    for (const method of [
      { name: "Native Encounter", slug: "native_encounter" },
      { name: "Raid or Special Encounter", slug: "raid_or_special" },
    ]) {
      expect(getWay(found(method, null))?.saidByPlaces).toBe(true);
    }
  });

  it("lets the region a Pokémon roams say its level and what sets it free", () => {
    const [row] = getPokemonDetailWhereToFindRows({
      availability: [
        found(
          { name: "Roaming Encounter", slug: "roaming_encounter" },
          "Roams after the Burned Tower.",
        ),
      ],
      encounters: [
        met(
          1,
          place(1040, "Johto"),
          way(36, "roaming", "Roaming"),
          113,
          [40, 40],
          { condition: "Once you wake it in the Burned Tower" },
        ),
      ],
      versionGroup: scope,
    });

    expect(row?.places).toMatchObject([
      {
        key: "place-1040",
        label: "Johto",
        ways: [
          {
            label: "Roaming, Lv 40 (once you wake it in the Burned Tower)",
            slug: "roaming",
          },
        ],
      },
    ]);
    expect(row?.ways).toEqual([
      {
        detail: null,
        key: "Roaming Encounter:",
        label: "Roaming Encounter",
        note: null,
        saidByPlaces: true,
      },
    ]);
  });

  it("keeps the note of a Pokémon that roams and is only caught where it settles", () => {
    const note = "Roams Kalos, then settles at Sea Spirit's Den.";
    const [row] = getPokemonDetailWhereToFindRows({
      availability: [
        found({ name: "Roaming Encounter", slug: "roaming_encounter" }, note),
      ],
      encounters: [
        met(
          1,
          place(700, "Sea Spirit's Den"),
          way(29, "special", "Special encounter"),
          90,
          [70, 70],
        ),
      ],
      versionGroup: scope,
    });

    expect(row?.places).toHaveLength(1);
    expect(row?.ways).toEqual([
      {
        detail: note,
        key: `Roaming Encounter:${note}`,
        label: "Roaming Encounter",
        note,
        saidByPlaces: false,
      },
    ]);
  });
});

describe("getPokemonDetailSharedWhereToFindRows", () => {
  const row = (
    label: string,
    options: Partial<PokemonDetailWhereToFindRow> = {},
  ): PokemonDetailWhereToFindRow => ({
    cover: {
      coverImageUrl: null,
      gameName: `Pokémon ${label}`,
      gameSlug: label.toLowerCase(),
    },
    href: `/games/${label.toLowerCase()}`,
    key: `game-${label}`,
    label,
    map: null,
    missingLabel: "Not in this version",
    places: [],
    ways: [],
    ...options,
  });
  const wild = {
    detail: null,
    key: "Wild:",
    note: null,
    label: "Wild",
    saidByPlaces: true,
  };
  const route1 = {
    finds: [
      {
        facts: ["Lv 2–5"],
        key: "tall-grass:all",
        name: "Tall grass",
        order: 1,
        slug: "tall-grass",
      },
    ],
    key: "place-1",
    label: "Route 1",
    slug: "galar-route-1",
    ways: [{ label: "Tall grass, Lv 2–5", slug: "tall-grass" }],
  };
  const names = (rows: PokemonDetailWhereToFindRow[]) =>
    getPokemonDetailSharedWhereToFindRows(rows).map((shared) =>
      shared.names.map((name) => name.label),
    );

  it("names the two versions on one row when they read the same", () => {
    const rows = getPokemonDetailSharedWhereToFindRows([
      row("Sword", { places: [route1], ways: [wild] }),
      row("Shield", { places: [route1], ways: [wild] }),
    ]);

    expect(rows).toHaveLength(1);
    expect(rows[0]?.names.map((name) => name.label)).toEqual([
      "Sword",
      "Shield",
    ]);
    /* Each game keeps its own box and its own page. */
    expect(rows[0]?.names.map((name) => name.href)).toEqual([
      "/games/sword",
      "/games/shield",
    ]);
    expect(rows[0]?.names.map((name) => name.cover?.gameSlug)).toEqual([
      "sword",
      "shield",
    ]);
    expect(rows[0]?.places).toEqual([route1]);
    expect(rows[0]?.key).toBe("game-Sword");
  });

  it("joins two versions that both lack it", () => {
    expect(names([row("Sword"), row("Shield")])).toEqual([["Sword", "Shield"]]);
  });

  it("keeps a version exclusive's two rows apart", () => {
    expect(
      names([row("Sword", { places: [route1], ways: [wild] }), row("Shield")]),
    ).toEqual([["Sword"], ["Shield"]]);
  });

  it("keeps versions apart when a place, its levels or a way differs", () => {
    const sword = row("Sword", { places: [route1], ways: [wild] });

    expect(
      names([
        sword,
        row("Shield", {
          places: [
            {
              ...route1,
              ways: [{ label: "Tall grass, Lv 3–6", slug: "tall-grass" }],
            },
          ],
          ways: [wild],
        }),
      ]),
    ).toHaveLength(2);
    expect(
      names([
        sword,
        row("Shield", {
          places: [route1, { ...route1, key: "place-2", label: "Route 2" }],
          ways: [wild],
        }),
      ]),
    ).toHaveLength(2);
    expect(
      names([
        sword,
        row("Shield", {
          places: [route1],
          ways: [
            {
              detail: null,
              key: "Gift:",
              label: "Gift",
              note: null,
              saidByPlaces: false,
            },
          ],
        }),
      ]),
    ).toHaveLength(2);
  });

  it("gives an expansion its own row, even when it reads as a game does", () => {
    const expansion = (label: string) =>
      row(label, { cover: null, href: null, places: [route1], ways: [wild] });

    expect(
      names([
        row("Sword", { places: [route1], ways: [wild] }),
        row("Shield", { places: [route1], ways: [wild] }),
        expansion("The Isle of Armor"),
        expansion("The Crown Tundra"),
      ]),
    ).toEqual([
      ["Sword", "Shield"],
      ["The Isle of Armor"],
      ["The Crown Tundra"],
    ]);
  });

  it("says a closed row's answer for the game the entry is read in", () => {
    const summary = (rows: PokemonDetailWhereToFindRow[]) =>
      getPokemonDetailWhereToFindSummary(
        getPokemonDetailSharedWhereToFindRows(rows),
      );
    const route2 = { ...route1, key: "place-2", label: "Route 2" };
    const gift = {
      detail: null,
      key: "Gift:",
      label: "Gift",
      note: null,
      saidByPlaces: false,
    };

    /* Several places, counted once across the games and their expansions. */
    expect(
      summary([
        row("Sword", { places: [route1, route2], ways: [wild] }),
        row("Shield", { places: [route1, route2], ways: [wild] }),
        row("The Isle of Armor", {
          cover: null,
          href: null,
          places: [route1],
          ways: [wild],
        }),
      ]),
    ).toEqual(["Sword and Shield", "2 places"]);
    /* One place is named. */
    expect(summary([row("Sword", { places: [route1], ways: [wild] })])).toEqual(
      ["Sword", "Route 1"],
    );
    /* No place recorded: the ways. */
    expect(summary([row("Brilliant Diamond", { ways: [gift] })])).toEqual([
      "Brilliant Diamond",
      "Gift",
    ]);
    /* Not there at all. */
    expect(summary([row("Sword"), row("Shield")])).toEqual([
      "Sword and Shield",
      "Not in this version",
    ]);
    expect(summary([])).toBeNull();
    /* A version exclusive names the game that has it, not the first one. */
    expect(
      summary([
        row("Sword"),
        row("Shield", { places: [route1, route2], ways: [wild] }),
      ]),
    ).toEqual(["Shield", "2 places"]);
    /* Only in an expansion: the expansion, not the base games. */
    expect(
      summary([
        row("Sword", { missingLabel: "Not in the base game" }),
        row("Shield", { missingLabel: "Not in the base game" }),
        row("The Crown Tundra", {
          cover: null,
          href: null,
          places: [route1],
          ways: [wild],
        }),
      ]),
    ).toEqual(["The Crown Tundra", "Route 1"]);
  });

  it("joins three versions that read the same, and leaves the rows it was given alone", () => {
    const rows = [row("Red"), row("Blue"), row("Yellow")];

    expect(names(rows)).toEqual([["Red", "Blue", "Yellow"]]);
    expect(rows).toHaveLength(3);
    expect(rows[0]?.label).toBe("Red");
  });
});
