import { describe, expect, it } from "vitest";

import {
  getMetStageIds,
  toMetPlaceOptions,
  toMetPlaces,
  type MetEncounterRow,
  type MetPlaceRow,
} from "./met-place";

const place = (
  locationId: number,
  name: string,
  sortOrder: number,
  versionGroupId = 1,
): MetPlaceRow => ({ locationId, name, sortOrder, versionGroupId });

const encounter = (
  locationId: number,
  wayName: string,
  levels: [number, number] | null,
  rest: Partial<MetEncounterRow> = {},
): MetEncounterRow => ({
  gameId: null,
  levelMax: levels?.[1] ?? null,
  levelMin: levels?.[0] ?? null,
  locationId,
  stageName: null,
  wayName,
  waySortOrder: 1,
  ...rest,
});

describe("getMetStageIds", () => {
  const line = [
    { fromSpeciesId: 172, toSpeciesId: 25 },
    { fromSpeciesId: 25, toSpeciesId: 26 },
  ];

  it("keeps the Pokémon and every stage before it, never a later one", () => {
    expect(getMetStageIds(26, line)).toEqual([26, 25, 172]);
    expect(getMetStageIds(25, line)).toEqual([25, 172]);
    expect(getMetStageIds(172, line)).toEqual([172]);
  });
});

describe("toMetPlaces", () => {
  it("lists the game's places in story order, its add-ons after it, each once", () => {
    expect(
      toMetPlaces({
        encounters: [],
        gameId: 1,
        places: [
          place(3, "Crown Tundra", 1, 9),
          place(2, "Route 2", 2),
          place(1, "Route 1", 1),
          place(1, "Route 1", 5, 9),
        ],
        versionGroupIds: [1, 9],
      }).map(({ name }) => name),
    ).toEqual(["Route 1", "Route 2", "Crown Tundra"]);
  });

  it("says how it is met at a place, with the levels across its ways", () => {
    const places = toMetPlaces({
      encounters: [
        encounter(1, "Surfing", [20, 30], { waySortOrder: 3 }),
        encounter(1, "Tall grass", [3, 5]),
        encounter(2, "Gift", null),
        encounter(3, "Tall grass", [4, 4]),
        encounter(4, "Fishing", [10, 10], { waySortOrder: 4 }),
        encounter(4, "Surfing", [20, 25], { waySortOrder: 3 }),
        encounter(4, "Tall grass", [2, 3]),
      ],
      gameId: 1,
      places: [
        place(1, "Route 1", 1),
        place(2, "Pallet Town", 2),
        place(3, "Route 2", 3),
        place(4, "Route 3", 4),
        place(5, "Route 4", 5),
      ],
      versionGroupIds: [1],
    });

    expect(places.map(({ found }) => found)).toEqual([
      "Tall grass and Surfing, Lv. 3–30",
      "Gift",
      "Tall grass, Lv. 4",
      "Tall grass, Surfing and more, Lv. 2–25",
      null,
    ]);
  });

  it("leaves out what only the other game of the pair has", () => {
    expect(
      toMetPlaces({
        encounters: [encounter(1, "Tall grass", [3, 5], { gameId: 2 })],
        gameId: 1,
        places: [place(1, "Route 1", 1)],
        versionGroupIds: [1],
      })[0]?.found,
    ).toBeNull();
  });

  it("names an earlier stage where only that one is found there", () => {
    const places = toMetPlaces({
      encounters: [
        encounter(1, "Tall grass", [3, 5], { stageName: "Pichu" }),
        encounter(2, "Tall grass", [3, 5], { stageName: "Pichu" }),
        encounter(2, "Tall grass", [8, 10]),
      ],
      gameId: 1,
      places: [place(1, "Route 1", 1), place(2, "Route 2", 2)],
      versionGroupIds: [1],
    });

    expect(places.map(({ found }) => found)).toEqual([
      "As Pichu: Tall grass, Lv. 3–5",
      "Tall grass, Lv. 8–10",
    ]);
  });
});

describe("toMetPlaceOptions", () => {
  const places = [
    { found: null, id: 1, name: "Pallet Town" },
    { found: "Tall grass, Lv. 3–5", id: 2, name: "Viridian Forest" },
  ];

  it("puts where it is found first, then every other place", () => {
    expect(toMetPlaceOptions(places)).toEqual([
      {
        description: "Tall grass, Lv. 3–5",
        group: "Found here in this game",
        label: "Viridian Forest",
        value: "2",
      },
      { group: "Every other place", label: "Pallet Town", value: "1" },
    ]);
  });

  it("names one group when it is found nowhere", () => {
    expect(toMetPlaceOptions([places[0]])).toEqual([
      { group: "Places", label: "Pallet Town", value: "1" },
    ]);
  });

  it("keeps a place recorded before that the list lacks", () => {
    expect(
      toMetPlaceOptions(places, { id: 9, name: "Crown Tundra" }).at(-1),
    ).toEqual({ group: "Recorded before", label: "Crown Tundra", value: "9" });
    expect(
      toMetPlaceOptions(places, { id: 2, name: "Viridian Forest" }),
    ).toHaveLength(2);
    expect(toMetPlaceOptions(places, { id: null, name: null })).toHaveLength(2);
  });
});
