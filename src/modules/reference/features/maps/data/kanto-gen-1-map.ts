import type { MapPoint, RegionMap } from "../types";
import { kantoLand, kantoUplands } from "./kanto-land";

/*
 * The games' own map of Kanto is a grid of squares, and every town and road
 * here sits on its square of it: `on(3, 12)` is the fourth square across and
 * the thirteenth down. One square of that map is four fifths of ours.
 */
const on = (column: number, row: number): MapPoint => [
  Math.round((4.475 + column * 0.8) * 1000) / 1000,
  Math.round((1.17 + row * 0.8) * 1000) / 1000,
];

const pallet = on(3, 12);
const viridian = on(3, 9);
const pewter = on(3, 5);
const mtMoon = on(8, 4);
const cerulean = on(13, 4);
const saffron = on(13, 7);
const celadon = on(10, 7);
const lavender = on(17, 7);
const vermilion = on(13, 10);
const fuchsia = on(11, 13);
const cinnabar = on(3, 15);
const indigo = on(1, 4);
/* The gate west of Viridian City, where Route 22 ends and Route 23 starts. */
const gate = on(1, 9);
/* Where Rock Tunnel opens, under the corner Route 10 turns south on. */
const rockTunnel: MapPoint = [18.075, 4.75];
/* Its other mouth, on Route 10's lower part, a tap's width (24px at 45px a square) under the Power Plant. */
const rockTunnelExit: MapPoint = [18.075, 6.02];
/* The west edge of the square the road turns south on: Route 9 ends and Route 10 starts there. */
const routeTen: MapPoint = [17.675, 4.37];

/*
 * Kanto of Generation I, for Red, Blue and Yellow, drawn after the region's
 * in-game map (the Generation III one, the most detailed of the old ones):
 * every town stands on its square of that map and every road runs along its
 * squares, over the land that map draws (`kantoLand`). The places are these
 * games' own. Where that map is too small to show a place, it stands where
 * the games have it: Viridian Forest on Route 2 with Diglett's Cave opening
 * above it, Mt. Moon near the west end of Route 4 and the Power Plant
 * under Rock Tunnel's mouth. A place entered through a city has no mark of
 * its own, as on that map: the S.S. Anne is inside Vermilion City and the
 * Safari Zone inside Fuchsia City. The ways over the sea to Cinnabar Island
 * are dots, and so is the short way west off Route 24 to Cerulean Cave.
 * Every road starts and ends where it does in the games: the square two of
 * them turn on is the ground of the one named in its `corners`.
 */
export const kantoGen1Map: RegionMap = {
  /*
   * A little wider than the in-game map, so the names at its edges fit
   * (Victory Road on the left, Rock Tunnel and the Power Plant on the
   * right, 5px clear each), and no wider: at 45px a square it still fits
   * beside Story's panel without being dragged.
   */
  frame: [3.04, 1.3, 20.24, 15.2],
  /*
   * The peaks stand on the region's high ground, where the in-game map has
   * it: round Mt. Moon, west of Route 23, between Cerulean City and Rock
   * Tunnel, and on the cape east of Fuchsia City. From the north down, so a
   * nearer peak stands in front.
   */
  hills: [
    [8.7, 3.5, 1],
    [9.6, 3.75, 0.9],
    [11.9, 3.75, 0.85],
    [16.1, 5.35, 0.9],
    [17, 5.5, 0.8],
    [11.6, 5.6, 0.8],
    [8.2, 6, 0.85],
    [9.4, 6.1, 0.8],
    [4.55, 6.75, 0.75],
    [14.6, 11.3, 0.7],
  ],
  land: kantoLand,
  uplands: kantoUplands,
  look: "charted",
  name: "Kanto",
  places: {
    "kanto-pallet-town": {
      at: pallet,
      kind: "town",
      label: "above",
      name: "Pallet Town",
    },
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
      label: "above",
      name: "Viridian City",
    },
    "kanto-viridian-gym": { inside: "kanto-viridian-city", kind: "inside" },
    "kanto-route-22": {
      corners: [gate],
      kind: "route",
      name: "Route 22",
      roads: [[viridian, gate]],
    },
    "kanto-route-2": {
      kind: "route",
      name: "Route 2",
      roads: [[viridian, pewter]],
    },
    /* On Route 2, in its upper part: a small patch of wood round its dot stands for it. */
    "kanto-viridian-forest": {
      at: [6.875, 6.75],
      ground: {
        at: [6.875, 6.75],
        size: [0.84, 0.5],
        trees: [],
      },
      kind: "spot",
      label: "right",
      name: "Viridian Forest",
    },
    "kanto-pewter-city": {
      at: pewter,
      kind: "town",
      label: "above",
      name: "Pewter City",
    },
    "kanto-pewter-gym": { inside: "kanto-pewter-city", kind: "inside" },
    "kanto-pewter-museum-of-science": {
      inside: "kanto-pewter-city",
      kind: "inside",
    },
    "kanto-route-3": {
      kind: "route",
      name: "Route 3",
      roads: [[pewter, on(7, 5), on(7, 4)]],
    },
    "kanto-mt-moon": {
      at: mtMoon,
      kind: "spot",
      label: "above",
      name: "Mt. Moon",
    },
    /* Mt. Moon opens on it, a little after its west end. */
    "kanto-route-4": {
      corners: [on(7, 4)],
      kind: "route",
      name: "Route 4",
      roads: [[on(7, 4), cerulean]],
    },
    "kanto-cerulean-city": {
      at: cerulean,
      kind: "town",
      label: "below",
      name: "Cerulean City",
    },
    "kanto-cerulean-gym": { inside: "kanto-cerulean-city", kind: "inside" },
    /* Nugget Bridge, east of the city's middle. */
    "kanto-route-24": {
      corners: [[15.115, 2.77]],
      kind: "route",
      name: "Route 24",
      roads: [
        [
          [15.115, 4.37],
          [15.115, 2.77],
        ],
      ],
    },
    "kanto-route-25": {
      at: [16.475, 2.77],
      kind: "route",
      name: "Route 25",
      roads: [
        [
          [15.115, 2.77],
          [16.475, 2.77],
        ],
      ],
    },
    /* West off Route 24, where the in-game map's inlet meets the road. */
    "kanto-cerulean-cave": {
      at: [14.15, 3.4],
      dots: true,
      kind: "spot",
      label: "left",
      name: "Cerulean Cave",
      roads: [
        [
          [15.115, 3.4],
          [14.15, 3.4],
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
      label: "above",
      name: "Vermilion City",
    },
    "kanto-vermilion-gym": { inside: "kanto-vermilion-city", kind: "inside" },
    /* Docked in the city's harbour, and boarded from it. */
    "kanto-ss-anne": { inside: "kanto-vermilion-city", kind: "inside" },
    "kanto-route-11": {
      kind: "route",
      name: "Route 11",
      roads: [[vermilion, on(17, 10)]],
    },
    /*
     * It runs under the land from Route 2, south of Pewter City, where its
     * name stands, to Route 11, right beside Vermilion City.
     */
    "kanto-digletts-cave": {
      at: [6.875, 6.05],
      doors: [[16.075, 9.17]],
      kind: "spot",
      label: "right",
      name: "Diglett's Cave",
    },
    "kanto-route-9": {
      kind: "route",
      name: "Route 9",
      roads: [[cerulean, routeTen]],
    },
    /* From its corner to the tunnel, and from the tunnel's far mouth to Lavender Town. Its tap is the empty ground on its corner. */
    "kanto-route-10": {
      kind: "route",
      name: "Route 10",
      roads: [
        [routeTen, on(17, 4), rockTunnel],
        [rockTunnelExit, lavender],
      ],
      tapAt: [18.075, 4.1],
    },
    /* You walk through it from one part of Route 10 to the other. */
    "kanto-rock-tunnel": {
      at: rockTunnel,
      doors: [rockTunnelExit],
      dots: true,
      kind: "spot",
      label: "right",
      name: "Rock Tunnel",
      roads: [[rockTunnel, rockTunnelExit]],
    },
    /* Right under the tunnel's mouth. */
    "kanto-power-plant": {
      at: [18.075, 5.42],
      kind: "spot",
      label: "right",
      name: "Power Plant",
    },
    "kanto-lavender-town": {
      at: lavender,
      kind: "town",
      label: "above",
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
    "kanto-saffron-city": {
      at: saffron,
      kind: "town",
      label: "above",
      name: "Saffron City",
    },
    "kanto-saffron-gym": { inside: "kanto-saffron-city", kind: "inside" },
    "kanto-silph-co": { inside: "kanto-saffron-city", kind: "inside" },
    "kanto-fighting-dojo": { inside: "kanto-saffron-city", kind: "inside" },
    "kanto-celadon-city": {
      at: celadon,
      kind: "town",
      label: "above",
      name: "Celadon City",
    },
    "kanto-celadon-gym": { inside: "kanto-celadon-city", kind: "inside" },
    "kanto-celadon-condominiums": {
      inside: "kanto-celadon-city",
      kind: "inside",
    },
    "kanto-rocket-hideout": { inside: "kanto-celadon-city", kind: "inside" },
    "kanto-route-16": {
      corners: [on(6, 7)],
      kind: "route",
      name: "Route 16",
      roads: [[celadon, on(6, 7)]],
    },
    "kanto-route-17": {
      kind: "route",
      name: "Route 17",
      roads: [[on(6, 7), on(6, 13)]],
    },
    "kanto-route-18": {
      corners: [on(6, 13)],
      kind: "route",
      name: "Route 18",
      roads: [[on(6, 13), fuchsia]],
    },
    "kanto-fuchsia-city": {
      at: fuchsia,
      kind: "town",
      label: "above",
      name: "Fuchsia City",
    },
    "kanto-fuchsia-gym": { inside: "kanto-fuchsia-city", kind: "inside" },
    /* Part of the city, through the gate at its north side. */
    "kanto-safari-zone": { inside: "kanto-fuchsia-city", kind: "inside" },
    "kanto-route-12": {
      kind: "route",
      name: "Route 12",
      roads: [[lavender, on(17, 12)]],
    },
    "kanto-route-13": {
      corners: [on(17, 12)],
      kind: "route",
      name: "Route 13",
      roads: [[on(17, 12), on(14, 12)]],
    },
    "kanto-route-14": {
      corners: [on(14, 12), on(14, 13)],
      kind: "route",
      name: "Route 14",
      roads: [[on(14, 12), on(14, 13)]],
    },
    "kanto-route-15": {
      kind: "route",
      name: "Route 15",
      roads: [[on(14, 13), fuchsia]],
    },
    "kanto-route-19": {
      corners: [on(11, 15)],
      dots: true,
      kind: "route",
      name: "Route 19",
      roads: [[fuchsia, on(11, 15)]],
    },
    "kanto-route-20": {
      dots: true,
      kind: "route",
      name: "Route 20",
      roads: [[on(11, 15), cinnabar]],
    },
    "kanto-seafoam-islands": {
      at: [9.8, 13.17],
      kind: "spot",
      label: "above",
      name: "Seafoam Islands",
    },
    "kanto-cinnabar-island": {
      at: cinnabar,
      kind: "town",
      label: "above",
      name: "Cinnabar Island",
    },
    "kanto-cinnabar-gym": { inside: "kanto-cinnabar-island", kind: "inside" },
    "kanto-cinnabar-lab": { inside: "kanto-cinnabar-island", kind: "inside" },
    "kanto-pokemon-mansion": {
      inside: "kanto-cinnabar-island",
      kind: "inside",
    },
    "kanto-route-21": {
      dots: true,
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
      at: [5.275, 5.57],
      kind: "spot",
      label: "left",
      name: "Victory Road",
    },
    "kanto-indigo-plateau": {
      at: indigo,
      kind: "town",
      label: "above",
      league: true,
      name: "Indigo Plateau",
    },
  },
  slug: "kanto-gen-1",
  /* A few trees, so the land is not bare. */
  trees: [
    [11, 7.4],
    [13, 5.6],
    [16.6, 7.9],
    [16.8, 10],
    [6.35, 9.8],
    [17.2, 11.5],
    [17.6, 3.5],
  ],
  versionGroupSlugs: ["rb", "yellow"],
  waves: [
    [11, 9.2],
    [12.2, 9.9],
    [8.6, 11.5],
    [5, 12.8],
    [11.5, 13.9],
    [16.5, 13.6],
    [19.5, 9],
    [19.4, 3.2],
  ],
};
