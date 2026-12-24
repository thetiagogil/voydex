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

const littleroot: MapPoint = [5.0, 11.2];
const oldale: MapPoint = [5.0, 9.4];
const petalburg: MapPoint = [1.5, 9.4];
const rustboro: MapPoint = [0.0, 4.7];
const dewford: MapPoint = [2.5, 14];
const slateport: MapPoint = [10.0, 10.4];
const mauville: MapPoint = [10.0, 6];
const verdanturf: MapPoint = [5.25, 6];
const lavaridge: MapPoint = [6.0, 3];
const fallarbor: MapPoint = [3.75, 0];
const fortree: MapPoint = [15.2, 0];
const lilycove: MapPoint = [21.4, 3];
const mossdeep: MapPoint = [26.32, 5];
const sootopolis: MapPoint = [23.6, 7.2];
const pacifidlog: MapPoint = [20, 10.4];
const everGrande: MapPoint = [28.24, 9.2];

/*
 * Hoenn, as Ruby, Sapphire and Emerald walk it: the west a little wider
 * than the game draws it and the open sea in the east a little narrower,
 * so the names have room. One drawing for the three, and each game's own
 * places on it: Emerald's Battle Frontier, Mirage Tower and the rest are
 * on Emerald's map only. Towns and routes sit on the
 * squares of the game's own region map, with a few places off the roads
 * moved a little so their names have room. A place the game reaches by
 * ferry and never shows on its map (Faraway Island, Birth Island, Navel
 * Rock) is inside Lilycove City, where the ferry leaves. The caves that move
 * (Marine Cave, Terra Cave) and the sea floor (Underwater) are inside one
 * of the routes they are met on. Omega Ruby and Alpha Sapphire's mirage
 * spots are not on it, so those games get no map yet.
 */
const battleFrontierIsle = isle(26.64, 14.3, 1.2, 0.65);

const hoenn = {
  frame: [-3.4, -2.7, 31.4, 16.6],
  hills: [
    [6.5, 1.0, 1],
    [8.88, 1.3, 0.8],
    [3.0, 2.0, 0.8],
    [15.6, 2.2, 0.8],
    [18.2, 4.4, 0.8],
    [2.75, 7.4, 0.7],
  ],
  land: [
    [
      [-1.88, -1.7],
      [3.75, -1.9],
      [10.0, -1.8],
      [15.5, -1.8],
      [18.2, -1.2],
      [18.6, 0.4],
      [20.4, 1.2],
      [22.64, 1.6],
      [22.88, 3.0],
      [22.32, 4.1],
      [20.8, 4.3],
      [20.5, 5.4],
      [20.7, 6.6],
      [19.9, 7.3],
      [17.0, 7.2],
      [15.0, 7.4],
      [13.0, 7.3],
      [12.38, 8.2],
      [12.88, 9.3],
      [11.88, 10.0],
      [11.5, 11.5],
      [10.12, 12.1],
      [8.75, 11.6],
      [8.0, 10.6],
      [7.0, 12.1],
      [5.0, 12.6],
      [3.25, 12.0],
      [2.25, 10.7],
      [1.12, 10.5],
      [-0.75, 10.3],
      [-1.62, 9.0],
      [-1.88, 5],
      [-2.0, 2],
    ],
    isle(2.38, 14.1, 1.5, 0.8),
    isle(26.4, 5, 1.6, 0.85),
    isle(23.6, 7.2, 1.2, 0.95),
    isle(28.24, 8.5, 1.25, 1.9),
    isle(20.0, 10.4, 0.75, 0.5),
    isle(16.4, 13.6, 0.9, 0.55),
    isle(26.32, 3.1, 0.7, 0.45),
    isle(22.0, 11.6, 0.6, 0.45),
  ],
  name: "Hoenn",
  trees: [
    [2.0, 7.9],
    [3.25, 8.2],
    [7.0, 5.0],
    [8.0, 7.0],
    [12.25, 0.9],
    [15.4, 4.2],
    [16.0, 5.0],
    [15.6, -0.9],
    [18.0, 5.3],
    [7.0, 9.6],
    [3.25, 10.4],
    [20.6, 2.2],
  ],
  waves: [
    [5.5, 13.0],
    [13.0, 12.6],
    [18.6, 12.2],
    [22.32, 12.6],
    [27.92, 12.2],
    [24.88, 1.2],
    [28.24, 3.4],
    [21.6, 6.6],
    [28.88, 5.6],
    [-2.0, 12.2],
    [19.4, 8.6],
    [24.72, 5.9],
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
    roads: [[oldale, [5.0, 7.8], [10.0, 7.8]]],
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
    roads: [[petalburg, [0.0, 9.4], rustboro]],
  },
  "hoenn-petalburg-woods": {
    at: [0.0, 7.2],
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
    roads: [[rustboro, [3.25, 4.7]]],
  },
  "hoenn-rusturf-tunnel": {
    kind: "tunnel",
    name: "Rusturf Tunnel",
    roads: [[[3.25, 4.7], [5.25, 4.7], verdanturf]],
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
        [0.0, 9.4],
        [0.0, 13],
      ],
    ],
  },
  "hoenn-island-cave": {
    at: [0.0, 11.4],
    kind: "spot",
    label: "right",
    name: "Island Cave",
  },
  "hoenn-route-106": {
    kind: "route",
    name: "Route 106",
    roads: [[[0.0, 13], [0.0, 14], dewford]],
  },
  "hoenn-granite-cave": {
    at: [0.0, 13.1],
    kind: "spot",
    label: "right",
    name: "Granite Cave",
  },
  "hoenn-dewford-town": { at: dewford, kind: "town", name: "Dewford Town" },
  "hoenn-dewford-gym": { inside: "hoenn-dewford-town", kind: "inside" },
  "hoenn-route-107": {
    kind: "route",
    name: "Route 107",
    roads: [[dewford, [6.75, 14]]],
  },
  "hoenn-route-108": {
    kind: "route",
    name: "Route 108",
    roads: [
      [
        [6.75, 14],
        [10.0, 14],
      ],
    ],
  },
  "hoenn-abandoned-ship": {
    at: [8.38, 14],
    kind: "spot",
    label: "below",
    name: "Abandoned Ship",
  },
  "hoenn-route-109": {
    kind: "route",
    name: "Route 109",
    roads: [[[10.0, 14], slateport]],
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
    at: [11.75, 8.6],
    kind: "spot",
    label: "below",
    name: "New Mauville",
    roads: [
      [
        [10.0, 8.6],
        [11.75, 8.6],
      ],
    ],
  },
  "hoenn-mauville-city": { at: mauville, kind: "town", name: "Mauville City" },
  "hoenn-mauville-gym": { inside: "hoenn-mauville-city", kind: "inside" },
  "hoenn-route-111": {
    kind: "route",
    name: "Route 111",
    roads: [[mauville, [10.0, 0]]],
  },
  "hoenn-desert-ruins": {
    at: [11.88, 3.6],
    kind: "spot",
    label: "below",
    name: "Desert Ruins",
    roads: [
      [
        [10.0, 3.6],
        [11.88, 3.6],
      ],
    ],
  },
  "hoenn-route-112": {
    kind: "route",
    name: "Route 112",
    roads: [
      [lavaridge, [7.38, 3]],
      [
        [8.88, 3],
        [10.0, 3],
      ],
    ],
  },
  "hoenn-fiery-path": {
    kind: "tunnel",
    name: "Fiery Path",
    roads: [
      [
        [7.38, 3],
        [8.88, 3],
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
    at: [7.88, 1.5],
    kind: "spot",
    label: "above",
    name: "Mt. Chimney",
    roads: [
      [
        [7.88, 3],
        [7.88, 1.5],
      ],
    ],
  },
  "hoenn-jagged-pass": { inside: "hoenn-mt-chimney", kind: "inside" },
  "hoenn-route-113": {
    kind: "route",
    name: "Route 113",
    roads: [[[10.0, 0], fallarbor]],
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
    roads: [[fallarbor, [1.25, 0], [1.25, 2.2], [0.0, 2.2]]],
  },
  "hoenn-meteor-falls": {
    at: [0.0, 2.2],
    kind: "spot",
    label: "right",
    name: "Meteor Falls",
  },
  "hoenn-route-115": {
    kind: "route",
    name: "Route 115",
    roads: [[[0.0, 2.2], rustboro]],
  },
  "hoenn-route-118": {
    kind: "route",
    name: "Route 118",
    roads: [[mauville, [13.75, 6]]],
  },
  "hoenn-route-119": {
    kind: "route",
    name: "Route 119",
    roads: [[[13.75, 6], [13.75, 0], fortree]],
  },
  "hoenn-weather-institute": {
    at: [13.75, 3.9],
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
    roads: [[fortree, [17.6, 0], [17.6, 3]]],
  },
  "hoenn-ancient-tomb": {
    at: [16, 1.7],
    kind: "spot",
    label: "below",
    name: "Ancient Tomb",
    roads: [
      [
        [17.6, 1.7],
        [16, 1.7],
      ],
    ],
  },
  "hoenn-route-121": {
    kind: "route",
    name: "Route 121",
    roads: [[[17.6, 3], lilycove]],
  },
  "hoenn-safari-zone": {
    at: [19.4, 1.6],
    kind: "spot",
    label: "above",
    name: "Safari Zone",
    roads: [
      [
        [19.4, 3],
        [19.4, 1.6],
      ],
    ],
  },
  "hoenn-route-122": {
    kind: "route",
    name: "Route 122",
    roads: [
      [
        [19, 3],
        [19, 6],
      ],
    ],
  },
  "hoenn-mt-pyre": {
    at: [19, 5.0],
    kind: "spot",
    label: "right",
    name: "Mt. Pyre",
  },
  "hoenn-route-123": {
    kind: "route",
    name: "Route 123",
    roads: [
      [
        [19, 6],
        [13.75, 6],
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
      [lilycove, [23.6, 3], [23.6, 5]],
      [[23.6, 5], mossdeep],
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
    roads: [[mossdeep, [26.32, 3.2]]],
  },
  "hoenn-shoal-cave": {
    at: [26.32, 3.2],
    kind: "spot",
    label: "above",
    name: "Shoal Cave",
  },
  "hoenn-route-126": {
    kind: "route",
    name: "Route 126",
    roads: [[[23.6, 5], sootopolis]],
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
    roads: [[mossdeep, [26.32, 7.6]]],
  },
  "hoenn-route-128": {
    kind: "route",
    name: "Route 128",
    roads: [[[26.32, 7.6], [26.32, 9.2], everGrande]],
  },
  "hoenn-seafloor-cavern": {
    at: [25.36, 8.4],
    kind: "spot",
    label: "below",
    name: "Seafloor Cavern",
    roads: [
      [
        [26.32, 8.4],
        [25.36, 8.4],
      ],
    ],
  },
  "hoenn-ever-grande-city": {
    at: everGrande,
    kind: "town",
    name: "Ever Grande City",
  },
  "hoenn-victory-road": {
    at: [28.24, 7.4],
    kind: "spot",
    label: "above",
    name: "Victory Road",
    roads: [[everGrande, [28.24, 7.4]]],
  },
  "hoenn-route-129": {
    kind: "route",
    name: "Route 129",
    roads: [
      [
        [27.12, 9.2],
        [27.12, 10.4],
        [25.68, 10.4],
      ],
    ],
  },
  "hoenn-route-130": {
    kind: "route",
    name: "Route 130",
    roads: [
      [
        [25.68, 10.4],
        [23.28, 10.4],
      ],
    ],
  },
  "hoenn-mirage-island-generation-iii": {
    at: [24.72, 12.8],
    kind: "spot",
    label: "below",
    name: "Mirage Island (Generation III)",
    roads: [
      [
        [24.72, 10.4],
        [24.72, 12.8],
      ],
    ],
  },
  "hoenn-route-131": {
    kind: "route",
    name: "Route 131",
    roads: [[[23.28, 10.4], pacifidlog]],
  },
  "hoenn-sky-pillar": {
    at: [22, 11.5],
    kind: "spot",
    label: "below",
    name: "Sky Pillar",
    roads: [
      [
        [22, 10.4],
        [22, 11.5],
      ],
    ],
  },
  "hoenn-pacifidlog-town": {
    at: pacifidlog,
    kind: "town",
    label: "above",
    name: "Pacifidlog Town",
  },
  "hoenn-route-132": {
    kind: "route",
    name: "Route 132",
    roads: [[pacifidlog, [17.4, 10.4]]],
  },
  "hoenn-route-133": {
    kind: "route",
    name: "Route 133",
    roads: [
      [
        [17.4, 10.4],
        [14.0, 10.4],
      ],
    ],
  },
  "hoenn-route-134": {
    kind: "route",
    name: "Route 134",
    roads: [[[14.0, 10.4], slateport]],
  },
  "hoenn-sealed-chamber": {
    at: [14.0, 11.7],
    kind: "spot",
    label: "below",
    name: "Sealed Chamber",
    roads: [
      [
        [14.0, 10.4],
        [14.0, 11.7],
      ],
    ],
  },
  "hoenn-southern-island": {
    at: [16.4, 13.6],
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
  land: [...hoenn.land, battleFrontierIsle],
  places: {
    ...places,
    "kanto-altering-cave": {
      at: [8.25, 7.8],
      kind: "spot",
      label: "below",
      name: "Altering Cave",
    },
    "hoenn-mirage-tower": {
      at: [11.88, 1.9],
      kind: "spot",
      label: "above",
      name: "Mirage Tower",
      roads: [
        [
          [10.0, 1.9],
          [11.88, 1.9],
        ],
      ],
    },
    "hoenn-magma-hideout-jagged-pass": {
      inside: "hoenn-mt-chimney",
      kind: "inside",
    },
    "hoenn-desert-underpass": {
      at: [2.38, 0],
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
      at: [26.64, 14.3],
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
