import { describe, expect, it } from "vitest";

import type { RegionMap } from "../types";
import { getMapReadingWidth, getMapSheet, toSheet } from "./region-map-drawing";
import { getRoadTapRoom, mapTapSize } from "./region-map-taps";
import { kantoGen1Map } from "./kanto-gen-1-map";
import { regionMaps } from "./region-maps";

/* A map ten squares wide and ten tall: a square is 64 pixels at its narrowest. */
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

const town = (x: number, y: number): RegionMap["places"][string] => ({
  at: [x, y],
  kind: "town",
  name: "Town",
});

const road = (...corners: [number, number][]): RegionMap["places"][string] => ({
  kind: "route",
  name: "Road",
  roads: [corners],
});

describe("a road's room for a tap", () => {
  it("leaves a long road as it is", () => {
    const room = getRoadTapRoom(
      map({ a: town(1, 5), b: town(5, 5), road: road([1, 5], [5, 5]) }),
    ).get("road");

    /* 256 pixels long, less the 27 each town takes from its middle. */
    expect(room?.spot).toBeNull();
    expect(room?.size).toBeCloseTo(202);
  });

  it("gives a short road between two towns a spot between their dots", () => {
    const drawing = map({
      a: town(1, 5),
      b: town(1.9, 5),
      road: road([1, 5], [1.9, 5]),
    });
    const room = getRoadTapRoom(drawing).get("road");
    const pixel = getMapSheet(drawing).width / getMapReadingWidth(drawing);
    const [left, line] = toSheet(drawing, [1, 5]);
    const [right] = toSheet(drawing, [1.9, 5]);

    /* 57.6 pixels long: the towns' reach leaves 3.6, their dots leave 27.6. */
    expect(room?.size).toBeCloseTo(27.6);
    expect(room?.spot?.left).toBeCloseTo(left + 15 * pixel);
    expect(room?.spot?.right).toBeCloseTo(right - 15 * pixel);
    /* 26 pixels across the road: a tap's 24 and one to spare on each side. */
    expect(room?.spot?.top).toBeCloseTo(line - 13 * pixel);
    expect(room?.spot?.bottom).toBeCloseTo(line + 13 * pixel);
  });

  it("counts a cave's reach beside a road, not only on its line", () => {
    const room = getRoadTapRoom(
      map({
        a: town(1, 5),
        b: town(3, 5),
        cave: { at: [2, 5.6], kind: "spot", name: "Cave" },
        road: road([1, 5], [3, 5]),
      }),
    ).get("road");

    /*
     * The cave stands 31 pixels off the line and its reach stops 5 short of
     * it, so no whole square is free beside it. Its dot lets a spot pass.
     */
    expect(room?.spot).not.toBeNull();
    expect(room?.size).toBeCloseTo(98);
  });

  it("gives a road under a longer one's reach a spot along itself", () => {
    const room = getRoadTapRoom(
      map({
        a: town(5, 1),
        b: town(5, 9),
        long: road([5, 1], [5, 9]),
        short: road([5, 5], [5.5, 5]),
      }),
    );

    /* 32 pixels long, 20 of them under the long road's reach. */
    expect(room.get("short")?.size).toBeCloseTo(32);
    expect(room.get("short")?.spot).not.toBeNull();
    expect(room.get("long")?.spot).toBeNull();
  });

  it("keeps a road's spot clear of a cave that stands beside it", () => {
    const drawing = map({
      a: town(1, 5),
      b: town(1.9, 5),
      cave: { at: [1.45, 5.3], kind: "spot", name: "Cave" },
      road: road([1, 5], [1.9, 5]),
    });

    /* The cave's dot is 19 pixels off the line, so the spot can't pass it. */
    expect(getRoadTapRoom(drawing).get("road")?.size).toBeLessThan(mapTapSize);
  });

  it("says when a road is too short for any spot", () => {
    const room = getRoadTapRoom(
      map({ a: town(1, 5), b: town(1.6, 5), road: road([1, 5], [1.6, 5]) }),
    ).get("road");

    expect(room?.size).toBeCloseTo(8.4);
  });

  it("leaves a cave's own road out: it is no button", () => {
    const room = getRoadTapRoom(
      map({
        cave: {
          at: [5, 5],
          kind: "spot",
          name: "Cave",
          roads: [
            [
              [5, 5],
              [5, 8],
            ],
          ],
        },
      }),
    );

    expect(room.size).toBe(0);
  });
});

/*
 * Roads with less room than a tap takes, even with a spot of their own: the
 * places at their ends stand too close. Each waits for its map to be drawn
 * again (#690). A road that gets its room leaves this list, and no new one
 * joins it.
 */
const tooShort = new Set([
  "hoenn-fiery-path",
  "hoenn-route-103",
  "hoenn-route-108",
  "hoenn-route-112",
  "hoenn-route-118",
  "hoenn-route-125",
  "johto-route-47",
  "johto-route-48",
  "kanto-rock-tunnel",
  "kanto-route-10",
]);

describe("every map", () => {
  it.each(regionMaps.map((drawing) => [drawing.slug, drawing] as const))(
    "%s gives every road room for a tap",
    (_slug, drawing) => {
      const short = [...getRoadTapRoom(drawing)]
        .filter(([slug, room]) => room.size < mapTapSize && !tooShort.has(slug))
        .map(([slug, room]) => `${slug}: ${Math.round(room.size)}px`);

      expect(short).toEqual([]);
    },
  );

  it("lists as too short only roads that still are", () => {
    const short = new Set(
      regionMaps.flatMap((drawing) =>
        [...getRoadTapRoom(drawing)]
          .filter(([, room]) => room.size < mapTapSize)
          .map(([slug]) => slug),
      ),
    );

    expect([...tooShort].filter((slug) => !short.has(slug))).toEqual([]);
  });
});

describe("a road with a tap square of its own", () => {
  it("has it clear of its neighbour's dot, as Route 10 of Rock Tunnel's", () => {
    const room = getRoadTapRoom(kantoGen1Map).get("kanto-route-10");
    const tunnel = kantoGen1Map.places["kanto-rock-tunnel"];

    if (tunnel?.kind !== "spot") throw new Error("Rock Tunnel is a spot");

    const pixel =
      getMapSheet(kantoGen1Map).width / getMapReadingWidth(kantoGen1Map);
    const dotTop = toSheet(kantoGen1Map, tunnel.at)[1] - 12 * pixel;

    expect(room?.size).toBeGreaterThanOrEqual(mapTapSize);
    expect(room?.spot?.bottom).toBeLessThanOrEqual(dotTop);
  });
});
