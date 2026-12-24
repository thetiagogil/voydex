import { describe, expect, it } from "vitest";

import type { RegionMap } from "../types";
import { hoennMap } from "./hoenn-map";
import { kantoMap } from "./kanto-map";
import {
  getDrawnMapPlace,
  getDrawnPagePlace,
  getMapPages,
  getMapPlace,
  getMapPlaceAnchor,
  getMapReadingWidth,
  getMapRoads,
  getRoadPath,
  mapSheet,
  toSheet,
  toSheetShare,
} from "./region-map-drawing";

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

describe("a map of two pages", () => {
  const next = map({ harbour: { at: [3, 3], kind: "town", name: "Harbour" } });
  const first = {
    ...map({
      gym: { inside: "town", kind: "inside" },
      town: { at: [1, 1], kind: "town", name: "Town" },
    }),
    more: [next],
  };

  it("lists its own drawing first, then the ones after it", () => {
    expect(getMapPages(first)).toEqual([first, next]);
    expect(getMapPages(next)).toEqual([next]);
  });

  it("finds a place on whichever page has it", () => {
    expect(getMapPlace(first, "harbour")?.page).toBe(next);
    expect(getMapPlace(first, "gym")?.page).toBe(first);
    expect(getMapPlace(first, "nowhere")).toBeNull();
    expect(getDrawnMapPlace(first, "harbour")).toMatchObject({
      page: next,
      slug: "harbour",
    });
    expect(getDrawnMapPlace(first, "gym")).toMatchObject({
      page: first,
      slug: "town",
    });
  });

  it("draws on a page only what that page has", () => {
    expect(getDrawnPagePlace(first, "gym")?.slug).toBe("town");
    expect(getDrawnPagePlace(first, "harbour")).toBeNull();
    expect(getDrawnPagePlace(next, "town")).toBeNull();
  });
});

describe("getMapReadingWidth", () => {
  it("draws a map 640px wide at least, and wider for more squares across", () => {
    expect(getMapReadingWidth(kantoMap)).toBe(640);
    expect(getMapReadingWidth(hoennMap)).toBe(766);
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
