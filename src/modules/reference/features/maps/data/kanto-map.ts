import type { MapPoint, RegionMap, RegionMapDrawing } from "../types";
import { kantoJohtoCoast, toKantoSquare } from "./kanto-johto-coast";

const pallet: MapPoint = [3.17, 8.24];
const viridian: MapPoint = [3.17, 5.25];
const pewter: MapPoint = [3.17, 1.25];
const mtMoon: MapPoint = [8.2, 0.2];
const cerulean: MapPoint = [13.17, 0.2];
const saffron: MapPoint = [13.17, 3.25];
const celadon: MapPoint = [10.1, 3.25];
const lavender: MapPoint = [17.2, 3.25];
const vermilion: MapPoint = [13.17, 6.22];
const fuchsia: MapPoint = [11.18, 9.23];
const cinnabar: MapPoint = [3.17, 11.2];
const indigo: MapPoint = [-0.15, -0.1];

/*
 * Kanto as the first maps drew it, for the games whose own generation's
 * Kanto is still to come: the Let's Go games, and the Johto games' Kanto. Towns and
 * routes sit on the squares of the game's own region map, and the coast is
 * traced from it, at its real proportions. Cerulean Cave stands off its
 * road, as it does in the games. The Sevii Islands are not on it, so
 * FireRed and LeafGreen get no map yet.
 */
export const kantoDrawing: RegionMapDrawing = {
  frame: [-1.9, -3.7, 20.4, 14.32],
  hills: [
    [5.4, -1.5, 1],
    [6.9, -2.3, 0.8],
    [9.6, -2.2, 0.9],
    [1.6, -1.9, 0.9],
    [15.4, 1.6, 0.9],
    [1.5, 3.3, 0.7],
  ],
  land: kantoJohtoCoast.map((coast) => coast.map(toKantoSquare)),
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
      roads: [[cerulean, saffron]],
    },
    /* Each Underground Path joins two routes, with a way in on both. */
    "kanto-underground-path-kanto-routes-5-6": {
      alsoInside: "kanto-route-6",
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
      roads: [[vermilion, [17.2, 6.22]]],
    },
    "kanto-digletts-cave": {
      at: [14.3, 6.22],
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
          [17.2, 1.6],
        ],
        [[17.2, 2.6], lavender],
      ],
    },
    /* On Route 10, before the tunnel: the regions' map marks it there. */
    "kanto-power-plant": {
      at: [17.2, 1.1],
      kind: "spot",
      label: "right",
      name: "Power Plant",
    },
    "kanto-rock-tunnel": {
      kind: "tunnel",
      name: "Rock Tunnel",
      roads: [
        [
          [17.2, 1.6],
          [17.2, 2.6],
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
      alsoInside: "kanto-route-7",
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
      at: [-0.15, 1.0],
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
  waves: [
    [7.1, 5.7],
    [8.6, 7.5],
    [5.1, 9.7],
    [7.9, 13.3],
    [11.9, 12.1],
    [16.3, 12.1],
    [19.1, 9.7],
    [19.1, 6.1],
    [19.1, -2.7],
    [-0.9, 13.3],
    [3.9, 13.3],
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
  ...kantoDrawing,
  places: Object.fromEntries(
    Object.entries(kantoDrawing.places).filter(
      ([slug]) => !letsGoLacks.includes(slug),
    ),
  ),
  slug: "kanto-lets-go",
  versionGroupSlugs: ["lgpe"],
};
