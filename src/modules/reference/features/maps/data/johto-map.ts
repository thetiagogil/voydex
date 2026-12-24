import type {
  MapPoint,
  MapRoad,
  RegionMap,
  RegionMapPage,
  RegionMapPlace,
} from "../types";
import { kantoMap } from "./kanto-map";

/* A small round island round a point. */
const isle = (x: number, y: number, a: number, b: number): MapRoad => [
  [x - a, y],
  [x - a * 0.6, y - b],
  [x + a * 0.5, y - b * 1.1],
  [x + a, y],
  [x + a * 0.6, y + b],
  [x - a * 0.5, y + b * 0.9],
];

const newBark: MapPoint = [23.2, 11.8];
const cherrygrove: MapPoint = [15, 11.8];
const violet: MapPoint = [12, 5.4];
const azalea: MapPoint = [8.9, 15.4];
const goldenrod: MapPoint = [5.8, 10.4];
const ecruteak: MapPoint = [8.9, 2.4];
const olivine: MapPoint = [1.6, 5.4];
const cianwood: MapPoint = [-1.4, 12.6];
const mahogany: MapPoint = [16.2, 2.4];
const blackthorn: MapPoint = [20.6, 2.4];

const unionCave: MapPoint = [12, 15.4];
const ilexForest: MapPoint = [5.8, 13.4];
const nationalPark: MapPoint = [5.8, 5.4];
const lakeOfRage: MapPoint = [16.2, -0.4];
const safariZone: MapPoint = [-1.4, 7.6];

/*
 * Johto's land and what grows on it. Towns and routes follow the game's own
 * region map, with more room between them so their names fit: the sea to
 * the west and south, Cianwood City on its island, the mountains in the
 * north and east.
 */
const mainland: MapRoad = [
  [0.4, -6],
  [30, -6],
  [30, 13.2],
  [24.6, 13.3],
  [21.6, 13.0],
  [18.4, 13.4],
  [15.4, 13.2],
  [13.9, 13.6],
  [13.5, 15.2],
  [13.3, 16.6],
  [11.6, 17.0],
  [8.6, 16.8],
  [5.6, 17.0],
  [4.3, 16.2],
  [4.5, 14.0],
  [4.2, 12.2],
  [4.5, 10.2],
  [3.9, 8.6],
  [3.2, 7.2],
  [2.2, 6.6],
  [0.9, 6.5],
  [0.2, 5.4],
  [0.3, 3.0],
  [-0.1, 0.6],
];

const johto = {
  frame: [-4.0, -2.9, 25.6, 18.1],
  hills: [
    [12.4, 0.6, 1],
    [14.0, 0.0, 0.8],
    [19.0, -0.6, 0.9],
    [22.8, 1.0, 1],
    [23.6, 5.0, 0.9],
    [17.6, 8.2, 0.8],
    [10.4, -1.4, 0.8],
    [3.4, 0.4, 0.8],
  ],
  land: [
    mainland,
    isle(-1.5, 12.7, 1.5, 1.0),
    isle(1.9, 10.5, 0.7, 0.5),
    isle(1.2, 11.2, 0.5, 0.4),
  ],
  name: "Johto",
  trees: [
    [7.4, 14.6],
    [8.0, 14.2],
    [7.0, 12.2],
    [9.6, 9.4],
    [10.2, 10.0],
    [17.4, 10.4],
    [18.0, 9.8],
    [13.6, 8.4],
    [3.6, 4.0],
    [4.2, 3.6],
    [22.4, 9.4],
  ],
  waves: [
    [-2.4, 3.0],
    [-1.6, 9.6],
    [0.2, 15.6],
    [2.8, 14.0],
    [16.6, 15.4],
    [21.4, 16.2],
    [9.8, 17.7],
    [-3.0, 16.4],
  ],
} satisfies Omit<RegionMapPage, "places">;

/* The land west of Cianwood City that HeartGold and SoulSilver add. */
const westCliffs: MapRoad = [
  [-2.6, 5.6],
  [-1.2, 5.4],
  [-0.3, 6.4],
  [-0.4, 8.6],
  [-0.2, 10.8],
  [0.0, 12.6],
  [-0.7, 13.7],
  [-2.2, 13.6],
  [-3.0, 12.4],
  [-2.6, 10.2],
  [-2.8, 7.6],
];

type Places = Record<string, RegionMapPlace>;

const inside = (holder: string): RegionMapPlace => ({
  inside: holder,
  kind: "inside",
});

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
    roads: [[cherrygrove, [15, 5.4]]],
  },
  "johto-mr-pokemons-house": {
    at: [15, 8.4],
    kind: "spot",
    label: "right",
    name: "Mr. Pokémon's House",
  },
  "johto-route-31": {
    kind: "route",
    name: "Route 31",
    roads: [[[15, 5.4], violet]],
  },
  "johto-dark-cave": {
    at: [17.6, 5.4],
    kind: "spot",
    name: "Dark Cave",
    roads: [
      [
        [15, 5.4],
        [17.6, 5.4],
      ],
    ],
  },
  "johto-violet-city": { at: violet, kind: "town", name: "Violet City" },
  "johto-sprout-tower": inside("johto-violet-city"),
  "johto-violet-gym": inside("johto-violet-city"),
  "johto-route-32": {
    kind: "route",
    name: "Route 32",
    roads: [[violet, unionCave]],
  },
  "johto-ruins-of-alph": {
    at: [9.6, 7.9],
    kind: "spot",
    name: "Ruins of Alph",
    roads: [
      [
        [12, 7.9],
        [9.6, 7.9],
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
    label: "right",
    name: "Ilex Forest",
    roads: [[azalea, [5.8, 15.4], ilexForest]],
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
    roads: [[[8.9, 5.4], ecruteak]],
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
    roads: [[ecruteak, [1.6, 2.4]]],
  },
  "johto-route-39": {
    kind: "route",
    name: "Route 39",
    roads: [[[1.6, 2.4], olivine]],
  },
  "johto-olivine-city": { at: olivine, kind: "town", name: "Olivine City" },
  "johto-olivine-gym": inside("johto-olivine-city"),
  "johto-olivine-lighthouse": inside("johto-olivine-city"),
  "johto-ss-aqua": inside("johto-olivine-city"),
  "johto-route-40": {
    kind: "route",
    name: "Route 40",
    roads: [[olivine, [1.6, 8.6]]],
  },
  "johto-route-41": {
    kind: "route",
    name: "Route 41",
    roads: [[[1.6, 8.6], [1.6, 12.6], cianwood]],
  },
  "johto-whirl-islands": {
    at: [1.6, 10.6],
    kind: "spot",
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
    at: [12.5, 2.4],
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
    roads: [[mahogany, [18.1, 2.4]]],
  },
  "johto-ice-path": {
    kind: "tunnel",
    name: "Ice Path",
    roads: [[[18.1, 2.4], blackthorn]],
  },
  "johto-blackthorn-city": {
    at: blackthorn,
    kind: "town",
    label: "right",
    name: "Blackthorn City",
  },
  "johto-blackthorn-gym": inside("johto-blackthorn-city"),
  "johto-dragons-den": {
    at: [20.6, -0.2],
    kind: "spot",
    label: "above",
    name: "Dragon's Den",
    roads: [[blackthorn, [20.6, -0.2]]],
  },
  "johto-route-45": {
    kind: "route",
    name: "Route 45",
    roads: [[blackthorn, [20.6, 8.8]]],
  },
  "johto-route-46": {
    kind: "route",
    name: "Route 46",
    roads: [
      [
        [20.6, 8.8],
        [20.6, 11.8],
      ],
    ],
  },
};

/* What HeartGold and SoulSilver add to Johto. */
const johtoHgssPlaces: Places = {
  "johto-ecruteak-dance-theater": inside("johto-ecruteak-city"),
  "johto-sinjoh-ruins": inside("johto-ruins-of-alph"),
  "johto-route-47": {
    kind: "route",
    name: "Route 47",
    roads: [[cianwood, [-1.4, 9.6]]],
  },
  "johto-cliff-edge-gate": inside("johto-route-47"),
  "johto-cliff-cave": inside("johto-route-47"),
  "johto-embedded-tower": inside("johto-route-47"),
  "johto-route-48": {
    kind: "route",
    name: "Route 48",
    roads: [[[-1.4, 9.6], safariZone]],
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
        [-3.0, 8.4],
        [-0.15, 8.4],
      ],
    ],
  },
  "kanto-tohjo-falls": {
    at: [-1.9, 8.4],
    kind: "spot",
    label: "above",
    name: "Tohjo Falls",
  },
  "kanto-route-26": {
    kind: "route",
    name: "Route 26",
    roads: [[[-0.15, 8.4], gate]],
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
const getKantoPage = (
  lacks: readonly string[],
  more: Places,
): RegionMapPage => ({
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

const goldKanto = getKantoPage(goldLacks, kantoWest);

/*
 * Johto, as Gold and Silver walk it, with the Kanto they reach after the
 * League as its second page.
 */
export const johtoMap: RegionMap = {
  ...johto,
  more: [goldKanto],
  places: johtoPlaces,
  slug: "johto",
  versionGroupSlugs: ["gs"],
};

/* Crystal's Johto: Goldenrod City has its Pokémon Communication Center. */
export const johtoCrystalMap: RegionMap = {
  ...johto,
  more: [goldKanto],
  places: {
    ...johtoPlaces,
    "johto-pokemon-communication-center": inside("johto-goldenrod-city"),
  },
  slug: "johto-crystal",
  versionGroupSlugs: ["crystal"],
};

/*
 * HeartGold and SoulSilver's Johto: the cliffs west of Cianwood City with
 * the Safari Zone, and a Kanto that has its forest and its caves back.
 */
export const johtoHgssMap: RegionMap = {
  ...johto,
  land: [mainland, westCliffs, ...johto.land.slice(2)],
  more: [
    getKantoPage(heartGoldLacks, {
      ...kantoWest,
      "kanto-mt-moon-square": inside("kanto-mt-moon"),
    }),
  ],
  places: { ...johtoPlaces, ...johtoHgssPlaces },
  slug: "johto-hgss",
  versionGroupSlugs: ["hgss"],
};
