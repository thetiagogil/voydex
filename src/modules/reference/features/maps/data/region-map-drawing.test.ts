import { describe, expect, it } from "vitest";

import type { RegionMap } from "../types";
import { hoennMap } from "./hoenn-map";
import { kantoGen1Map } from "./kanto-gen-1-map";
import { kantoLetsGoMap } from "./kanto-map";
import {
  getCoastPath,
  getDrawnMapPlace,
  getDrawnMapSlugs,
  getJoinedPoint,
  getMapAreaIndex,
  getMapGroundReach,
  getMapPlaceAnchor,
  getMapReadingWidth,
  getMapRoads,
  getMapSheet,
  getMapTownBlock,
  getRoadDots,
  getRoadPath,
  getUnjoinedPoint,
  joinMapDrawings,
  mapRoadTurns,
  mapRoadWidth,
  mapSheet,
  toSheet,
  toSheetShare,
} from "./region-map-drawing";
import { regionMaps } from "./region-maps";

/* A map ten squares wide and ten tall, so a square is a tenth of the sheet. */
const map = (places: RegionMap["places"]): RegionMap => ({
  frame: [0, 0, 10, 10],
  hills: [],
  land: [],
  name: "Test",
  places,
  slug: "test",
  trees: [],
  versionGroupSlugs: [],
  waves: [],
});

describe("two drawings side by side", () => {
  const left = map({
    gym: { inside: "town", kind: "inside" },
    town: { at: [1, 1], kind: "town", name: "Town" },
  });
  /* Twice as many squares each way, so it is drawn at half the size. */
  const right: RegionMap = {
    ...map({
      harbour: { at: [10, 10], kind: "town", name: "Harbour" },
      pier: {
        kind: "route",
        name: "Pier",
        roads: [
          [
            [0, 10],
            [10, 10],
          ],
        ],
      },
    }),
    frame: [0, 0, 20, 20],
    name: "Next",
  };
  const joined = joinMapDrawings(left, right);

  it("gives each its own sheet, the second after the first", () => {
    expect(joined.areas).toEqual(["Test", "Next"]);
    expect(getMapSheet(joined)).toEqual({
      height: mapSheet.height,
      width: mapSheet.width * 2,
    });
    expect(getMapSheet(left)).toEqual(mapSheet);
    expect(toSheet(joined, [1, 1])).toEqual(toSheet(left, [1, 1]));
  });

  it("draws the second as big as it is drawn alone", () => {
    const [x, y] = toSheet(right, [10, 10]);
    const harbour = joined.places.harbour;

    expect(harbour.kind === "town" && toSheet(joined, harbour.at)).toEqual([
      mapSheet.width + x,
      y,
    ]);
  });

  it("moves the second's roads with its places, and keeps the first's", () => {
    expect(joined.places.town).toBe(left.places.town);
    expect(joined.places.gym).toBe(left.places.gym);
    expect(joined.places.pier).toMatchObject({
      roads: [
        [
          [10, 5],
          [15, 5],
        ],
      ],
    });
  });

  it("turns a square of the second into the joined squares, and back", () => {
    expect(getJoinedPoint(left, right, [10, 10])).toEqual([15, 5]);
    expect(getUnjoinedPoint(left, right, [15, 5])).toEqual([10, 10]);
  });

  it("says which region a square is in", () => {
    expect(getMapAreaIndex(joined, [1, 1])).toBe(0);
    expect(getMapAreaIndex(joined, [15, 5])).toBe(1);
    expect(getMapAreaIndex(left, [9, 9])).toBe(0);
  });

  it("reads each region as wide as a map of one", () => {
    expect(getMapReadingWidth(joined)).toBe(getMapReadingWidth(left) * 2);
  });

  it("finds a place of either region, and one inside at its holder", () => {
    expect(getDrawnMapPlace(joined, "harbour")?.slug).toBe("harbour");
    expect(getDrawnMapPlace(joined, "gym")?.slug).toBe("town");
    expect(getDrawnMapPlace(joined, "nowhere")).toBeNull();
  });
});

describe("getMapReadingWidth", () => {
  it("draws a map 640px wide at least, and wider for more squares across", () => {
    expect(getMapReadingWidth(kantoLetsGoMap)).toBe(640);
    expect(getMapReadingWidth(hoennMap)).toBe(788);
  });

  /* Its towns are blocks, so the roads between them need wider squares to be tapped. */
  it("keeps a charted map's squares wider", () => {
    expect(getMapReadingWidth(kantoGen1Map)).toBe(774);
  });
});

describe("getCoastPath", () => {
  const coast = [
    [1, 1],
    [9, 1],
    [9, 9],
    [1, 9],
  ] as const;

  it("draws a coast as one smooth curve", () => {
    const path = getCoastPath(map({}), [...coast]);

    expect(path).toContain("C");
    expect(path).not.toContain("L");
  });

  it("draws a charted map's coast straight from corner to corner, each a little round", () => {
    const path = getCoastPath({ ...map({}), look: "charted" }, [...coast]);

    expect(path).not.toContain("C");
    expect(path.match(/L/g)).toHaveLength(3);
    expect(path.match(/Q/g)).toHaveLength(4);
    expect(path.endsWith("Z")).toBe(true);
  });
});

describe("toSheet", () => {
  it("puts a map square on the sheet by the map's frame", () => {
    expect(toSheet(map({}), [5, 2.5])).toEqual([
      mapSheet.width / 2,
      mapSheet.height / 4,
    ]);
  });

  it("gives the same point as a share of the sheet", () => {
    expect(toSheetShare(map({}), [5, 2.5])).toEqual({
      left: "50%",
      top: "25%",
    });
  });
});

describe("getRoadPath", () => {
  it("draws a straight road from end to end", () => {
    expect(
      getRoadPath([
        [0, 0],
        [100, 0],
      ]),
    ).toBe("M0 0L100 0");
  });

  it("turns a corner round, not sharp", () => {
    expect(
      getRoadPath([
        [0, 0],
        [100, 0],
        [100, 100],
      ]),
    ).toBe("M0 0L82 0Q100 0 100 18L100 100");
  });

  it("turns a charted map's corner sharp", () => {
    expect(
      getRoadPath(
        [
          [0, 0],
          [100, 0],
          [100, 100],
        ],
        {},
        mapRoadTurns.charted,
      ),
    ).toBe("M0 0L100 0L100 100");
  });

  it("draws a sharp road straight from point to point", () => {
    expect(
      getRoadPath(
        [
          [0, 0],
          [100, 0],
        ],
        {},
        mapRoadTurns.charted,
      ),
    ).toBe("M0 0L100 0");
  });

  it("puts a dot on a dotted road's corner, and even steps on both sides of it", () => {
    expect(
      getRoadDots([
        [{ at: [0, 0] }, { at: [0, 30] }],
        [{ at: [0, 30] }, { at: [22, 30] }],
      ]),
    ).toBe("M0 0h0.1M0 10h0.1M0 20h0.1M0 30h0.1M11 30h0.1M22 30h0.1");
  });

  it("gives a stretch shorter than a step a dot on each end", () => {
    expect(getRoadDots([[{ at: [0, 0] }, { at: [4, 0] }]])).toBe(
      "M0 0h0.1M4 0h0.1",
    );
  });

  it("keeps a mark clear of dots, the gap to its edge the same as between two dots", () => {
    /* A block that covers 9.75 of the road: the first dot's rim is 5.5 from its edge, as two dots' rims are. */
    expect(getRoadDots([[{ at: [0, 0], cover: 9.75 }, { at: [40, 0] }]])).toBe(
      "M18 0h0.1M29 0h0.1M40 0h0.1",
    );
  });

  it("draws no dot between two marks too near for one", () => {
    expect(
      getRoadDots([
        [
          { at: [0, 0], cover: 8 },
          { at: [20, 0], cover: 8 },
        ],
      ]),
    ).toBe("");
  });

  it("stops halfway round a bend it shares with the next road", () => {
    const path = getRoadPath(
      [
        [0, 0],
        [100, 0],
      ],
      { end: [100, 100] },
    );

    /* It ends short of the corner and has begun to turn: never past the bend. */
    expect(path).toBe("M0 0L82 0Q91 0 95.5 4.5");
  });

  it("starts halfway round a bend it shares with the road before", () => {
    expect(
      getRoadPath(
        [
          [100, 0],
          [100, 100],
        ],
        { start: [0, 0] },
      ),
    ).toBe("M95.5 4.5Q100 9 100 18L100 100");
  });
});

describe("getMapRoads", () => {
  it("shares a bend between the two roads that meet at it", () => {
    const roads = getMapRoads(
      map({
        "route-a": {
          kind: "route",
          name: "Road",
          roads: [
            [
              [1, 1],
              [5, 1],
            ],
          ],
        },
        "route-b": {
          kind: "route",
          name: "Road",
          roads: [
            [
              [5, 1],
              [5, 5],
            ],
          ],
        },
      }),
    );
    const [a, b] = roads.map((road) => road.path);

    /* Each stops on the same point, halfway round the turn. */
    expect(a.split(" ").slice(-2).join(" ")).toBe(b.slice(1, b.indexOf("Q")));
    expect(a).toContain("Q");
  });

  it("ends a road square on a town that stands at the bend", () => {
    const [a] = getMapRoads(
      map({
        "route-a": {
          kind: "route",
          name: "Road",
          roads: [
            [
              [1, 1],
              [5, 1],
            ],
          ],
        },
        "route-b": {
          kind: "route",
          name: "Road",
          roads: [
            [
              [5, 1],
              [5, 5],
            ],
          ],
        },
        town: { at: [5, 1], kind: "town", name: "Place" },
      }),
    );

    expect(a.path).not.toContain("Q");
  });

  it("carries straight on where two roads meet in a line", () => {
    const [a] = getMapRoads(
      map({
        "route-a": {
          kind: "route",
          name: "Road",
          roads: [
            [
              [1, 1],
              [5, 1],
            ],
          ],
        },
        "route-b": {
          kind: "route",
          name: "Road",
          roads: [
            [
              [5, 1],
              [9, 1],
            ],
          ],
        },
      }),
    );

    expect(a.path).not.toContain("Q");
  });

  it("marks a tunnel's road and names each road by its place", () => {
    expect(
      getMapRoads(
        map({
          tunnel: {
            kind: "tunnel",
            name: "Tunnel",
            roads: [
              [
                [1, 1],
                [1, 5],
              ],
            ],
          },
        }),
      ).map(({ slug, tunnel }) => ({ slug, tunnel })),
    ).toEqual([{ slug: "tunnel", tunnel: true }]);
  });

  it("places each dot of a charted map's dotted roads, and a corner's dot in the road whose ground it is", () => {
    const places: RegionMap["places"] = {
      down: {
        corners: [[1, 5]],
        dots: true,
        kind: "route",
        name: "Route 1",
        roads: [
          [
            [1, 1],
            [1, 5],
          ],
        ],
      },
      land: {
        kind: "route",
        name: "Route 3",
        roads: [
          [
            [1, 1],
            [5, 1],
          ],
        ],
      },
      west: {
        dots: true,
        kind: "route",
        name: "Route 2",
        roads: [
          [
            [1, 5],
            [5, 5],
          ],
        ],
      },
    };
    const charted = { ...map(places), look: "charted" as const };
    const dotsOf = (slug: string) =>
      getMapRoads(charted).find((road) => road.slug === slug)?.dotsPath;
    const corner = `M${toSheet(charted, [1, 5]).join(" ")}h0.1`;

    expect(dotsOf("down")?.endsWith(corner)).toBe(true);
    expect(dotsOf("west")).not.toContain(corner);
    expect(dotsOf("land")).toBeNull();
    expect(getMapRoads(map(places)).map((road) => road.dotsPath)).toEqual([
      null,
      null,
      null,
    ]);
  });

  it("draws a tunnel, a way over the water and a cave's own way in as dots", () => {
    const roads = [
      [
        [1, 1],
        [1, 5],
      ],
    ] as [number, number][][];

    expect(
      getMapRoads(
        map({
          cave: { at: [1, 5], dots: true, kind: "spot", name: "Cave", roads },
          land: { kind: "route", name: "Route 1", roads },
          sea: { dots: true, kind: "route", name: "Route 2", roads },
          tunnel: { kind: "tunnel", name: "Tunnel", roads },
        }),
      ).map(({ dots, slug }) => [slug, dots]),
    ).toEqual([
      ["cave", true],
      ["land", false],
      ["sea", true],
      ["tunnel", true],
    ]);
  });

  /* Route 22 was blue past the corner Route 23 leaves it at. */
  describe("a road that ends on the side of another", () => {
    const places: RegionMap["places"] = {
      main: {
        kind: "route",
        name: "Route 1",
        roads: [
          [
            [1, 5],
            [9, 5],
          ],
        ],
      },
      side: {
        kind: "route",
        name: "Route 2",
        roads: [
          [
            [5, 1],
            [5, 5],
          ],
        ],
      },
    };
    const sidePath = (drawing: RegionMap) =>
      getMapRoads(drawing).find((road) => road.slug === "side")?.path;
    const [x, y] = toSheet(map({}), [5, 5]);

    it("stops at that road's edge on a charted map", () => {
      expect(sidePath({ ...map(places), look: "charted" })).toMatch(
        new RegExp(`L${x} ${Math.round((y - mapRoadWidth / 2) * 10) / 10}$`),
      );
    });

    it("runs to its middle on any other map", () => {
      expect(sidePath(map(places))).toMatch(new RegExp(`L${x} ${y}$`));
    });

    it("runs to its end where a place stands on it", () => {
      expect(
        sidePath({
          ...map({
            ...places,
            cave: { at: [5, 5], kind: "spot", name: "Cave" },
          }),
          look: "charted",
        }),
      ).toMatch(new RegExp(`L${x} ${y}$`));
    });
  });

  /* The far end of Route 25 looked cut where it reached nothing. */
  describe("a road with an end that reaches nothing", () => {
    const places: RegionMap["places"] = {
      town: { at: [1, 5], kind: "town", name: "Town" },
      /* Its own point has no mark until something happens on it. */
      open: {
        at: [9, 5],
        kind: "route",
        name: "Route 1",
        roads: [
          [
            [1, 5],
            [9, 5],
          ],
        ],
      },
      side: {
        kind: "route",
        name: "Route 2",
        roads: [
          [
            [5, 1],
            [5, 5],
          ],
        ],
      },
    };
    const openEnds = (drawing: RegionMap, slug: string) =>
      getMapRoads(drawing).find((road) => road.slug === slug)?.openEnds;

    it("names that end on a charted map, and not the end at a town", () => {
      expect(openEnds({ ...map(places), look: "charted" }, "open")).toEqual([
        toSheet(map({}), [9, 5]),
      ]);
    });

    it("names no end that lies on another road", () => {
      expect(openEnds({ ...map(places), look: "charted" }, "side")).toEqual([
        toSheet(map({}), [5, 1]),
      ]);
    });

    it("names none on any other map, where every road ends round", () => {
      expect(openEnds(map(places), "open")).toEqual([]);
    });
  });
});

describe("getMapPlaceAnchor", () => {
  it("stands on a place's dot", () => {
    expect(
      getMapPlaceAnchor({ at: [2, 3], kind: "town", name: "Place" }),
    ).toEqual({
      along: "dot",
      at: [2, 3],
    });
  });

  it("stands at the middle of a road's longest straight stretch", () => {
    expect(
      getMapPlaceAnchor({
        kind: "route",
        name: "Road",
        roads: [
          [
            [1, 1],
            [2, 1],
            [2, 7],
          ],
        ],
      }),
    ).toEqual({ along: "down", at: [2, 4] });
  });
});

describe("getDrawnMapPlace", () => {
  const places = map({
    gym: { inside: "town", kind: "inside" },
    town: { at: [5, 5], kind: "town", name: "Place" },
  });

  it("finds a place inside another at the one that holds it", () => {
    expect(getDrawnMapPlace(places, "gym")?.slug).toBe("town");
  });

  it("finds a drawn place at itself, and nothing for one off the map", () => {
    expect(getDrawnMapPlace(places, "town")?.slug).toBe("town");
    expect(getDrawnMapPlace(places, "elsewhere")).toBeNull();
  });
});

/* Each Underground Path was entered from one of its two routes only. */
describe("getDrawnMapSlugs", () => {
  const places = map({
    east: { at: [8, 5], kind: "spot", name: "East" },
    gym: { inside: "west", kind: "inside" },
    path: { alsoInside: "east", inside: "west", kind: "inside" },
    west: { at: [2, 5], kind: "town", name: "West" },
  });

  it("finds a place with two ways in at both, the first it is drawn as", () => {
    expect(getDrawnMapSlugs(places, "path")).toEqual(["west", "east"]);
  });

  it("finds any other place at the one it is drawn as", () => {
    expect(getDrawnMapSlugs(places, "gym")).toEqual(["west"]);
    expect(getDrawnMapSlugs(places, "west")).toEqual(["west"]);
    expect(getDrawnMapSlugs(places, "elsewhere")).toEqual([]);
  });
});

describe("getMapTownBlock", () => {
  it("gives a city the big block, and a town the small one", () => {
    expect(getMapTownBlock({ name: "Far City" })).toEqual([1.36, 1.06]);
    expect(getMapTownBlock({ name: "First Town" })).toEqual([0.82, 0.68]);
    expect(getMapTownBlock({ name: "High Plateau" })).toEqual([0.82, 0.68]);
  });
});

describe("getMapGroundReach", () => {
  const wood = {
    at: [3, 5],
    ground: { at: [2.5, 5], size: [1, 2], trees: [] },
    kind: "spot",
    name: "Wood",
  } as const;

  it("says how far a place's ground runs past its dot on each side", () => {
    expect(getMapGroundReach(wood, "left")).toBe(1);
    expect(getMapGroundReach(wood, "above")).toBe(1);
    expect(getMapGroundReach(wood, "below-right")).toBe(1);
  });

  it("is nothing on a side the ground stops short of, or with no ground", () => {
    expect(getMapGroundReach(wood, "right")).toBe(0);
    expect(
      getMapGroundReach({ at: [3, 5], kind: "spot", name: "Cave" }, "left"),
    ).toBe(0);
  });
});

describe("a corner two roads share on a charted map", () => {
  const across: RegionMap["places"][string] = {
    corners: [[5, 5]],
    kind: "route",
    name: "Route 1",
    roads: [
      [
        [1, 5],
        [5, 5],
      ],
    ],
  };
  const down: RegionMap["places"][string] = {
    kind: "route",
    name: "Route 2",
    roads: [
      [
        [5, 5],
        [5, 9],
      ],
    ],
  };
  const drawing: RegionMap = { ...map({ across, down }), look: "charted" };
  const [x, y] = toSheet(drawing, [5, 5]);
  const half = mapRoadWidth / 2;
  const fixed = (value: number) => Math.round(value * 10) / 10;

  it("is whole in one road, and the other stops straight at its edge", () => {
    const [one, two] = getMapRoads(drawing);

    expect(one.path).toMatch(new RegExp(`L${fixed(x + half)} ${fixed(y)}$`));
    expect(two.path).toMatch(new RegExp(`^M${fixed(x)} ${fixed(y + half)}L`));
  });

  it("belongs to exactly one road, wherever two charted roads share one", () => {
    const wrong = regionMaps
      .filter((each) => each.look === "charted")
      .flatMap((each) => {
        const stands = new Set<string>();
        const roads = new Map<string, { flat: boolean; own: boolean }[]>();

        for (const place of Object.values(each.places)) {
          if (place.kind === "inside") continue;
          if (place.kind !== "route" && place.at) stands.add(place.at.join());

          const own = new Set(place.corners?.map((corner) => corner.join()));

          for (const road of place.roads ?? []) {
            for (const [end, next] of [
              [road[0], road[1]],
              [road[road.length - 1], road[road.length - 2]],
            ]) {
              const key = end.join();

              roads.set(key, [
                ...(roads.get(key) ?? []),
                { flat: end[1] === next[1], own: own.has(key) },
              ]);
            }
          }
        }

        return [...roads].flatMap(([key, at]) =>
          !stands.has(key) &&
          at.length === 2 &&
          at[0].flat !== at[1].flat &&
          at.filter((end) => end.own).length !== 1
            ? [key]
            : [],
        );
      });

    expect(wrong).toEqual([]);
  });
});
