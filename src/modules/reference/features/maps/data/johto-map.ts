import type {
  MapPoint,
  MapRoad,
  RegionMap,
  RegionMapDrawing,
  RegionMapPlace,
} from "../types";
import { kantoMap } from "./kanto-map";
import { getUnjoinedPoint, joinMapDrawings } from "./region-map-drawing";

/* A small round island round a point. */
const isle = (x: number, y: number, a: number, b: number): MapRoad => [
  [x - a, y],
  [x - a * 0.6, y - b],
  [x + a * 0.5, y - b * 1.1],
  [x + a, y],
  [x + a * 0.6, y + b],
  [x - a * 0.5, y + b * 0.9],
];

/*
 * Towns and roads stand on the squares of the games' own map of Johto
 * (HeartGold and SoulSilver's, which has Gold's places where Gold has them).
 * One row holds Ecruteak City, Mahogany Town and Blackthorn City, and one
 * holds Olivine City, the National Park and Violet City, as the game draws
 * them a square apart at most.
 */
const northRow = 7.5;
const midRow = 10.8;
const southRow = 16.1;
const coastRow = 18.5;

const newBark: MapPoint = [24.4, southRow];
const cherrygrove: MapPoint = [19.6, southRow];
const violet: MapPoint = [16.4, midRow];
const azalea: MapPoint = [14.4, coastRow];
const goldenrod: MapPoint = [12.5, 14.4];
const ecruteak: MapPoint = [13.7, northRow];
const olivine: MapPoint = [9.6, midRow];
const cianwood: MapPoint = [5.5, 14.6];
const mahogany: MapPoint = [18.5, northRow];
const blackthorn: MapPoint = [23.2, northRow];

const unionCave: MapPoint = [16.4, 15.3];
const ilexForest: MapPoint = [12.5, 17.4];
const nationalPark: MapPoint = [12.5, midRow];
const lakeOfRage: MapPoint = [18.5, 3.7];
const whirlIslands: MapPoint = [7.6, 14.6];
const safariZone: MapPoint = [2.8, 11.9];

/*
 * Johto's land: mountains across the north and the east, the bay of
 * Olivine City with the Whirl Islands, Cianwood City's land beyond it, the
 * point that holds Azalea Town, and the bay of Cherrygrove City. East of
 * New Bark Town it runs on into Kanto.
 */
const mainland: MapRoad = [
  [-3, -3],
  [28.2, -3],
  [28.2, 16.9],
  [26.6, 17.2],
  [25.4, 17.3],
  [24.3, 17.8],
  [23.4, 18.6],
  [22.5, 18.7],
  [21.6, 17.9],
  [20.8, 17.2],
  [19.8, 17.0],
  [18.6, 17.1],
  [17.8, 17.5],
  [17.6, 18.4],
  [17.3, 19.3],
  [16.5, 20.1],
  [15.2, 20.5],
  [13.6, 20.3],
  [12.2, 19.8],
  [11.2, 18.6],
  [10.6, 17.0],
  [10.2, 15.6],
  [10.0, 14.0],
  [9.4, 12.9],
  [8.8, 12.1],
  [8.6, 11.0],
  [8.3, 10.0],
  [7.2, 9.3],
  [5.2, 9.1],
  [2.6, 9.4],
  [0.6, 9.9],
  [-3, 10.2],
];

/* Cianwood City's land, west of the bay. */
const westLand: MapRoad = [
  [-3, 11.0],
  [1.4, 10.8],
  [3.6, 10.7],
  [4.9, 11.6],
  [6.0, 12.6],
  [6.5, 13.9],
  [6.5, 15.3],
  [5.9, 16.4],
  [4.6, 17.0],
  [2.4, 17.2],
  [0.2, 17.0],
  [-3, 16.8],
];

const johto = {
  frame: [0.4, 1.4, 27.4, 21.2],
  hills: [
    [15.6, 5.0, 1],
    [17.0, 4.2, 0.8],
    [21.0, 5.2, 1],
    [22.2, 4.3, 0.8],
    [25.4, 5.6, 0.9],
    [25.2, 10.6, 1],
    [21.0, 12.6, 0.8],
    [10.6, 5.2, 0.9],
    [7.0, 6.0, 0.8],
    [3.6, 6.6, 0.9],
    [2.0, 14.6, 0.7],
  ],
  land: [
    mainland,
    westLand,
    isle(7.9, 13.9, 0.45, 0.32),
    isle(8.3, 15.1, 0.4, 0.3),
    isle(7.0, 15.5, 0.4, 0.3),
  ],
  name: "Johto",
  trees: [
    [11.4, 17.4],
    [11.9, 16.9],
    [13.4, 17.2],
    [14.6, 13.4],
    [15.0, 14.0],
    [18.0, 13.4],
    [20.8, 14.6],
    [11.0, 9.0],
    [15.2, 9.2],
    [20.2, 9.4],
    [3.6, 12.9],
  ],
  waves: [
    [3.0, 10.0],
    [7.4, 11.9],
    [8.4, 17.4],
    [5.6, 19.0],
    [19.0, 19.6],
    [22.6, 20.4],
    [10.4, 20.4],
    [1.6, 19.4],
    [25.8, 19.2],
  ],
} satisfies Omit<RegionMapDrawing, "places">;

type Places = Record<string, RegionMapPlace>;

const inside = (holder: string): RegionMapPlace => ({
  inside: holder,
  kind: "inside",
});

/* Where Route 46 leaves Route 29, and where Route 45 comes down to it. */
const route46: MapPoint = [22.0, southRow];
const route45: MapPoint = [22.0, 13.4];

/* Johto's places, as Gold, Silver and Crystal walk them. */
const johtoPlaces: Places = {
  "johto-new-bark-town": {
    at: newBark,
    kind: "town",
    name: "New Bark Town",
  },
  "johto-professor-elms-laboratory": inside("johto-new-bark-town"),
  "johto-route-29": {
    kind: "route",
    name: "Route 29",
    roads: [[newBark, cherrygrove]],
  },
  "johto-cherrygrove-city": {
    at: cherrygrove,
    kind: "town",
    name: "Cherrygrove City",
  },
  "johto-route-30": {
    kind: "route",
    name: "Route 30",
    roads: [[cherrygrove, [19.6, midRow]]],
  },
  "johto-mr-pokemons-house": {
    at: [19.6, 13.4],
    kind: "spot",
    label: "right",
    name: "Mr. Pokémon's House",
  },
  "johto-route-31": {
    kind: "route",
    name: "Route 31",
    roads: [[[19.6, midRow], violet]],
  },
  "johto-dark-cave": {
    at: [21.0, midRow],
    kind: "spot",
    label: "above",
    name: "Dark Cave",
    roads: [
      [
        [19.6, midRow],
        [21.0, midRow],
      ],
    ],
  },
  "johto-violet-city": {
    at: violet,
    kind: "town",
    label: "above",
    name: "Violet City",
  },
  "johto-sprout-tower": inside("johto-violet-city"),
  "johto-violet-gym": inside("johto-violet-city"),
  "johto-route-32": {
    kind: "route",
    name: "Route 32",
    roads: [[violet, unionCave]],
  },
  "johto-ruins-of-alph": {
    at: [14.7, 12.4],
    kind: "spot",
    name: "Ruins of Alph",
    roads: [
      [
        [16.4, 12.4],
        [14.7, 12.4],
      ],
    ],
  },
  "johto-union-cave": {
    at: unionCave,
    kind: "spot",
    label: "right",
    name: "Union Cave",
  },
  "johto-route-33": {
    kind: "route",
    name: "Route 33",
    roads: [[unionCave, [16.4, coastRow], azalea]],
  },
  "johto-azalea-town": { at: azalea, kind: "town", name: "Azalea Town" },
  "johto-slowpoke-well": inside("johto-azalea-town"),
  "johto-azalea-gym": inside("johto-azalea-town"),
  "johto-ilex-forest": {
    at: ilexForest,
    kind: "spot",
    label: "right",
    name: "Ilex Forest",
    roads: [[azalea, [12.5, coastRow], ilexForest]],
  },
  "johto-route-34": {
    kind: "route",
    name: "Route 34",
    roads: [[ilexForest, goldenrod]],
  },
  "johto-goldenrod-city": {
    at: goldenrod,
    kind: "town",
    label: "right",
    name: "Goldenrod City",
  },
  "johto-goldenrod-gym": inside("johto-goldenrod-city"),
  "johto-goldenrod-department-store": inside("johto-goldenrod-city"),
  "johto-goldenrod-radio-tower": inside("johto-goldenrod-city"),
  "johto-goldenrod-underground": inside("johto-goldenrod-city"),
  "johto-route-35": {
    kind: "route",
    name: "Route 35",
    roads: [[goldenrod, nationalPark]],
  },
  "johto-national-park": {
    at: nationalPark,
    kind: "spot",
    label: "above",
    name: "National Park",
  },
  "johto-route-36": {
    kind: "route",
    name: "Route 36",
    roads: [[nationalPark, violet]],
  },
  "johto-route-37": {
    kind: "route",
    name: "Route 37",
    roads: [[[13.7, midRow], ecruteak]],
  },
  "johto-ecruteak-city": {
    at: ecruteak,
    kind: "town",
    label: "above",
    name: "Ecruteak City",
  },
  "johto-ecruteak-gym": inside("johto-ecruteak-city"),
  "johto-burned-tower": inside("johto-ecruteak-city"),
  "johto-bell-tower": inside("johto-ecruteak-city"),
  "johto-route-38": {
    kind: "route",
    name: "Route 38",
    roads: [[ecruteak, [9.6, northRow]]],
  },
  "johto-route-39": {
    kind: "route",
    name: "Route 39",
    roads: [[[9.6, northRow], olivine]],
  },
  "johto-olivine-city": {
    at: olivine,
    kind: "town",
    name: "Olivine City",
  },
  "johto-olivine-gym": inside("johto-olivine-city"),
  "johto-olivine-lighthouse": inside("johto-olivine-city"),
  "johto-ss-aqua": inside("johto-olivine-city"),
  "johto-route-40": {
    kind: "route",
    name: "Route 40",
    roads: [[olivine, [7.6, midRow], [7.6, 12.8]]],
  },
  "johto-route-41": {
    kind: "route",
    name: "Route 41",
    roads: [[[7.6, 12.8], whirlIslands, cianwood]],
  },
  "johto-whirl-islands": {
    at: whirlIslands,
    kind: "spot",
    label: "right",
    name: "Whirl Islands",
  },
  "johto-cianwood-city": {
    at: cianwood,
    kind: "town",
    name: "Cianwood City",
  },
  "johto-cianwood-gym": inside("johto-cianwood-city"),
  "johto-route-42": {
    kind: "route",
    name: "Route 42",
    roads: [[ecruteak, mahogany]],
  },
  "johto-mt-mortar": {
    at: [16.1, northRow],
    kind: "spot",
    label: "above",
    name: "Mt. Mortar",
  },
  "johto-mahogany-town": {
    at: mahogany,
    kind: "town",
    name: "Mahogany Town",
  },
  "johto-mahogany-gym": inside("johto-mahogany-town"),
  "johto-team-rocket-hq": inside("johto-mahogany-town"),
  "johto-route-43": {
    kind: "route",
    name: "Route 43",
    roads: [[mahogany, lakeOfRage]],
  },
  "johto-lake-of-rage": {
    at: lakeOfRage,
    kind: "spot",
    label: "above",
    name: "Lake of Rage",
  },
  "johto-route-44": {
    kind: "route",
    name: "Route 44",
    roads: [[mahogany, [20.6, northRow]]],
  },
  "johto-ice-path": {
    kind: "tunnel",
    name: "Ice Path",
    roads: [[[20.6, northRow], blackthorn]],
  },
  "johto-blackthorn-city": {
    at: blackthorn,
    kind: "town",
    label: "right",
    name: "Blackthorn City",
  },
  "johto-blackthorn-gym": inside("johto-blackthorn-city"),
  "johto-dragons-den": {
    at: [23.2, 5.2],
    kind: "spot",
    label: "above",
    name: "Dragon's Den",
    roads: [[blackthorn, [23.2, 5.2]]],
  },
  "johto-route-45": {
    kind: "route",
    name: "Route 45",
    roads: [[blackthorn, [23.2, 13.4], route45]],
  },
  "johto-route-46": {
    kind: "route",
    name: "Route 46",
    roads: [[route45, route46]],
  },
};

/* What HeartGold and SoulSilver add to Johto. */
const johtoHgssPlaces: Places = {
  "johto-ecruteak-dance-theater": inside("johto-ecruteak-city"),
  "johto-sinjoh-ruins": inside("johto-ruins-of-alph"),
  "johto-route-47": {
    kind: "route",
    name: "Route 47",
    roads: [[cianwood, [2.8, 14.6]]],
  },
  "johto-cliff-edge-gate": inside("johto-route-47"),
  "johto-cliff-cave": inside("johto-route-47"),
  "johto-embedded-tower": inside("johto-route-47"),
  "johto-route-48": {
    kind: "route",
    name: "Route 48",
    roads: [[[2.8, 14.6], safariZone]],
  },
  "johto-safari-zone": {
    at: safariZone,
    kind: "spot",
    label: "above",
    name: "Safari Zone",
  },
  "johto-safari-zone-gate": inside("johto-safari-zone"),
};

/* The gate west of Viridian City, where Route 22 ends. */
const gate: MapPoint = [-0.15, 5.25];
const indigo: MapPoint = [-0.15, -0.75];
const mtSilver: MapPoint = [-2.0, 5.25];

/*
 * Where New Bark Town stands on Kanto's own squares, once Kanto is drawn
 * after Johto: Route 27 starts there, so the road runs from one drawing
 * into the other.
 */
const [newBarkX, seaRoad] = getUnjoinedPoint(johto, kantoMap, newBark);

/*
 * What the Johto games add west of Kanto: the way in from New Bark Town
 * (Routes 27 and 26, past Tohjo Falls) and the road to Mt. Silver. Victory
 * Road runs straight from the gate to Indigo Plateau, with no Route 23.
 */
const kantoWest: Places = {
  "kanto-route-27": {
    kind: "route",
    name: "Route 27",
    roads: [
      [
        [newBarkX, seaRoad],
        [-0.15, seaRoad],
      ],
    ],
  },
  "kanto-tohjo-falls": {
    at: [-1.8, seaRoad],
    kind: "spot",
    label: "above",
    name: "Tohjo Falls",
  },
  "kanto-route-26": {
    kind: "route",
    name: "Route 26",
    roads: [[[-0.15, seaRoad], gate]],
  },
  "kanto-victory-road": {
    at: [-0.15, 3.4],
    kind: "spot",
    label: "right",
    name: "Victory Road",
    roads: [[gate, indigo]],
  },
  "kanto-route-28": {
    kind: "route",
    name: "Route 28",
    roads: [[gate, mtSilver]],
  },
  "johto-mt-silver": { at: mtSilver, kind: "spot", name: "Mt. Silver" },
  "johto-mt-silver-cave": inside("johto-mt-silver"),
};

/* The places of Red and Blue's Kanto that Gold, Silver and Crystal lack. */
const goldLacks = [
  "kanto-celadon-condominiums",
  "kanto-cerulean-cave",
  "kanto-cinnabar-lab",
  "kanto-fighting-dojo",
  "kanto-pewter-museum-of-science",
  "kanto-pokemon-mansion",
  "kanto-pokemon-tower",
  "kanto-professor-oaks-laboratory",
  "kanto-rocket-hideout",
  "kanto-route-23",
  "kanto-safari-zone",
  "kanto-silph-co",
  "kanto-ss-anne",
  "kanto-underground-path-kanto-routes-5-6",
  "kanto-underground-path-kanto-routes-7-8",
  "kanto-viridian-forest",
];

/* And the ones HeartGold and SoulSilver lack. */
const heartGoldLacks = [
  "kanto-celadon-condominiums",
  "kanto-cinnabar-lab",
  "kanto-fighting-dojo",
  "kanto-pokemon-mansion",
  "kanto-pokemon-tower",
  "kanto-rocket-hideout",
  "kanto-route-23",
  "kanto-safari-zone",
  "kanto-ss-anne",
  "kanto-underground-path-kanto-routes-5-6",
  "kanto-underground-path-kanto-routes-7-8",
];

/* Kanto as a Johto game walks it: the same drawing, with that game's places. */
const getKanto = (
  lacks: readonly string[],
  more: Places,
): RegionMapDrawing => ({
  frame: kantoMap.frame,
  hills: kantoMap.hills,
  land: kantoMap.land,
  name: kantoMap.name,
  places: {
    ...Object.fromEntries(
      Object.entries(kantoMap.places).filter(([slug]) => !lacks.includes(slug)),
    ),
    ...more,
  },
  trees: kantoMap.trees,
  waves: kantoMap.waves,
});

const goldKanto = getKanto(goldLacks, kantoWest);

/*
 * Johto, as Gold and Silver walk it, with the Kanto they reach after the
 * League drawn after it: Route 27 runs from New Bark Town into it.
 */
export const johtoMap: RegionMap = {
  ...joinMapDrawings({ ...johto, places: johtoPlaces }, goldKanto),
  slug: "johto",
  versionGroupSlugs: ["gs"],
};

/* Crystal's Johto: Goldenrod City has its Pokémon Communication Center. */
export const johtoCrystalMap: RegionMap = {
  ...joinMapDrawings(
    {
      ...johto,
      places: {
        ...johtoPlaces,
        "johto-pokemon-communication-center": inside("johto-goldenrod-city"),
      },
    },
    goldKanto,
  ),
  slug: "johto-crystal",
  versionGroupSlugs: ["crystal"],
};

/*
 * HeartGold and SoulSilver's Johto: the Safari Zone past Cianwood City,
 * and a Kanto that has its forest and its caves back.
 */
export const johtoHgssMap: RegionMap = {
  ...joinMapDrawings(
    { ...johto, places: { ...johtoPlaces, ...johtoHgssPlaces } },
    getKanto(heartGoldLacks, {
      ...kantoWest,
      "kanto-mt-moon-square": inside("kanto-mt-moon"),
    }),
  ),
  slug: "johto-hgss",
  versionGroupSlugs: ["hgss"],
};
