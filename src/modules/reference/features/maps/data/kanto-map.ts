import type { MapPoint, RegionMap } from "../types";
import { kantoLand } from "./kanto-land";

const pallet: MapPoint = [3.17, 7.6];
const viridian: MapPoint = [3.17, 5.25];
const pewter: MapPoint = [3.17, 0.9];
const mtMoon: MapPoint = [7.76, -0.2];
const cerulean: MapPoint = [13.17, -0.2];
const saffron: MapPoint = [13.17, 3.0];
const celadon: MapPoint = [9.6, 3.0];
const lavender: MapPoint = [17.2, 3.0];
const vermilion: MapPoint = [13.17, 6.0];
const fuchsia: MapPoint = [11.0, 9.4];
const cinnabar: MapPoint = [3.17, 11.95];
const indigo: MapPoint = [-0.4, -1.35];
/* The gate west of Viridian City, where Route 22 ends and Route 23 starts. */
const gate: MapPoint = [-0.4, 5.25];

/*
 * Kanto, as Red, Blue and Yellow walk it. The land is traced from the
 * region's painted map, and every town, cave and road stands where that
 * painting has it: the mountains run along the north, Viridian Forest lies
 * between Viridian City and Pewter City, and Cycling Road crosses the bay.
 * The roads keep the turns the games' own tiles give them. The Sevii
 * Islands are not on it, so FireRed and LeafGreen get no map yet.
 */
export const kantoMap: RegionMap = {
  frame: [-1.9, -3.7, 20.4, 14.32],
  /* The range from Indigo Plateau past Mt. Moon, and the hills round Rock Tunnel. */
  hills: [
    [1.6, -2.3, 0.8],
    [4.4, -1.6, 1],
    [6.2, -2.5, 0.8],
    [8.0, -2.7, 0.7],
    [9.4, -1.6, 0.9],
    [11.3, -2.4, 0.8],
    [1.1, -0.2, 0.7],
    [-1.2, 2.0, 0.6],
    [15.5, 1.0, 0.9],
    [16.0, 4.5, 0.7],
  ],
  /* The lake Route 23 crosses on the way to Victory Road. */
  lakes: [
    [
      [-1.0, 3.5],
      [-0.75, 3.05],
      [-0.1, 2.95],
      [0.2, 3.45],
      [-0.05, 3.95],
      [-0.7, 4.0],
    ],
  ],
  land: kantoLand,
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
      roads: [[viridian, gate]],
    },
    "kanto-route-2": {
      kind: "route",
      name: "Route 2",
      roads: [[viridian, pewter]],
    },
    "kanto-viridian-forest": {
      at: [3.17, 2.9],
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
      roads: [[pewter, [7.0, 0.9], [7.0, -0.2], mtMoon]],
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
      roads: [[cerulean, [13.17, -2.1]]],
    },
    "kanto-route-25": {
      at: [15.2, -2.1],
      kind: "route",
      name: "Route 25",
      roads: [
        [
          [13.17, -2.1],
          [15.2, -2.1],
        ],
      ],
    },
    "kanto-cerulean-cave": {
      at: [12.0, -0.85],
      kind: "spot",
      label: "above",
      name: "Cerulean Cave",
      roads: [
        [
          [13.17, -0.85],
          [12.0, -0.85],
        ],
      ],
    },
    "kanto-route-5": {
      kind: "route",
      name: "Route 5",
      roads: [[cerulean, saffron]],
    },
    /* The Underground Paths run under their routes, so each is in the one you enter it from. */
    "kanto-underground-path-kanto-routes-5-6": {
      inside: "kanto-route-5",
      kind: "inside",
    },
    "kanto-route-6": {
      kind: "route",
      name: "Route 6",
      roads: [[saffron, vermilion]],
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
      roads: [[vermilion, [17.2, 6.0]]],
    },
    "kanto-digletts-cave": {
      at: [14.3, 6.0],
      kind: "spot",
      label: "above",
      name: "Diglett's Cave",
    },
    "kanto-route-9": {
      kind: "route",
      name: "Route 9",
      roads: [[cerulean, [17.2, -0.2]]],
    },
    "kanto-route-10": {
      kind: "route",
      name: "Route 10",
      roads: [
        [
          [17.2, -0.2],
          [17.2, 0.35],
        ],
        [[17.2, 1.7], lavender],
      ],
    },
    /* Beside the tunnel, on the river that runs down from where Route 10 starts. */
    "kanto-power-plant": {
      at: [17.75, 1.0],
      kind: "spot",
      label: "right",
      name: "Power Plant",
    },
    "kanto-rock-tunnel": {
      kind: "tunnel",
      name: "Rock Tunnel",
      roads: [
        [
          [17.2, 0.35],
          [17.2, 1.7],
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
      roads: [[saffron, lavender]],
    },
    "kanto-underground-path-kanto-routes-7-8": {
      inside: "kanto-route-8",
      kind: "inside",
    },
    "kanto-route-7": {
      kind: "route",
      name: "Route 7",
      roads: [[celadon, saffron]],
    },
    "kanto-saffron-city": { at: saffron, kind: "town", name: "Saffron City" },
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
      roads: [[celadon, [6.12, 3.0]]],
    },
    "kanto-route-17": {
      kind: "route",
      name: "Route 17",
      roads: [
        [
          [6.12, 3.0],
          [6.12, 9.4],
        ],
      ],
    },
    "kanto-route-18": {
      kind: "route",
      name: "Route 18",
      roads: [[[6.12, 9.4], fuchsia]],
    },
    "kanto-fuchsia-city": { at: fuchsia, kind: "town", name: "Fuchsia City" },
    "kanto-fuchsia-gym": { inside: "kanto-fuchsia-city", kind: "inside" },
    /* North of the city, through its gate. */
    "kanto-safari-zone": {
      at: [11.0, 8.25],
      kind: "spot",
      label: "right",
      name: "Safari Zone",
      roads: [[fuchsia, [11.0, 8.25]]],
    },
    "kanto-route-12": {
      kind: "route",
      name: "Route 12",
      roads: [[lavender, [17.2, 8.5]]],
    },
    "kanto-route-13": {
      kind: "route",
      name: "Route 13",
      roads: [
        [
          [17.2, 8.5],
          [14.1, 8.5],
        ],
      ],
    },
    "kanto-route-14": {
      kind: "route",
      name: "Route 14",
      roads: [
        [
          [14.1, 8.5],
          [14.1, 9.4],
        ],
      ],
    },
    "kanto-route-15": {
      kind: "route",
      name: "Route 15",
      roads: [[[14.1, 9.4], fuchsia]],
    },
    "kanto-route-19": {
      kind: "route",
      name: "Route 19",
      roads: [[fuchsia, [11.0, 11.95]]],
    },
    "kanto-route-20": {
      kind: "route",
      name: "Route 20",
      roads: [[[11.0, 11.95], cinnabar]],
    },
    "kanto-seafoam-islands": {
      at: [7.8, 11.95],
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
      roads: [[gate, indigo]],
    },
    "kanto-victory-road": {
      at: [-0.4, 0.5],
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
  /* Viridian Forest on both sides of Route 2, and the woods the painting has. */
  trees: [
    [2.2, 2.1],
    [1.6, 3.0],
    [2.3, 3.8],
    [4.2, 2.6],
    [4.2, 3.5],
    [5.6, 1.9],
    [8.3, 1.6],
    [10.7, 1.0],
    [11.9, 1.9],
    [14.5, 2.2],
    [14.6, 4.6],
    [15.0, 7.0],
    [16.2, 7.5],
    [9.4, 8.3],
    [12.9, 8.85],
    [15.6, 9.5],
    [16.9, -1.1],
    [2.3, 6.5],
    [0.9, 4.3],
    [-1.4, 4.6],
  ],
  versionGroupSlugs: ["rb", "yellow"],
  waves: [
    [8.2, 5.3],
    [10.0, 6.6],
    [7.9, 8.1],
    [4.9, 9.6],
    [0.4, 8.4],
    [-0.9, 10.6],
    [1.0, 12.9],
    [5.6, 13.4],
    [5.5, 10.6],
    [9.2, 13.3],
    [13.7, 12.4],
    [16.8, 11.2],
    [19.4, 6.4],
    [19.3, 9.6],
    [19.4, -2.6],
  ],
};

/*
 * Let's Go has a GO Park where the Safari Zone was, and lacks a few rooms
 * the older games have, so its map draws none of them.
 */
const letsGoLacks = [
  "kanto-celadon-condominiums",
  "kanto-pewter-museum-of-science",
  "kanto-safari-zone",
  "kanto-underground-path-kanto-routes-5-6",
  "kanto-underground-path-kanto-routes-7-8",
];

export const kantoLetsGoMap: RegionMap = {
  ...kantoMap,
  places: Object.fromEntries(
    Object.entries(kantoMap.places).filter(
      ([slug]) => !letsGoLacks.includes(slug),
    ),
  ),
  slug: "kanto-lets-go",
  versionGroupSlugs: ["lgpe"],
};
