import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import type { MapPoint } from "../types";
import { johtoCrystalMap, johtoHgssMap, johtoMap } from "./johto-map";
import {
  getDrawnMapPlace,
  getDrawnMapSlugs,
  getMapAreaIndex,
  getMapPlaceAnchor,
  getMapSheet,
  getMapTownBlock,
} from "./region-map-drawing";
import { hoennEmeraldMap, hoennMap } from "./hoenn-map";
import { kantoGen1Map } from "./kanto-gen-1-map";
import { kantoLetsGoMap } from "./kanto-map";
import {
  findRegionMap,
  findVersionGroupRegionMap,
  getRegionMapPlaceNames,
  regionMaps,
} from "./region-maps";

const seedsDir = path.join(
  process.cwd(),
  "database/seeds/02_reference/14_locations",
);

const readSeed = (file: string) =>
  readFileSync(path.join(seedsDir, file), "utf8");

/* Every location's name by its slug, as the seeds have them. */
const seededNames = new Map(
  [
    ...readSeed("002_locations.sql").matchAll(
      /\((\d+), \d+, '([^']+)', '((?:[^']|'')+)'\)/g,
    ),
  ].map((row) => [
    row[2]!,
    { id: row[1]!, name: row[3]!.replaceAll("''", "'") },
  ]),
);
const seededSlugs = new Map(
  [...seededNames].map(([slug, location]) => [location.id, slug]),
);

/*
 * The slugs of every place a game has, wild ones too, as the seeds list
 * them under the game's own comment ("-- rb"). A whole region ("Johto"),
 * where a roaming Pokémon is met, is the map itself and is left out.
 */
const getSeededPlaces = (versionGroupSlug: string) => {
  const [, rows = ""] =
    readSeed("003_location_version_groups.sql").match(
      new RegExp(
        `\\n  -- ${versionGroupSlug}\\n([\\s\\S]*?)(?:\\n  -- [a-z]|$)`,
      ),
    ) ?? [];

  return [...rows.matchAll(/\((\d+), \d+, \d+\)/g)]
    .map((row) => seededSlugs.get(row[1]!) ?? row[1]!)
    .filter((slug) => !slug.endsWith("-region"));
};

/*
 * Every place a game's Story names (its roadmap's places, then its
 * milestones' own), read from the Story seeds by their file's name
 * ("005_rs").
 */
const getSeededStoryPlaces = (file: string) => {
  const trackingDir = path.join(process.cwd(), "database/seeds/03_tracking");
  const steps = readFileSync(
    path.join(trackingDir, "13_mainline_roadmap_steps", `${file}.sql`),
    "utf8",
  );
  const milestones = readFileSync(
    path.join(trackingDir, "04_mainline_milestones", `${file}.sql`),
    "utf8",
  );
  const ids = [
    ...[...steps.matchAll(/^\s*\(\d+, \d+, \d+, (\d+), NULL,/gm)].map(
      (row) => row[1]!,
    ),
    ...[...milestones.matchAll(/,\s*(\d+)\s*\)\s*[,;]\s*$/gm)].map(
      (row) => row[1]!,
    ),
  ];

  return [...new Set(ids.map((id) => seededSlugs.get(id) ?? id))];
};

/*
 * Every place each Kanto game's Story names (its roadmap's places and its
 * milestones' own), as the game data has them. A place added there with no
 * spot on the map would take the Map view away, so it fails here first.
 */
const redBlue = [
  "kanto-celadon-city",
  "kanto-celadon-condominiums",
  "kanto-celadon-gym",
  "kanto-cerulean-cave",
  "kanto-cerulean-city",
  "kanto-cerulean-gym",
  "kanto-cinnabar-gym",
  "kanto-cinnabar-island",
  "kanto-cinnabar-lab",
  "kanto-digletts-cave",
  "kanto-fighting-dojo",
  "kanto-fuchsia-city",
  "kanto-fuchsia-gym",
  "kanto-indigo-plateau",
  "kanto-lavender-town",
  "kanto-mt-moon",
  "kanto-pallet-town",
  "kanto-pewter-city",
  "kanto-pewter-gym",
  "kanto-pewter-museum-of-science",
  "kanto-pokemon-mansion",
  "kanto-pokemon-tower",
  "kanto-power-plant",
  "kanto-professor-oaks-laboratory",
  "kanto-rock-tunnel",
  "kanto-rocket-hideout",
  "kanto-route-1",
  "kanto-route-10",
  "kanto-route-11",
  "kanto-route-12",
  "kanto-route-13",
  "kanto-route-14",
  "kanto-route-15",
  "kanto-route-16",
  "kanto-route-17",
  "kanto-route-18",
  "kanto-route-19",
  "kanto-route-2",
  "kanto-route-20",
  "kanto-route-21",
  "kanto-route-22",
  "kanto-route-23",
  "kanto-route-24",
  "kanto-route-25",
  "kanto-route-3",
  "kanto-route-4",
  "kanto-route-5",
  "kanto-route-6",
  "kanto-route-7",
  "kanto-route-8",
  "kanto-route-9",
  "kanto-safari-zone",
  "kanto-saffron-city",
  "kanto-saffron-gym",
  "kanto-seafoam-islands",
  "kanto-silph-co",
  "kanto-ss-anne",
  "kanto-underground-path-kanto-routes-5-6",
  "kanto-underground-path-kanto-routes-7-8",
  "kanto-vermilion-city",
  "kanto-vermilion-gym",
  "kanto-victory-road",
  "kanto-viridian-city",
  "kanto-viridian-forest",
  "kanto-viridian-gym",
];

const yellow = [
  "kanto-celadon-city",
  "kanto-celadon-condominiums",
  "kanto-celadon-gym",
  "kanto-cerulean-cave",
  "kanto-cerulean-city",
  "kanto-cerulean-gym",
  "kanto-cinnabar-gym",
  "kanto-cinnabar-island",
  "kanto-cinnabar-lab",
  "kanto-digletts-cave",
  "kanto-fighting-dojo",
  "kanto-fuchsia-city",
  "kanto-fuchsia-gym",
  "kanto-indigo-plateau",
  "kanto-lavender-town",
  "kanto-mt-moon",
  "kanto-pallet-town",
  "kanto-pewter-city",
  "kanto-pewter-gym",
  "kanto-pewter-museum-of-science",
  "kanto-pokemon-mansion",
  "kanto-pokemon-tower",
  "kanto-power-plant",
  "kanto-professor-oaks-laboratory",
  "kanto-rock-tunnel",
  "kanto-rocket-hideout",
  "kanto-route-1",
  "kanto-route-10",
  "kanto-route-11",
  "kanto-route-12",
  "kanto-route-13",
  "kanto-route-14",
  "kanto-route-15",
  "kanto-route-16",
  "kanto-route-17",
  "kanto-route-18",
  "kanto-route-19",
  "kanto-route-2",
  "kanto-route-20",
  "kanto-route-21",
  "kanto-route-22",
  "kanto-route-23",
  "kanto-route-24",
  "kanto-route-25",
  "kanto-route-3",
  "kanto-route-4",
  "kanto-route-5",
  "kanto-route-6",
  "kanto-route-7",
  "kanto-route-8",
  "kanto-route-9",
  "kanto-safari-zone",
  "kanto-saffron-city",
  "kanto-saffron-gym",
  "kanto-seafoam-islands",
  "kanto-silph-co",
  "kanto-ss-anne",
  "kanto-underground-path-kanto-routes-5-6",
  "kanto-underground-path-kanto-routes-7-8",
  "kanto-vermilion-city",
  "kanto-vermilion-gym",
  "kanto-victory-road",
  "kanto-viridian-city",
  "kanto-viridian-forest",
  "kanto-viridian-gym",
];

const letsGo = [
  "kanto-celadon-city",
  "kanto-celadon-gym",
  "kanto-cerulean-cave",
  "kanto-cerulean-city",
  "kanto-cerulean-gym",
  "kanto-cinnabar-gym",
  "kanto-cinnabar-island",
  "kanto-cinnabar-lab",
  "kanto-digletts-cave",
  "kanto-fighting-dojo",
  "kanto-fuchsia-city",
  "kanto-fuchsia-gym",
  "kanto-indigo-plateau",
  "kanto-lavender-town",
  "kanto-mt-moon",
  "kanto-pallet-town",
  "kanto-pewter-city",
  "kanto-pewter-gym",
  "kanto-pokemon-mansion",
  "kanto-pokemon-tower",
  "kanto-power-plant",
  "kanto-professor-oaks-laboratory",
  "kanto-rock-tunnel",
  "kanto-rocket-hideout",
  "kanto-route-1",
  "kanto-route-10",
  "kanto-route-11",
  "kanto-route-12",
  "kanto-route-13",
  "kanto-route-14",
  "kanto-route-15",
  "kanto-route-16",
  "kanto-route-17",
  "kanto-route-18",
  "kanto-route-19",
  "kanto-route-2",
  "kanto-route-20",
  "kanto-route-21",
  "kanto-route-22",
  "kanto-route-23",
  "kanto-route-24",
  "kanto-route-25",
  "kanto-route-3",
  "kanto-route-4",
  "kanto-route-5",
  "kanto-route-6",
  "kanto-route-7",
  "kanto-route-8",
  "kanto-route-9",
  "kanto-saffron-city",
  "kanto-saffron-gym",
  "kanto-seafoam-islands",
  "kanto-silph-co",
  "kanto-ss-anne",
  "kanto-vermilion-city",
  "kanto-vermilion-gym",
  "kanto-victory-road",
  "kanto-viridian-city",
  "kanto-viridian-forest",
  "kanto-viridian-gym",
];

describe("findRegionMap", () => {
  it.each([
    ["Red and Blue", redBlue, kantoGen1Map],
    ["Yellow", yellow, kantoGen1Map],
    /* Let's Go is another generation's Kanto, with no Safari Zone. */
    ["Let's Go", letsGo, kantoLetsGoMap],
  ])("draws %s on its own generation's Kanto", (_game, slugs, map) => {
    expect(findRegionMap(slugs)).toBe(map);
  });

  it("draws Diglett's Cave with both its mouths in Generation I", () => {
    const cave = kantoGen1Map.places["kanto-digletts-cave"];

    expect(cave?.kind === "spot" && cave.doors?.length).toBe(1);
  });

  it("gives no map to a story with a place off it, such as the Sevii Islands", () => {
    expect(findRegionMap([...redBlue, "kanto-one-island-town"])).toBeNull();
  });

  it("gives no map to a story with no places", () => {
    expect(findRegionMap([])).toBeNull();
  });

  it("reads a story's places from the seeds as the lists above have them", () => {
    expect(getSeededStoryPlaces("001_rb").toSorted()).toEqual(redBlue);
  });

  it.each([
    ["Ruby and Sapphire", "005_rs", hoennMap],
    ["Emerald", "007_emerald", hoennEmeraldMap],
  ])("draws %s on its own Hoenn map", (_game, file, map) => {
    const places = getSeededStoryPlaces(file);

    expect(places.length).toBeGreaterThan(50);
    expect(findRegionMap(places)).toBe(map);
  });
});

describe("findVersionGroupRegionMap", () => {
  it.each([
    ["rb", kantoGen1Map],
    ["yellow", kantoGen1Map],
    ["lgpe", kantoLetsGoMap],
  ])("walks %s on its own generation's Kanto", (slug, map) => {
    expect(findVersionGroupRegionMap(slug)).toBe(map);
  });

  it.each(regionMaps.flatMap((map) => map.versionGroupSlugs))(
    "has every place of %s, wild ones too",
    (slug) => {
      const places = getSeededPlaces(slug);
      const map = findVersionGroupRegionMap(slug);

      expect(places.length).toBeGreaterThan(0);
      expect(places.filter((place) => !map || !(place in map.places))).toEqual(
        [],
      );
    },
  );

  it.each(regionMaps.map((map) => [map.slug, map] as const))(
    "has on the %s map only places its games have",
    (_slug, map) => {
      const seeded = new Set(map.versionGroupSlugs.flatMap(getSeededPlaces));

      expect(
        Object.keys(map.places).filter((slug) => !seeded.has(slug)),
      ).toEqual([]);
    },
  );

  it("walks the Johto games on Johto's map, each with its own places, and Kanto beside it", () => {
    expect(findVersionGroupRegionMap("gs")).toBe(johtoMap);
    expect(findVersionGroupRegionMap("crystal")).toBe(johtoCrystalMap);
    expect(findVersionGroupRegionMap("hgss")).toBe(johtoHgssMap);

    const getArea = (map: typeof johtoMap, slug: string) => {
      const drawn = getDrawnMapPlace(map, slug);

      return drawn
        ? map.areas?.[getMapAreaIndex(map, getMapPlaceAnchor(drawn.place).at)]
        : null;
    };

    for (const map of [johtoMap, johtoCrystalMap, johtoHgssMap]) {
      expect(map.areas).toEqual(["Johto", "Kanto"]);
      expect(getArea(map, "kanto-pallet-town")).toBe("Kanto");
      expect(getArea(map, "johto-new-bark-town")).toBe("Johto");
    }

    /* Red waits on Mt. Silver at the end of Kanto's Route 28. */
    expect(getDrawnMapPlace(johtoMap, "johto-mt-silver-cave")?.slug).toBe(
      "johto-mt-silver",
    );
    expect(getArea(johtoMap, "johto-mt-silver-cave")).toBe("Kanto");
    expect(getArea(johtoMap, "johto-safari-zone")).toBeNull();
    expect(getArea(johtoHgssMap, "johto-safari-zone")).toBe("Johto");
  });

  it("runs Route 27 from New Bark Town into Kanto, as one road", () => {
    const newBark = johtoMap.places["johto-new-bark-town"];
    const route27 = johtoMap.places["kanto-route-27"];

    expect(
      newBark.kind === "town" &&
        route27.kind === "route" &&
        route27.roads[0][0],
    ).toEqual(newBark.kind === "town" && newBark.at);
  });

  /* Each stopped at a gate short of the city, and read as two routes. */
  it.each([
    ["kanto-route-5", "kanto-cerulean-city"],
    ["kanto-route-6", "kanto-vermilion-city"],
    ["kanto-route-7", "kanto-celadon-city"],
    ["kanto-route-8", "kanto-lavender-town"],
  ])("runs %s whole, from Saffron City to %s", (route, town) => {
    const dot = (slug: string) => {
      const town = kantoGen1Map.places[slug];

      return town?.kind === "town" ? town.at : undefined;
    };
    const place = kantoGen1Map.places[route];
    const road = place?.kind === "route" ? place.roads[0] : undefined;

    expect([road?.[0], road?.at(-1)]).toEqual(
      expect.arrayContaining([dot("kanto-saffron-city"), dot(town)]),
    );
  });

  /* Route 24 stood east of the city's middle, out of line with the roads below it. */
  it("runs Routes 24, 5 and 6 down one column, as the in-game map has them", () => {
    const columns = [
      "kanto-route-24",
      "kanto-route-5",
      "kanto-route-6",
    ].flatMap((slug) => {
      const place = kantoGen1Map.places[slug];

      return place?.kind === "route" ? place.roads.flat().map(([x]) => x) : [];
    });

    expect(columns).toHaveLength(6);
    expect(new Set(columns).size).toBe(1);
  });

  it("gives no map to a game Kanto's map lacks places of", () => {
    expect(findVersionGroupRegionMap("frlg")).toBeNull();
  });

  it("walks Ruby and Sapphire, and Emerald, each on its own Hoenn map", () => {
    expect(findVersionGroupRegionMap("rs")).toBe(hoennMap);
    expect(findVersionGroupRegionMap("emerald")).toBe(hoennEmeraldMap);
  });

  it("keeps a game's own places off the other game's map", () => {
    const emeraldOnly = getSeededPlaces("emerald").filter(
      (slug) => !getSeededPlaces("rs").includes(slug),
    );
    const rubyOnly = getSeededPlaces("rs").filter(
      (slug) => !getSeededPlaces("emerald").includes(slug),
    );

    expect(emeraldOnly).toContain("hoenn-battle-frontier-generation-iii");
    expect(emeraldOnly.filter((slug) => slug in hoennMap.places)).toEqual([]);
    expect(rubyOnly).toEqual(["hoenn-team-magma-hideout"]);
    expect(rubyOnly.filter((slug) => slug in hoennEmeraldMap.places)).toEqual(
      [],
    );
  });

  it("gives no map yet to Omega Ruby and Alpha Sapphire, whose mirage spots Hoenn's lacks", () => {
    expect(findVersionGroupRegionMap("oras")).toBeNull();
  });
});

describe("regionMaps", () => {
  it.each(regionMaps.map((map) => [map.slug, map] as const))(
    "%s names every drawn place as its location is named",
    (_name, map) => {
      const names = getRegionMapPlaceNames(map);

      expect(names.length).toBeGreaterThan(0);

      for (const { name, slug } of names) {
        expect(name, slug).toBe(seededNames.get(slug)?.name);
      }
    },
  );

  const pages = regionMaps.map((map) => [map.slug, map] as const);

  it.each(pages)(
    "%s puts every place inside another in a drawn one",
    (_name, map) => {
      for (const [slug, place] of Object.entries(map.places)) {
        if (place.kind === "inside") {
          expect(getDrawnMapPlace(map, slug)?.slug, slug).toBe(place.inside);

          if (place.alsoInside) {
            expect(getDrawnMapPlace(map, place.alsoInside)?.slug, slug).toBe(
              place.alsoInside,
            );
          }
        }
      }
    },
  );

  it("enters each Underground Path of Red, Blue and Yellow from both its routes", () => {
    const kanto = findVersionGroupRegionMap("rb")!;

    expect(
      getDrawnMapSlugs(kanto, "kanto-underground-path-kanto-routes-5-6"),
    ).toEqual(["kanto-route-5", "kanto-route-6"]);
    expect(
      getDrawnMapSlugs(kanto, "kanto-underground-path-kanto-routes-7-8"),
    ).toEqual(["kanto-route-8", "kanto-route-7"]);
  });

  /* A frame of another shape would stretch the land (Kanto was 19% too tall). */
  it.each(pages)(
    "%s is drawn at its real proportions, its squares square",
    (_name, map) => {
      const [left, top, right, bottom] = map.frame;
      const sheet = getMapSheet(map);

      expect((right - left) / (bottom - top)).toBeCloseTo(
        sheet.width / sheet.height,
        2,
      );
    },
  );

  /* A route in pieces reads as two routes (Route 8 stopped short of Saffron City). */
  it.each(pages)(
    "%s draws each route as one road, in pieces only where a tunnel joins them",
    (_name, map) => {
      const places = Object.entries(map.places);
      const tunnelPoints = new Set(
        places.flatMap(([, place]) =>
          /* A cave you walk through joins them too, as Rock Tunnel does Route 10. */
          place.kind === "tunnel" || (place.kind === "spot" && place.doors)
            ? (place.roads ?? []).flat().map(String)
            : [],
        ),
      );

      for (const [slug, place] of places) {
        if (place.kind !== "route" || place.roads.length < 2) {
          continue;
        }

        for (const road of place.roads) {
          const others = new Set(
            place.roads
              .filter((other) => other !== road)
              .flat()
              .map(String),
          );

          expect(
            road.some(
              (point) =>
                others.has(String(point)) || tunnelPoints.has(String(point)),
            ),
            slug,
          ).toBe(true);
        }
      }
    },
  );

  /*
   * A charted map's town is a block as big as its squares, so two places
   * too near would lie on each other. A dot is taken as half a square.
   */
  it.each(pages.filter(([, map]) => map.look === "charted"))(
    "%s keeps every town's block, dot and ground clear of the others",
    (_name, map) => {
      const marks = Object.entries(map.places).flatMap(([slug, place]) => {
        if (place.kind !== "town" && place.kind !== "spot") {
          return [];
        }

        const [across, down] =
          place.kind === "town" ? getMapTownBlock(place) : [0.5, 0.5];

        return [place.at, ...(place.doors ?? [])].map((at, index) => ({
          across: index ? 0.5 : across,
          at,
          down: index ? 0.5 : down,
          slug,
        }));
      });

      for (const [index, a] of marks.entries()) {
        for (const b of marks.slice(index + 1)) {
          expect(
            Math.abs(a.at[0] - b.at[0]) >= (a.across + b.across) / 2 ||
              Math.abs(a.at[1] - b.at[1]) >= (a.down + b.down) / 2,
            `${a.slug} and ${b.slug}`,
          ).toBe(true);
        }
      }

      /* A place's ground lies under its own dot. */
      for (const [slug, place] of Object.entries(map.places)) {
        if (place.kind === "spot" && place.ground) {
          const { at, size } = place.ground;

          expect(
            Math.abs(place.at[0] - at[0]) <= size[0] / 2 + 0.3 &&
              Math.abs(place.at[1] - at[1]) <= size[1] / 2,
            slug,
          ).toBe(true);
        }
      }
    },
  );

  it.each(pages)(
    "%s keeps every place and road inside its frame",
    (_name, map) => {
      const [left, top, right, bottom] = map.frame;

      for (const [slug, place] of Object.entries(map.places)) {
        if (place.kind === "inside") {
          continue;
        }

        const points = [
          ...(place.at ? [place.at] : []),
          ...(place.roads ?? []).flat(),
        ];

        expect(points.length, slug).toBeGreaterThan(0);

        for (const [x, y] of points) {
          expect(x > left && x < right && y > top && y < bottom, slug).toBe(
            true,
          );
        }
      }
    },
  );
});

/*
 * Where each road of Kanto starts and ends in Red, Blue and Yellow, as the
 * games join their maps: the place or road at each end, and for a square two
 * roads turn on, whose ground it is.
 */
describe("the roads of Generation I's Kanto", () => {
  const ends: Record<string, readonly [string, string]> = {
    "1": ["pallet-town", "viridian-city"],
    "2": ["viridian-city", "pewter-city"],
    "3": ["pewter-city", "route-4"],
    "4": ["route-3", "cerulean-city"],
    "5": ["cerulean-city", "saffron-city"],
    "6": ["saffron-city", "vermilion-city"],
    "7": ["celadon-city", "saffron-city"],
    "8": ["saffron-city", "lavender-town"],
    "9": ["cerulean-city", "route-10"],
    "10": ["route-9", "lavender-town"],
    "11": ["vermilion-city", "route-12"],
    "12": ["lavender-town", "route-13"],
    "13": ["route-12", "route-14"],
    "14": ["route-13", "route-15"],
    "15": ["route-14", "fuchsia-city"],
    "16": ["celadon-city", "route-17"],
    "17": ["route-16", "route-18"],
    "18": ["route-17", "fuchsia-city"],
    "19": ["fuchsia-city", "route-20"],
    "20": ["route-19", "cinnabar-island"],
    "21": ["cinnabar-island", "pallet-town"],
    "22": ["viridian-city", "route-23"],
    "23": ["route-22", "indigo-plateau"],
  };
  const corners = [
    ["4", "3"],
    ["13", "12"],
    ["14", "13"],
    ["14", "15"],
    ["16", "17"],
    ["18", "17"],
    ["19", "20"],
    ["22", "23"],
    ["24", "25"],
  ] as const;
  const { places } = kantoGen1Map;
  const getRoute = (number: string) => {
    const place = places[`kanto-route-${number}`];

    if (place?.kind !== "route") throw new Error(`Route ${number}`);

    return place;
  };
  const isOn = ([x, y]: MapPoint, road: readonly MapPoint[]) =>
    road.slice(1).some(([bx, by], index) => {
      const [ax, ay] = road[index];

      return (
        (x === ax && x === bx && (y - ay) * (y - by) <= 0) ||
        (y === ay && y === by && (x - ax) * (x - bx) <= 0)
      );
    });

  it.each(Object.entries(ends))("Route %s", (number, [from, to]) => {
    const { roads } = getRoute(number);
    const [first, last] = [roads[0][0], roads.at(-1)!.at(-1)!];

    for (const [end, slug] of [
      [first, from],
      [last, to],
    ] as const) {
      const place = places[`kanto-${slug}`];

      if (place?.kind === "route") {
        expect(place.roads.some((road) => isOn(end, road))).toBe(true);
      } else {
        expect(place?.kind === "town" && place.at).toEqual(end);
      }
    }
  });

  it.each(corners)(
    "gives Route %s its corner with Route %s",
    (owner, other) => {
      const shared = getRoute(owner).corners?.filter((corner) =>
        getRoute(other).roads.some((road) => isOn(corner, road)),
      );

      expect(shared).toHaveLength(1);
    },
  );

  it("opens Mt. Moon on Route 4 and Rock Tunnel twice on Route 10", () => {
    const moon = places["kanto-mt-moon"];
    const tunnel = places["kanto-rock-tunnel"];

    if (moon?.kind !== "spot" || tunnel?.kind !== "spot") {
      throw new Error("Both are spots");
    }

    expect(getRoute("4").roads.some((road) => isOn(moon.at, road))).toBe(true);

    for (const mouth of [tunnel.at, ...(tunnel.doors ?? [])]) {
      expect(getRoute("10").roads.some((road) => isOn(mouth, road))).toBe(true);
    }
  });
});
