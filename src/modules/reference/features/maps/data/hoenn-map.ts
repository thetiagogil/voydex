import type { MapPoint, MapRoad, RegionMap } from "../types";

/* A small round island round a point. */
const isle = (x: number, y: number, a: number, b: number): MapRoad => [
  [x - a, y],
  [x - a * 0.6, y - b],
  [x + a * 0.5, y - b * 1.1],
  [x + a, y],
  [x + a * 0.6, y + b],
  [x - a * 0.5, y + b * 0.9],
];

const littleroot: MapPoint = [4, 11];
const oldale: MapPoint = [4, 9];
const petalburg: MapPoint = [1, 9];
const rustboro: MapPoint = [0, 5.2];
const dewford: MapPoint = [2, 14];
const slateport: MapPoint = [8, 10.4];
const mauville: MapPoint = [8, 6];
const verdanturf: MapPoint = [4, 6];
const lavaridge: MapPoint = [5, 3];
const fallarbor: MapPoint = [3, 0];
const fortree: MapPoint = [12, 0];
const lilycove: MapPoint = [18.4, 3];
const mossdeep: MapPoint = [24.4, 5];
const sootopolis: MapPoint = [21, 7.1];
const pacifidlog: MapPoint = [17, 10.4];
const everGrande: MapPoint = [26.8, 9.2];

/*
 * Hoenn, as Ruby, Sapphire and Emerald walk it. Towns, routes and the coast
 * follow the games' own map of the region, square for square: the mountain
 * in the north-west, the long south coast with its bays, and the open sea
 * in the east with Mossdeep City, Sootopolis City in its crater and Ever
 * Grande City on their islands. One drawing for the three, and each game's
 * own places on it: Emerald's Battle Frontier, Mirage Tower and the rest
 * are on Emerald's map only. A place the game reaches by ferry and never
 * shows on its map (Faraway Island, Birth Island, Navel Rock) is inside
 * Lilycove City, where the ferry leaves. The caves that move (Marine Cave,
 * Terra Cave) and the sea floor (Underwater) are inside one of the routes
 * they are met on. Omega Ruby and Alpha Sapphire's mirage spots are not on
 * it, so those games get no map yet.
 */
const hoenn = {
  frame: [-2.5, -4.3, 29.3, 17.5],
  hills: [
    [6.4, 0.3, 1.1],
    [4.9, -0.9, 0.8],
    [2.0, 2.6, 0.8],
    [9.8, 1.6, 0.8],
    [14.6, 1.2, 0.8],
    [13.6, 4.6, 0.9],
    [2.2, 7.3, 0.7],
  ],
  land: [
    [
      [-0.5, 1.6],
      [-0.5, 0.4],
      [0.2, -0.6],
      [1.4, -1.0],
      [2.7, -1.1],
      [3.6, -1.9],
      [4.5, -2.3],
      [5.1, -1.9],
      [5.7, -2.4],
      [6.5, -1.8],
      [7.3, -1.2],
      [8.7, -0.9],
      [10.6, -0.9],
      [11.4, -1.1],
      [12.6, -1.0],
      [13.7, -0.9],
      [14.9, -0.2],
      [15.9, 0.3],
      [16.7, 1.2],
      [17.6, 1.1],
      [18.6, 1.6],
      [19.6, 2.5],
      [19.9, 3.5],
      [19.3, 4.2],
      [18.8, 4.9],
      [18.4, 6.1],
      [18.0, 7.0],
      [17.0, 7.4],
      [15.8, 7.2],
      [14.4, 7.8],
      [13.4, 7.4],
      [12.4, 7.8],
      [11.4, 7.2],
      [10.6, 7.0],
      [10.4, 7.7],
      [10.5, 8.5],
      [10.2, 9.3],
      [9.5, 9.9],
      [9.4, 10.9],
      [8.6, 11.5],
      [7.6, 11.4],
      [7.0, 12.0],
      [6.3, 11.9],
      [5.9, 11.3],
      [5.5, 11.6],
      [5.3, 12.4],
      [5.3, 13.1],
      [4.2, 13.3],
      [3.1, 12.6],
      [2.5, 11.6],
      [1.9, 10.5],
      [0.9, 10.0],
      [-0.1, 9.8],
      [-0.7, 8.7],
      [-0.8, 7.4],
      [-1.1, 6.6],
      [-1.5, 6.0],
      [-1.5, 5.0],
      [-0.8, 4.4],
      [-0.6, 3.4],
    ],
    /* Dewford Town's island. */
    isle(1.95, 14.3, 2.1, 0.7),
    /* Southern Island. */
    isle(12.0, 14.1, 0.5, 0.4),
    /* Mossdeep City, with Shoal Cave to its north. */
    isle(24.4, 5.0, 1.35, 0.7),
    isle(24.4, 3.2, 0.5, 0.4),
    /* Sootopolis City's crater. */
    isle(21.0, 7.1, 1.15, 1.05),
    /* Ever Grande City. */
    [
      [26.1, 6.7],
      [27.1, 6.4],
      [27.8, 7.4],
      [28.0, 9.0],
      [28.3, 10.2],
      [28.6, 11.3],
      [28.1, 11.9],
      [27.3, 11.1],
      [26.3, 10.3],
      [25.9, 8.6],
      [25.8, 7.5],
    ],
    /* Sky Pillar, the island of mirages, and the one the Battle Frontier stands on. */
    isle(18.3, 8.9, 0.45, 0.4),
    isle(21.8, 11.9, 0.5, 0.4),
    isle(17.6, 13.0, 1.4, 0.9),
    isle(24.9, 13.1, 0.7, 0.5),
  ],
  name: "Hoenn",
  trees: [
    [1.6, 7.9],
    [2.4, 8.2],
    [5.8, 4.9],
    [6.6, 7.0],
    [9.6, 4.6],
    [12.2, 4.0],
    [12.9, 2.0],
    [15.0, 5.0],
    [5.4, 9.8],
    [2.6, 10.3],
    [17.8, 2.2],
    [17.3, 5.6],
    [1.8, 4.0],
  ],
  waves: [
    [4.6, 14.9],
    [10.6, 12.8],
    [15.2, 12.2],
    [14.8, 15.2],
    [21.6, 14.8],
    [27.2, 14.6],
    [22.6, 1.4],
    [26.8, 3.2],
    [22.6, 4.4],
    [15.4, 9.0],
    [-1.4, 11.8],
    [22.9, 9.2],
    [20.6, -1.6],
    [12.0, -2.6],
    [6.2, 16.0],
  ],
} satisfies Omit<RegionMap, "places" | "slug" | "versionGroupSlugs">;

/* Where Ruby, Sapphire and Emerald all have a place. */
const places: RegionMap["places"] = {
  "hoenn-littleroot-town": {
    at: littleroot,
    kind: "town",
    name: "Littleroot Town",
  },
  "hoenn-professor-birchs-laboratory": {
    inside: "hoenn-littleroot-town",
    kind: "inside",
  },
  "hoenn-route-101": {
    kind: "route",
    name: "Route 101",
    roads: [[littleroot, oldale]],
  },
  "hoenn-oldale-town": {
    at: oldale,
    kind: "town",
    label: "right",
    name: "Oldale Town",
  },
  "hoenn-route-102": {
    kind: "route",
    name: "Route 102",
    roads: [[oldale, petalburg]],
  },
  "hoenn-route-103": {
    kind: "route",
    name: "Route 103",
    roads: [[oldale, [4, 7.6], [8, 7.6]]],
  },
  "hoenn-petalburg-city": {
    at: petalburg,
    kind: "town",
    name: "Petalburg City",
  },
  "hoenn-petalburg-gym": { inside: "hoenn-petalburg-city", kind: "inside" },
  "hoenn-route-104": {
    kind: "route",
    name: "Route 104",
    roads: [[petalburg, [0, 9], rustboro]],
  },
  "hoenn-petalburg-woods": {
    at: [0, 7.7],
    kind: "spot",
    label: "right",
    name: "Petalburg Woods",
  },
  "hoenn-rustboro-city": { at: rustboro, kind: "town", name: "Rustboro City" },
  "hoenn-rustboro-gym": { inside: "hoenn-rustboro-city", kind: "inside" },
  "hoenn-devon-corporation": { inside: "hoenn-rustboro-city", kind: "inside" },
  "hoenn-route-116": {
    kind: "route",
    name: "Route 116",
    roads: [[rustboro, [2.8, 5.2]]],
  },
  "hoenn-rusturf-tunnel": {
    kind: "tunnel",
    name: "Rusturf Tunnel",
    roads: [[[2.8, 5.2], [4, 5.2], verdanturf]],
  },
  "hoenn-verdanturf-town": {
    at: verdanturf,
    kind: "town",
    name: "Verdanturf Town",
  },
  "hoenn-route-117": {
    kind: "route",
    name: "Route 117",
    roads: [[verdanturf, mauville]],
  },
  "hoenn-route-105": {
    kind: "route",
    name: "Route 105",
    roads: [
      [
        [0, 9],
        [0, 13],
      ],
    ],
  },
  "hoenn-island-cave": {
    at: [0, 11.0],
    kind: "spot",
    label: "below",
    name: "Island Cave",
  },
  "hoenn-route-106": {
    kind: "route",
    name: "Route 106",
    roads: [[[0, 13], [0, 14], dewford]],
  },
  "hoenn-granite-cave": {
    at: [0, 13.1],
    kind: "spot",
    label: "right",
    name: "Granite Cave",
  },
  "hoenn-dewford-town": { at: dewford, kind: "town", name: "Dewford Town" },
  "hoenn-dewford-gym": { inside: "hoenn-dewford-town", kind: "inside" },
  "hoenn-route-107": {
    kind: "route",
    name: "Route 107",
    roads: [[dewford, [5.4, 14]]],
  },
  "hoenn-route-108": {
    kind: "route",
    name: "Route 108",
    roads: [
      [
        [5.4, 14],
        [8, 14],
      ],
    ],
  },
  "hoenn-abandoned-ship": {
    at: [6.7, 14],
    kind: "spot",
    label: "below",
    name: "Abandoned Ship",
  },
  "hoenn-route-109": {
    kind: "route",
    name: "Route 109",
    roads: [[[8, 14], slateport]],
  },
  "hoenn-slateport-city": {
    at: slateport,
    kind: "town",
    label: "right",
    name: "Slateport City",
  },
  "hoenn-oceanic-museum": { inside: "hoenn-slateport-city", kind: "inside" },
  "hoenn-route-110": {
    kind: "route",
    name: "Route 110",
    roads: [[slateport, mauville]],
  },
  "hoenn-new-mauville": {
    at: [9.4, 8.6],
    kind: "spot",
    label: "right",
    name: "New Mauville",
    roads: [
      [
        [8, 8.6],
        [9.4, 8.6],
      ],
    ],
  },
  "hoenn-mauville-city": { at: mauville, kind: "town", name: "Mauville City" },
  "hoenn-mauville-gym": { inside: "hoenn-mauville-city", kind: "inside" },
  "hoenn-route-111": {
    kind: "route",
    name: "Route 111",
    roads: [[mauville, [8, 0]]],
  },
  "hoenn-desert-ruins": {
    at: [9.5, 3.6],
    kind: "spot",
    label: "below",
    name: "Desert Ruins",
    roads: [
      [
        [8, 3.6],
        [9.5, 3.6],
      ],
    ],
  },
  "hoenn-route-112": {
    kind: "route",
    name: "Route 112",
    roads: [
      [lavaridge, [6.0, 3]],
      [
        [7.2, 3],
        [8, 3],
      ],
    ],
  },
  "hoenn-fiery-path": {
    kind: "tunnel",
    name: "Fiery Path",
    roads: [
      [
        [6.0, 3],
        [7.2, 3],
      ],
    ],
  },
  "hoenn-lavaridge-town": {
    at: lavaridge,
    kind: "town",
    name: "Lavaridge Town",
  },
  "hoenn-lavaridge-gym": { inside: "hoenn-lavaridge-town", kind: "inside" },
  "hoenn-mt-chimney": {
    at: [6.4, 1.5],
    kind: "spot",
    label: "above",
    name: "Mt. Chimney",
    roads: [
      [
        [6.4, 3],
        [6.4, 1.5],
      ],
    ],
  },
  "hoenn-jagged-pass": { inside: "hoenn-mt-chimney", kind: "inside" },
  "hoenn-route-113": {
    kind: "route",
    name: "Route 113",
    roads: [[[8, 0], fallarbor]],
  },
  "hoenn-fallarbor-town": {
    at: fallarbor,
    kind: "town",
    label: "above",
    name: "Fallarbor Town",
  },
  "hoenn-route-114": {
    kind: "route",
    name: "Route 114",
    roads: [[fallarbor, [0.8, 0], [0.8, 2.2], [0, 2.2]]],
  },
  "hoenn-meteor-falls": {
    at: [0, 2.2],
    kind: "spot",
    label: "right",
    name: "Meteor Falls",
  },
  "hoenn-route-115": {
    kind: "route",
    name: "Route 115",
    roads: [[[0, 2.2], rustboro]],
  },
  "hoenn-route-118": {
    kind: "route",
    name: "Route 118",
    roads: [[mauville, [11, 6]]],
  },
  "hoenn-route-119": {
    kind: "route",
    name: "Route 119",
    roads: [[[11, 6], [11, 0], fortree]],
  },
  "hoenn-weather-institute": {
    at: [11, 3.9],
    kind: "spot",
    label: "right",
    name: "Weather Institute",
  },
  "hoenn-fortree-city": {
    at: fortree,
    kind: "town",
    label: "above",
    name: "Fortree City",
  },
  "hoenn-fortree-gym": { inside: "hoenn-fortree-city", kind: "inside" },
  "hoenn-route-120": {
    kind: "route",
    name: "Route 120",
    roads: [[fortree, [13.2, 0], [13.2, 3]]],
  },
  "hoenn-ancient-tomb": {
    at: [14.5, 1.6],
    kind: "spot",
    label: "below",
    name: "Ancient Tomb",
    roads: [
      [
        [13.2, 1.6],
        [14.5, 1.6],
      ],
    ],
  },
  "hoenn-route-121": {
    kind: "route",
    name: "Route 121",
    roads: [[[13.2, 3], lilycove]],
  },
  "hoenn-safari-zone": {
    at: [16.9, 1.9],
    kind: "spot",
    label: "above",
    name: "Safari Zone",
    roads: [
      [
        [16.9, 3],
        [16.9, 1.9],
      ],
    ],
  },
  "hoenn-route-122": {
    kind: "route",
    name: "Route 122",
    roads: [
      [
        [16, 3],
        [16, 6],
      ],
    ],
  },
  "hoenn-mt-pyre": {
    at: [16, 4.7],
    kind: "spot",
    label: "right",
    name: "Mt. Pyre",
  },
  "hoenn-route-123": {
    kind: "route",
    name: "Route 123",
    roads: [
      [
        [16, 6],
        [11, 6],
      ],
    ],
  },
  "hoenn-lilycove-city": {
    at: lilycove,
    kind: "town",
    label: "above",
    name: "Lilycove City",
  },
  "hoenn-team-aqua-hideout": { inside: "hoenn-lilycove-city", kind: "inside" },
  "hoenn-route-124": {
    kind: "route",
    name: "Route 124",
    roads: [
      [lilycove, [21, 3], [21, 5]],
      [[21, 5], mossdeep],
    ],
  },
  "hoenn-mossdeep-city": {
    at: mossdeep,
    kind: "town",
    label: "above",
    name: "Mossdeep City",
  },
  "hoenn-mossdeep-gym": { inside: "hoenn-mossdeep-city", kind: "inside" },
  "hoenn-route-125": {
    kind: "route",
    name: "Route 125",
    roads: [[mossdeep, [24.4, 3.2]]],
  },
  "hoenn-shoal-cave": {
    at: [24.4, 3.2],
    kind: "spot",
    label: "above",
    name: "Shoal Cave",
  },
  "hoenn-route-126": {
    kind: "route",
    name: "Route 126",
    roads: [[[21, 5], sootopolis]],
  },
  "hoenn-underwater": { inside: "hoenn-route-126", kind: "inside" },
  "hoenn-sootopolis-city": {
    at: sootopolis,
    kind: "town",
    label: "above",
    name: "Sootopolis City",
  },
  "hoenn-sootopolis-gym": { inside: "hoenn-sootopolis-city", kind: "inside" },
  "hoenn-cave-of-origin": { inside: "hoenn-sootopolis-city", kind: "inside" },
  "hoenn-route-127": {
    kind: "route",
    name: "Route 127",
    roads: [[mossdeep, [24.4, 7.6]]],
  },
  "hoenn-route-128": {
    kind: "route",
    name: "Route 128",
    roads: [[[24.4, 7.6], [24.4, 9.2], everGrande]],
  },
  "hoenn-seafloor-cavern": {
    at: [23.2, 8.4],
    kind: "spot",
    label: "below",
    name: "Seafloor Cavern",
    roads: [
      [
        [24.4, 8.4],
        [23.2, 8.4],
      ],
    ],
  },
  "hoenn-ever-grande-city": {
    at: everGrande,
    kind: "town",
    name: "Ever Grande City",
  },
  "hoenn-victory-road": {
    at: [26.8, 7.4],
    kind: "spot",
    label: "above",
    name: "Victory Road",
    roads: [[everGrande, [26.8, 7.4]]],
  },
  "hoenn-route-129": {
    kind: "route",
    name: "Route 129",
    roads: [
      [
        [25.4, 9.2],
        [25.4, 10.4],
        [23.6, 10.4],
      ],
    ],
  },
  "hoenn-route-130": {
    kind: "route",
    name: "Route 130",
    roads: [
      [
        [23.6, 10.4],
        [19.4, 10.4],
      ],
    ],
  },
  "hoenn-mirage-island-generation-iii": {
    at: [21.8, 11.9],
    kind: "spot",
    label: "below",
    name: "Mirage Island (Generation III)",
    roads: [
      [
        [21.8, 10.4],
        [21.8, 11.9],
      ],
    ],
  },
  "hoenn-route-131": {
    kind: "route",
    name: "Route 131",
    roads: [[[19.4, 10.4], pacifidlog]],
  },
  "hoenn-sky-pillar": {
    at: [18.3, 8.9],
    kind: "spot",
    label: "above",
    name: "Sky Pillar",
    roads: [
      [
        [18.3, 10.4],
        [18.3, 8.9],
      ],
    ],
  },
  "hoenn-pacifidlog-town": {
    at: pacifidlog,
    kind: "town",
    name: "Pacifidlog Town",
  },
  "hoenn-route-132": {
    kind: "route",
    name: "Route 132",
    roads: [[pacifidlog, [14.4, 10.4]]],
  },
  "hoenn-route-133": {
    kind: "route",
    name: "Route 133",
    roads: [
      [
        [14.4, 10.4],
        [11.2, 10.4],
      ],
    ],
  },
  "hoenn-route-134": {
    kind: "route",
    name: "Route 134",
    roads: [[[11.2, 10.4], slateport]],
  },
  "hoenn-sealed-chamber": {
    at: [11.2, 11.6],
    kind: "spot",
    label: "below",
    name: "Sealed Chamber",
    roads: [
      [
        [11.2, 10.4],
        [11.2, 11.6],
      ],
    ],
  },
  "hoenn-southern-island": {
    at: [12.0, 14.1],
    kind: "spot",
    label: "below",
    name: "Southern Island",
  },
};

export const hoennMap: RegionMap = {
  ...hoenn,
  places: {
    ...places,
    "hoenn-team-magma-hideout": {
      inside: "hoenn-lilycove-city",
      kind: "inside",
    },
  },
  slug: "hoenn",
  versionGroupSlugs: ["rs"],
};

export const hoennEmeraldMap: RegionMap = {
  ...hoenn,
  places: {
    ...places,
    "kanto-altering-cave": {
      at: [6.6, 7.6],
      kind: "spot",
      label: "below",
      name: "Altering Cave",
    },
    "hoenn-mirage-tower": {
      at: [9.5, 1.8],
      kind: "spot",
      label: "below",
      name: "Mirage Tower",
      roads: [
        [
          [8, 1.8],
          [9.5, 1.8],
        ],
      ],
    },
    "hoenn-magma-hideout-jagged-pass": {
      inside: "hoenn-mt-chimney",
      kind: "inside",
    },
    "hoenn-desert-underpass": {
      at: [1.9, 0],
      kind: "spot",
      label: "below",
      name: "Desert Underpass",
    },
    "hoenn-faraway-island": { inside: "hoenn-lilycove-city", kind: "inside" },
    "kanto-birth-island": { inside: "hoenn-lilycove-city", kind: "inside" },
    "kanto-navel-rock": { inside: "hoenn-lilycove-city", kind: "inside" },
    "hoenn-mossdeep-space-center": {
      inside: "hoenn-mossdeep-city",
      kind: "inside",
    },
    "hoenn-marine-cave": { inside: "hoenn-route-127", kind: "inside" },
    "hoenn-terra-cave": { inside: "hoenn-route-114", kind: "inside" },
    "hoenn-battle-frontier-generation-iii": {
      at: [17.6, 13.1],
      kind: "spot",
      label: "below",
      name: "Battle Frontier (Generation III)",
    },
    "hoenn-battle-pike": {
      inside: "hoenn-battle-frontier-generation-iii",
      kind: "inside",
    },
    "hoenn-artisan-cave": {
      inside: "hoenn-battle-frontier-generation-iii",
      kind: "inside",
    },
  },
  slug: "hoenn-emerald",
  versionGroupSlugs: ["emerald"],
};
