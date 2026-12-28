import type { MapPoint, RegionMap } from "../types";
import { kantoLakes, kantoLand, kantoUplands } from "./kanto-land";

const pallet: MapPoint = [8.3, 10.28];
/* A fifth of a square south of where the land has it: Route 2 is that much longer than Route 1 in the games. */
const viridian: MapPoint = [8.3, 8.2];
const pewter: MapPoint = [8.3, 5];
const mtMoon: MapPoint = [11.56, 4.52];
const cerulean: MapPoint = [14.8, 4.8];
const saffron: MapPoint = [14.8, 7.1];
const celadon: MapPoint = [12.44, 7.1];
const lavender: MapPoint = [17.52, 7.1];
const vermilion: MapPoint = [14.8, 9.4];
const fuchsia: MapPoint = [12.4, 12];
const cinnabar: MapPoint = [8.3, 13.58];
const indigo: MapPoint = [6.6, 3.6];
/* The gate west of Viridian City, where Route 22 ends and Route 23 starts. */
const gate: MapPoint = [6.6, 8.2];
/* Where Rock Tunnel opens, under the corner Route 10 turns south on. */
const rockTunnel: MapPoint = [17.52, 5.16];

/*
 * Kanto of Generation I, as Red, Blue and Yellow walk it, on the land every
 * Kanto shares (`kantoLand`). Towns stand where that land has them, and the
 * places and roads are these games' own, each road as long beside the
 * others as the games walk it: Pewter City sits a little lower than
 * Cerulean City with one step up right before Mt. Moon, a short Route 22
 * leads west from Viridian City to a long Route 23 and Indigo Plateau,
 * Viridian Forest covers the west half of Route 2 with Diglett's Cave
 * opening beside it, and the Power Plant stands under Rock Tunnel's mouth
 * with a pond beside it. The ways over the sea to Cinnabar Island are
 * dots, and so is the way down the river to Cerulean Cave.
 */
export const kantoGen1Map: RegionMap = {
  frame: [4.075, 1.52, 20.1625, 14.52],
  /*
   * The peaks stand on the region's high ground, where the games' own map
   * has it: round Mt. Moon, west of Route 23, between Cerulean City and
   * Rock Tunnel, and on the cape east of the Safari Zone. From the north
   * down, so a nearer peak stands in front.
   */
  hills: [
    [10.6, 3.9, 0.9],
    [11.55, 3.95, 1],
    [5.5, 4.22, 0.7],
    [16.2, 5.6, 1],
    [10.4, 5.7, 0.85],
    [11.6, 5.75, 0.8],
    [15.6, 5.8, 0.8],
    [16.95, 5.95, 0.8],
    [4.9, 6.6, 0.85],
    [5.9, 6.62, 0.75],
    [14.5, 11.45, 0.8],
  ],
  lakes: kantoLakes,
  land: kantoLand,
  uplands: kantoUplands,
  look: "charted",
  name: "Kanto",
  places: {
    "kanto-pallet-town": {
      at: pallet,
      kind: "town",
      label: "right",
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
      label: "right",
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
    /* The west half of Route 2, in its upper part as the games have it: the road runs along its east side. */
    "kanto-viridian-forest": {
      at: [8.3, 6.5],
      ground: {
        at: [8.02, 6.5],
        size: [0.9, 0.8],
        trees: [
          [7.76, 6.38],
          [7.88, 6.66],
        ],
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
      roads: [[pewter, [11.2, 5], [11.2, 4.52], mtMoon]],
    },
    "kanto-mt-moon": {
      at: mtMoon,
      kind: "spot",
      label: "above",
      name: "Mt. Moon",
    },
    /* It comes into Cerulean City level, a little above its middle. */
    "kanto-route-4": {
      kind: "route",
      name: "Route 4",
      roads: [[mtMoon, [14.8, 4.52]]],
    },
    "kanto-cerulean-city": {
      at: cerulean,
      kind: "town",
      label: "below-left",
      name: "Cerulean City",
    },
    "kanto-cerulean-gym": { inside: "kanto-cerulean-city", kind: "inside" },
    /* Nugget Bridge, east of the city's middle. */
    "kanto-route-24": {
      kind: "route",
      name: "Route 24",
      roads: [
        [
          [15.04, 4.8],
          [15.04, 3.3],
        ],
      ],
    },
    "kanto-route-25": {
      at: [17.04, 3.3],
      kind: "route",
      name: "Route 25",
      roads: [
        [
          [15.04, 3.3],
          [17.04, 3.3],
        ],
      ],
    },
    /* From the top of Nugget Bridge down the river on its west side. */
    "kanto-cerulean-cave": {
      at: [13.83, 4.06],
      dots: true,
      kind: "spot",
      label: "above",
      name: "Cerulean Cave",
      roads: [
        [
          [15.04, 3.84],
          [14.82, 3.84],
          [14.82, 4.06],
          [13.83, 4.06],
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
      label: "left",
      name: "Vermilion City",
    },
    "kanto-vermilion-gym": { inside: "kanto-vermilion-city", kind: "inside" },
    /* At the end of the city's pier, just off its shore. */
    "kanto-ss-anne": {
      at: [14.36, 10.24],
      kind: "spot",
      label: "right",
      name: "S.S. Anne",
      roads: [
        [
          [14.36, 9.93],
          [14.36, 10.24],
        ],
      ],
    },
    "kanto-route-11": {
      kind: "route",
      name: "Route 11",
      roads: [[vermilion, [17.52, 9.4]]],
    },
    /*
     * It runs under the land from Route 2, south of Pewter City, where its
     * name stands, to Route 11, right beside Vermilion City.
     */
    "kanto-digletts-cave": {
      at: [8.3, 5.9],
      doors: [[16, 9.4]],
      kind: "spot",
      label: "right",
      name: "Diglett's Cave",
    },
    /* It stops a square short of its corner, which Route 10 takes: the stretch down to Rock Tunnel is too short to tap. */
    "kanto-route-9": {
      kind: "route",
      name: "Route 9",
      roads: [[cerulean, [16.52, 4.8]]],
    },
    "kanto-route-10": {
      kind: "route",
      name: "Route 10",
      roads: [[[16.52, 4.8], [17.52, 4.8], rockTunnel]],
    },
    /* You walk through it to Lavender Town. */
    "kanto-rock-tunnel": {
      at: rockTunnel,
      dots: true,
      kind: "spot",
      label: "right",
      name: "Rock Tunnel",
      roads: [[rockTunnel, lavender]],
    },
    /* Right under the tunnel's mouth, with a pond beside it. */
    "kanto-power-plant": {
      at: [17.52, 5.81],
      kind: "spot",
      label: "right",
      name: "Power Plant",
    },
    "kanto-lavender-town": {
      at: lavender,
      kind: "town",
      label: "right",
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
      label: "below-right",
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
      kind: "route",
      name: "Route 16",
      roads: [[celadon, [10.6, 7.1]]],
    },
    "kanto-route-17": {
      kind: "route",
      name: "Route 17",
      roads: [
        [
          [10.6, 7.1],
          [10.6, 12],
        ],
      ],
    },
    "kanto-route-18": {
      kind: "route",
      name: "Route 18",
      roads: [[[10.6, 12], fuchsia]],
    },
    "kanto-fuchsia-city": {
      at: fuchsia,
      kind: "town",
      label: "below-right",
      name: "Fuchsia City",
    },
    "kanto-fuchsia-gym": { inside: "kanto-fuchsia-city", kind: "inside" },
    /*
     * It is part of the city, through the gate at its north side: a patch
     * of park right above the city's block, a short path between the two.
     */
    "kanto-safari-zone": {
      at: [12.4, 11.08],
      ground: {
        at: [12.4, 11.08],
        size: [0.84, 0.5],
        trees: [],
      },
      kind: "spot",
      label: "above",
      name: "Safari Zone",
      roads: [[fuchsia, [12.4, 11.08]]],
    },
    "kanto-route-12": {
      kind: "route",
      name: "Route 12",
      roads: [[lavender, [17.52, 10.95]]],
    },
    "kanto-route-13": {
      kind: "route",
      name: "Route 13",
      roads: [
        [
          [17.52, 10.95],
          [15.1, 10.95],
        ],
      ],
    },
    "kanto-route-14": {
      kind: "route",
      name: "Route 14",
      roads: [
        [
          [15.1, 10.95],
          [15.1, 12],
        ],
      ],
    },
    "kanto-route-15": {
      kind: "route",
      name: "Route 15",
      roads: [[[15.1, 12], fuchsia]],
    },
    "kanto-route-19": {
      dots: true,
      kind: "route",
      name: "Route 19",
      roads: [[fuchsia, [12.4, 13.58]]],
    },
    "kanto-route-20": {
      dots: true,
      kind: "route",
      name: "Route 20",
      roads: [[[12.4, 13.58], cinnabar]],
    },
    "kanto-seafoam-islands": {
      at: [10.3, 13.58],
      kind: "spot",
      label: "above",
      name: "Seafoam Islands",
    },
    "kanto-cinnabar-island": {
      at: cinnabar,
      kind: "town",
      label: "left",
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
      at: [6.6, 4.8],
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
    [11.2, 6.4],
    [13.2, 6],
    [16.7, 10.4],
    [13.8, 12.5],
    [7.44, 9.4],
    [16.5, 11.7],
    [16.5, 2.7],
  ],
  versionGroupSlugs: ["rb", "yellow"],
  waves: [
    [11.5, 9.7],
    [13, 8.7],
    [6.6, 12.6],
    [11.2, 14.1],
    [16, 14],
    [19.3, 8.4],
    [4.8, 13],
    [19.3, 2.9],
  ],
};
