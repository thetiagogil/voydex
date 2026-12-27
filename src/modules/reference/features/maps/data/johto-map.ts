import type {
  MapPoint,
  MapRoad,
  RegionMap,
  RegionMapDrawing,
  RegionMapPlace,
} from "../types";
import { kantoOfJohto } from "./kanto-of-johto";
import { kantoJohtoCoast, toKantoSquare } from "./kanto-johto-coast";
import { joinMapDrawings } from "./region-map-drawing";

/* A small round lake round a point. */
const pond = (x: number, y: number, a: number, b: number): MapRoad => [
  [x - a, y],
  [x - a * 0.6, y - b],
  [x + a * 0.5, y - b * 1.1],
  [x + a, y],
  [x + a * 0.6, y + b],
  [x - a * 0.5, y + b * 0.9],
];

/*
 * Towns and roads stand where the regions' own map has them, on the land
 * traced from it. One row holds Ecruteak City, Mahogany Town and Blackthorn
 * City, one holds the National Park and Violet City, one holds Cherrygrove
 * City and New Bark Town, and one holds Ilex Forest, Azalea Town and Union
 * Cave.
 */
const northRow = 7.6;
const midRow = 10.5;
const southRow = 17.45;
const coastRow = 20.35;

const newBark: MapPoint = [26.2, southRow];
const cherrygrove: MapPoint = [20.75, southRow];
const violet: MapPoint = [18.4, midRow];
const azalea: MapPoint = [15.8, coastRow];
const goldenrod: MapPoint = [13.15, 15.0];
const ecruteak: MapPoint = [15.6, northRow];
const olivine: MapPoint = [8.7, 9.5];
const cianwood: MapPoint = [6.8, 16.1];
const mahogany: MapPoint = [21.2, northRow];
const blackthorn: MapPoint = [25.2, northRow];

const unionCave: MapPoint = [18.4, coastRow];
const ilexForest: MapPoint = [13.15, coastRow];
const nationalPark: MapPoint = [13.15, midRow];
const lakeOfRage: MapPoint = [21.2, 3.4];
const whirlIslands: MapPoint = [8.7, 14.6];
const safariZone: MapPoint = [5.1, 15.1];

/*
 * Johto's sheet of the land it shares with Kanto. Kanto's sheet starts
 * where this one ends, between New Bark Town and Mt. Silver, so the two are
 * one map.
 */
const johtoEdge = 27.4;
const sheetWidth = 31;
const sheetTop = -1;
const sheetBottom = 24.05;

const johto = {
  frame: [johtoEdge - sheetWidth, sheetTop, johtoEdge, sheetBottom],
  hills: [
    [10.0, 5.6, 1],
    [7.2, 6.2, 0.8],
    [12.6, 4.4, 0.8],
    [18.4, 5.2, 0.9],
    [22.9, 5.4, 0.9],
    [27.2, 6.4, 1],
    [27.4, 10.8, 0.9],
    [22.8, 13.6, 0.8],
    [3.0, 4.6, 0.9],
  ],
  /* The Lake of Rage. */
  lakes: [pond(21.5, 2.2, 1.4, 0.8)],
  land: kantoJohtoCoast,
  name: "Johto",
  trees: [
    [10.6, 9.0],
    [16.2, 16.6],
    [15.0, 18.4],
    [19.8, 13.0],
    [22.4, 15.4],
    [22.8, 19.0],
    [17.0, 9.0],
    [19.8, 9.0],
    [4.2, 17.6],
    [23.4, 9.4],
  ],
  waves: [
    [1.0, 11.6],
    [4.2, 11.8],
    [10.6, 13.2],
    [10.0, 17.8],
    [2.0, 21.4],
    [8.0, 22.0],
    [10.6, 22.8],
    [19.6, 22.8],
    [24.6, 22.2],
    [-1.6, 16.0],
    [26.8, 20.8],
    [-1.4, 8.8],
  ],
} satisfies Omit<RegionMapDrawing, "places">;

type Places = Record<string, RegionMapPlace>;

const inside = (holder: string): RegionMapPlace => ({
  inside: holder,
  kind: "inside",
});

/* Where Route 46 leaves Route 29, and where Route 45 comes down to it. */
const route46: MapPoint = [24.3, southRow];
const route45: MapPoint = [24.3, 13.4];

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
  /* Mr. Pokémon's house is on it: its name has no room beside the road. */
  "johto-route-30": {
    kind: "route",
    name: "Route 30",
    roads: [[cherrygrove, [20.75, midRow]]],
  },
  "johto-mr-pokemons-house": inside("johto-route-30"),
  "johto-route-31": {
    kind: "route",
    name: "Route 31",
    roads: [[[20.75, midRow], violet]],
  },
  "johto-dark-cave": {
    at: [22.6, midRow],
    kind: "spot",
    label: "above",
    name: "Dark Cave",
    roads: [
      [
        [20.75, midRow],
        [22.6, midRow],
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
    at: [17.1, 12.7],
    kind: "spot",
    name: "Ruins of Alph",
    roads: [
      [
        [18.4, 12.7],
        [17.1, 12.7],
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
    roads: [[unionCave, azalea]],
  },
  "johto-azalea-town": { at: azalea, kind: "town", name: "Azalea Town" },
  "johto-slowpoke-well": inside("johto-azalea-town"),
  "johto-azalea-gym": inside("johto-azalea-town"),
  "johto-ilex-forest": {
    at: ilexForest,
    kind: "spot",
    name: "Ilex Forest",
    roads: [[azalea, ilexForest]],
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
    roads: [[[15.6, midRow], ecruteak]],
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
    roads: [[ecruteak, [8.7, northRow]]],
  },
  "johto-route-39": {
    kind: "route",
    name: "Route 39",
    roads: [[[8.7, northRow], olivine]],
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
    roads: [[olivine, [8.7, 13.0]]],
  },
  "johto-route-41": {
    kind: "route",
    name: "Route 41",
    roads: [[[8.7, 13.0], [8.7, 16.1], cianwood]],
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
    at: [18.0, northRow],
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
    label: "right",
    name: "Lake of Rage",
  },
  "johto-route-44": {
    kind: "route",
    name: "Route 44",
    roads: [[mahogany, [23.0, northRow]]],
  },
  "johto-ice-path": {
    kind: "tunnel",
    name: "Ice Path",
    roads: [[[23.0, northRow], blackthorn]],
  },
  "johto-blackthorn-city": {
    at: blackthorn,
    kind: "town",
    label: "right",
    name: "Blackthorn City",
  },
  "johto-blackthorn-gym": inside("johto-blackthorn-city"),
  "johto-dragons-den": {
    at: [25.2, 6.3],
    kind: "spot",
    label: "above",
    name: "Dragon's Den",
    roads: [[blackthorn, [25.2, 6.3]]],
  },
  "johto-route-45": {
    kind: "route",
    name: "Route 45",
    roads: [[blackthorn, [25.2, 13.4], route45]],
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
    roads: [[cianwood, [5.1, 16.1]]],
  },
  "johto-cliff-edge-gate": inside("johto-route-47"),
  "johto-cliff-cave": inside("johto-route-47"),
  "johto-embedded-tower": inside("johto-route-47"),
  "johto-route-48": {
    kind: "route",
    name: "Route 48",
    roads: [[[5.1, 16.1], safariZone]],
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
const indigo: MapPoint = [-0.15, -0.1];
const mtSilver: MapPoint = [-3.1, 5.25];

/*
 * New Bark Town in Kanto's own squares: Route 27 starts there, so the road
 * runs from one sheet onto the other.
 */
const [newBarkX, seaRoad] = toKantoSquare(newBark);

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
    at: [-2.85, seaRoad],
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
    at: [-0.15, 1.0],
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

/*
 * Kanto as a Johto game walks it, with that game's places: the next sheet
 * of the same land, in Kanto's own squares, so it brings no land of its own.
 */
const kantoSheet = [
  ...toKantoSquare([johtoEdge, sheetTop]),
  ...toKantoSquare([johtoEdge + sheetWidth, sheetBottom]),
] as const;

const getKanto = (
  lacks: readonly string[],
  more: Places,
): RegionMapDrawing => ({
  frame: [kantoSheet[0], kantoSheet[1], kantoSheet[2], kantoSheet[3]],
  hills: kantoOfJohto.hills,
  land: [],
  name: kantoOfJohto.name,
  places: {
    ...Object.fromEntries(
      Object.entries(kantoOfJohto.places).filter(
        ([slug]) => !lacks.includes(slug),
      ),
    ),
    ...more,
  },
  trees: kantoOfJohto.trees,
  waves: kantoOfJohto.waves,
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
