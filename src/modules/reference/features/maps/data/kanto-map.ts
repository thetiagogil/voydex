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

const pallet: MapPoint = [3.17, 8.24];
const viridian: MapPoint = [3.17, 5.25];
const pewter: MapPoint = [3.17, 1.25];
const mtMoon: MapPoint = [8.2, 0.2];
const cerulean: MapPoint = [13.17, 0.2];
const saffron: MapPoint = [13.17, 3.25];
const celadon: MapPoint = [9.8, 3.25];
const lavender: MapPoint = [17.2, 3.25];
const vermilion: MapPoint = [13.17, 6.22];
const fuchsia: MapPoint = [11.18, 9.23];
const cinnabar: MapPoint = [3.17, 11.2];
const indigo: MapPoint = [-0.15, -0.75];

/* Saffron City's four gates, where its streets end and the routes begin. */
const saffronNorth: MapPoint = [13.17, 1.9];
const saffronSouth: MapPoint = [13.17, 5.0];
const saffronWest: MapPoint = [11.4, 3.25];
const saffronEast: MapPoint = [15.3, 3.25];

/*
 * Kanto, as Red, Blue, Yellow and the Let's Go games walk it. Towns and
 * routes sit on the squares of the game's own region map. A few places off
 * the roads (Cerulean Cave, the Power Plant, Victory Road, Indigo Plateau)
 * are moved a little so their names have room. The Sevii Islands are not
 * on it, so FireRed and LeafGreen get no map yet.
 */
export const kantoMap: RegionMap = {
  frame: [-3.18, -3.54, 21.78, 13.46],
  hills: [
    [5.4, -1.5, 1],
    [6.9, -2.3, 0.8],
    [9.6, -2.2, 0.9],
    [1.6, -1.9, 0.9],
    [-0.9, 3.4, 0.9],
    [15.4, 1.6, 0.9],
    [1.5, 3.3, 0.7],
  ],
  land: [
    [
      [-4, -6],
      [14.1, -6],
      [14.05, -4.2],
      [13.9, -3.2],
      [15.8, -2.7],
      [16.3, -1.7],
      [18.0, -1.3],
      [18.9, -0.4],
      [19.4, 0.8],
      [19.4, 1.9],
      [18.5, 2.7],
      [18.1, 3.5],
      [19.0, 4.2],
      [18.9, 4.9],
      [17.9, 5.2],
      [17.6, 6.0],
      [17.5, 6.85],
      [17.3, 8.4],
      [17.3, 9.4],
      [16.2, 10.1],
      [15.25, 10.45],
      [13.55, 10.45],
      [11.86, 10.65],
      [10.6, 10.45],
      [9.74, 9.93],
      [10.63, 9.4],
      [10.9, 8.0],
      [11.86, 7.5],
      [12.5, 6.65],
      [12.5, 5.2],
      [12.0, 4.4],
      [10.7, 4.3],
      [10.1, 4.8],
      [9.55, 5.35],
      [8.6, 4.6],
      [6.77, 4.1],
      [5.5, 4.45],
      [4.3, 5.2],
      [4.2, 6.0],
      [4.87, 7.4],
      [4.3, 8.35],
      [4.13, 9.2],
      [3.39, 9.7],
      [2.54, 9.6],
      [2.4, 8.55],
      [2.3, 6.9],
      [1.8, 6.45],
      [1.27, 7.7],
      [0.95, 9.4],
      [-0.85, 9.8],
      [-4, 9.9],
    ],
    isle(3.17, 11.3, 1.5, 0.95),
    isle(6.82, 11.25, 1.05, 0.6),
  ],
  name: "Kanto",
  places: {
    "kanto-pallet-town": { at: pallet, kind: "town", name: "Pallet Town" },
    "kanto-professor-oaks-laboratory": {
      inside: "kanto-pallet-town",
      kind: "inside",
    },
    "kanto-route-1": {
      kind: "route",
      name: "Route 1",
      roads: [[pallet, viridian]],
    },
    "kanto-viridian-city": {
      at: viridian,
      kind: "town",
      name: "Viridian City",
    },
    "kanto-viridian-gym": { inside: "kanto-viridian-city", kind: "inside" },
    "kanto-route-22": {
      kind: "route",
      name: "Route 22",
      roads: [[viridian, [-0.15, 5.25]]],
    },
    "kanto-route-2": {
      kind: "route",
      name: "Route 2",
      roads: [[viridian, pewter]],
    },
    "kanto-viridian-forest": {
      at: [3.17, 3.1],
      kind: "spot",
      label: "right",
      name: "Viridian Forest",
    },
    "kanto-pewter-city": { at: pewter, kind: "town", name: "Pewter City" },
    "kanto-pewter-gym": { inside: "kanto-pewter-city", kind: "inside" },
    "kanto-pewter-museum-of-science": {
      inside: "kanto-pewter-city",
      kind: "inside",
    },
    "kanto-route-3": {
      kind: "route",
      name: "Route 3",
      roads: [[pewter, [7.2, 1.25], [7.2, 0.2], mtMoon]],
    },
    "kanto-mt-moon": {
      at: mtMoon,
      kind: "spot",
      label: "above",
      name: "Mt. Moon",
    },
    "kanto-route-4": {
      kind: "route",
      name: "Route 4",
      roads: [[mtMoon, cerulean]],
    },
    "kanto-cerulean-city": {
      at: cerulean,
      kind: "town",
      name: "Cerulean City",
    },
    "kanto-cerulean-gym": { inside: "kanto-cerulean-city", kind: "inside" },
    "kanto-route-24": {
      kind: "route",
      name: "Route 24",
      roads: [[cerulean, [13.17, -1.83]]],
    },
    "kanto-route-25": {
      at: [15.7, -1.83],
      kind: "route",
      name: "Route 25",
      roads: [
        [
          [13.17, -1.83],
          [15.7, -1.83],
        ],
      ],
    },
    "kanto-cerulean-cave": {
      at: [10.9, -1.3],
      kind: "spot",
      label: "above",
      name: "Cerulean Cave",
      roads: [
        [
          [13.17, -1.3],
          [10.9, -1.3],
        ],
      ],
    },
    "kanto-route-5": {
      kind: "route",
      name: "Route 5",
      roads: [[cerulean, saffronNorth]],
      tagAt: saffronNorth,
    },
    "kanto-underground-path-kanto-routes-5-6": {
      kind: "tunnel",
      name: "Underground Path (Kanto Routes 5-6)",
      roads: [[saffronNorth, saffronSouth]],
    },
    "kanto-route-6": {
      kind: "route",
      name: "Route 6",
      roads: [[saffronSouth, vermilion]],
      tagSide: "left",
    },
    "kanto-vermilion-city": {
      at: vermilion,
      kind: "town",
      name: "Vermilion City",
    },
    "kanto-vermilion-gym": { inside: "kanto-vermilion-city", kind: "inside" },
    "kanto-ss-anne": { inside: "kanto-vermilion-city", kind: "inside" },
    "kanto-route-11": {
      kind: "route",
      name: "Route 11",
      roads: [[vermilion, [17.2, 6.22]]],
    },
    "kanto-digletts-cave": {
      at: [15.5, 6.22],
      kind: "spot",
      label: "above",
      name: "Diglett's Cave",
    },
    "kanto-route-9": {
      kind: "route",
      name: "Route 9",
      roads: [[cerulean, [17.2, 0.2]]],
    },
    "kanto-route-10": {
      kind: "route",
      name: "Route 10",
      roads: [
        [
          [17.2, 0.2],
          [17.2, 0.7],
        ],
        [[17.2, 2.3], lavender],
      ],
    },
    "kanto-rock-tunnel": {
      kind: "tunnel",
      name: "Rock Tunnel",
      roads: [
        [
          [17.2, 0.7],
          [17.2, 2.3],
        ],
      ],
    },
    "kanto-power-plant": {
      at: [18.6, 1.35],
      kind: "spot",
      name: "Power Plant",
      roads: [
        [
          [17.2, 1.35],
          [18.6, 1.35],
        ],
      ],
    },
    "kanto-lavender-town": {
      at: lavender,
      kind: "town",
      name: "Lavender Town",
    },
    "kanto-pokemon-tower": { inside: "kanto-lavender-town", kind: "inside" },
    "kanto-route-8": {
      kind: "route",
      name: "Route 8",
      roads: [[saffronEast, lavender]],
    },
    "kanto-underground-path-kanto-routes-7-8": {
      kind: "tunnel",
      name: "Underground Path (Kanto Routes 7-8)",
      roads: [[saffronWest, saffronEast]],
    },
    "kanto-route-7": {
      kind: "route",
      name: "Route 7",
      roads: [[celadon, saffronWest]],
    },
    "kanto-saffron-city": {
      at: saffron,
      kind: "town",
      name: "Saffron City",
      roads: [
        [saffronNorth, saffronSouth],
        [saffronWest, saffronEast],
      ],
    },
    "kanto-saffron-gym": { inside: "kanto-saffron-city", kind: "inside" },
    "kanto-silph-co": { inside: "kanto-saffron-city", kind: "inside" },
    "kanto-fighting-dojo": { inside: "kanto-saffron-city", kind: "inside" },
    "kanto-celadon-city": { at: celadon, kind: "town", name: "Celadon City" },
    "kanto-celadon-gym": { inside: "kanto-celadon-city", kind: "inside" },
    "kanto-celadon-condominiums": {
      inside: "kanto-celadon-city",
      kind: "inside",
    },
    "kanto-rocket-hideout": { inside: "kanto-celadon-city", kind: "inside" },
    "kanto-route-16": {
      kind: "route",
      name: "Route 16",
      roads: [[celadon, [6.25, 3.25]]],
    },
    "kanto-route-17": {
      kind: "route",
      name: "Route 17",
      roads: [
        [
          [6.25, 3.25],
          [6.25, 9.23],
        ],
      ],
    },
    "kanto-route-18": {
      kind: "route",
      name: "Route 18",
      roads: [[[6.25, 9.23], fuchsia]],
    },
    "kanto-fuchsia-city": { at: fuchsia, kind: "town", name: "Fuchsia City" },
    "kanto-fuchsia-gym": { inside: "kanto-fuchsia-city", kind: "inside" },
    "kanto-safari-zone": { inside: "kanto-fuchsia-city", kind: "inside" },
    "kanto-route-12": {
      kind: "route",
      name: "Route 12",
      roads: [[lavender, [17.2, 7.95]]],
    },
    "kanto-route-13": {
      kind: "route",
      name: "Route 13",
      roads: [
        [
          [17.2, 7.95],
          [14.2, 7.95],
        ],
      ],
    },
    "kanto-route-14": {
      kind: "route",
      name: "Route 14",
      roads: [
        [
          [14.2, 7.95],
          [14.2, 9.23],
        ],
      ],
    },
    "kanto-route-15": {
      kind: "route",
      name: "Route 15",
      roads: [[[14.2, 9.23], fuchsia]],
    },
    "kanto-route-19": {
      kind: "route",
      name: "Route 19",
      roads: [[fuchsia, [11.18, 11.2]]],
    },
    "kanto-route-20": {
      kind: "route",
      name: "Route 20",
      roads: [[[11.18, 11.2], cinnabar]],
    },
    "kanto-seafoam-islands": {
      at: [6.82, 11.2],
      kind: "spot",
      label: "above",
      name: "Seafoam Islands",
    },
    "kanto-cinnabar-island": {
      at: cinnabar,
      kind: "town",
      name: "Cinnabar Island",
    },
    "kanto-cinnabar-gym": { inside: "kanto-cinnabar-island", kind: "inside" },
    "kanto-cinnabar-lab": { inside: "kanto-cinnabar-island", kind: "inside" },
    "kanto-pokemon-mansion": {
      inside: "kanto-cinnabar-island",
      kind: "inside",
    },
    "kanto-route-21": {
      kind: "route",
      name: "Route 21",
      roads: [[cinnabar, pallet]],
    },
    "kanto-route-23": {
      kind: "route",
      name: "Route 23",
      roads: [[[-0.15, 5.25], indigo]],
    },
    "kanto-victory-road": {
      at: [-0.15, 0.4],
      kind: "spot",
      label: "right",
      name: "Victory Road",
    },
    "kanto-indigo-plateau": {
      at: indigo,
      kind: "town",
      label: "above",
      name: "Indigo Plateau",
    },
  },
  slug: "kanto",
  trees: [
    [2.2, 2.9],
    [2.1, 3.9],
    [4.2, 3.0],
    [4.3, 4.0],
    [15.4, 7.1],
    [15.7, 9.0],
    [12.7, 8.5],
    [8.4, 2.2],
    [10.9, 1.6],
    [15.2, 4.8],
    [1.4, 0.2],
  ],
  versionGroupSlugs: ["rb", "yellow", "lgpe"],
  waves: [
    [8.6, 6.4],
    [9.2, 8.0],
    [8.0, 10.3],
    [14.6, 11.6],
    [18.9, 7.5],
    [17.6, -2.3],
    [0.6, 11.3],
    [19.2, 10.6],
    [5.2, 6.9],
    [1.7, 8.4],
  ],
};
