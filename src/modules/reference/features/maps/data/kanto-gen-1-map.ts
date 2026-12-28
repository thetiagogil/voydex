import type { MapPoint, RegionMap } from "../types";
import { kantoLand } from "./kanto-land";

const pallet: MapPoint = [8.3, 10.28];
/* A fifth of a square south of where the land has it, so Route 2 has room for the forest and the cave's mouth. */
const viridian: MapPoint = [8.3, 8.2];
const pewter: MapPoint = [8.3, 5];
const mtMoon: MapPoint = [11.56, 4.52];
const cerulean: MapPoint = [14.8, 4.8];
const saffron: MapPoint = [14.8, 7.1];
const celadon: MapPoint = [12.44, 7.1];
const lavender: MapPoint = [17.52, 7.1];
const vermilion: MapPoint = [14.8, 8.96];
const fuchsia: MapPoint = [12.4, 12];
const cinnabar: MapPoint = [8.3, 13.5];
const indigo: MapPoint = [5, 3.92];
/* The gate west of Viridian City, where Route 22 ends and Route 23 starts. */
const gate: MapPoint = [5, 8.2];
/* Where Rock Tunnel opens, under the corner Route 10 turns south on. */
const rockTunnel: MapPoint = [17.52, 5.12];

/*
 * Kanto of Generation I, as Red, Blue and Yellow walk it, on the land every
 * Kanto shares (`kantoLand`). Towns stand where that land has them, and the
 * places and roads are these games' own: Pewter City sits a little lower
 * than Cerulean City with one step up to Mt. Moon, Indigo Plateau ends a
 * long Route 23, Viridian Forest covers the west half of Route 2 with
 * Diglett's Cave opening beside it, and the Power Plant stands under Rock
 * Tunnel's mouth with the river below it. The ways over the sea to Cinnabar
 * Island are dots, and so is the way down the river to Cerulean Cave.
 */
export const kantoGen1Map: RegionMap = {
  frame: [3.58, 1.12, 20.1625, 14.52],
  /*
   * The mountains stand where the games have them: the range Victory Road
   * runs through, between Route 23 and Route 2, Mt. Moon, and the rock Rock
   * Tunnel runs under. From the north down, so a nearer peak stands in front.
   */
  hills: [
    [6.76, 3, 1],
    [11.6, 3.44, 1.1],
    [7.28, 3.56, 0.8],
    [10.8, 3.8, 0.85],
    [12.4, 3.84, 0.85],
    [6.44, 4, 0.9],
    [7.12, 4.44, 0.85],
    [6.96, 5.64, 0.95],
    [16.92, 5.68, 1],
    [6.4, 6.12, 0.85],
    [16.4, 6.16, 0.8],
    [7.2, 6.24, 0.75],
    [17, 6.44, 0.85],
  ],
  land: kantoLand,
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
    /* The west half of Route 2: the road runs along its east side. */
    "kanto-viridian-forest": {
      at: [8.3, 7.14],
      ground: {
        at: [8.02, 7.14],
        size: [0.9, 0.8],
        trees: [
          [7.76, 7.02],
          [7.88, 7.3],
        ],
      },
      kind: "spot",
      label: "left",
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
      roads: [[pewter, [10.1, 5], [10.1, 4.52], mtMoon]],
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
      at: [13.8, 4.06],
      dots: true,
      kind: "spot",
      label: "above",
      name: "Cerulean Cave",
      roads: [
        [
          [15.04, 3.76],
          [14.84, 3.76],
          [14.84, 4.06],
          [13.8, 4.06],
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
      at: [14.8, 9.76],
      kind: "spot",
      label: "left",
      name: "S.S. Anne",
      roads: [[vermilion, [14.8, 9.76]]],
    },
    "kanto-route-11": {
      kind: "route",
      name: "Route 11",
      roads: [[vermilion, [17.52, 8.96]]],
    },
    /* It runs under the land from Route 11 to Route 2, south of Pewter City. */
    "kanto-digletts-cave": {
      at: [16.36, 8.96],
      doors: [[8.3, 5.96]],
      kind: "spot",
      label: "below",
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
    /* Right under the tunnel's mouth, with the river below it. */
    "kanto-power-plant": {
      at: [17.52, 5.76],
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
     * North of the city, through its gate: the park fills the land up to the
     * bay, and a short path runs into it from the city.
     */
    "kanto-safari-zone": {
      at: [12.4, 10.88],
      ground: {
        at: [12.7, 10.92],
        size: [2.1, 0.94],
        trees: [
          [11.94, 10.72],
          [13.34, 10.7],
          [13.1, 11.14],
        ],
      },
      kind: "spot",
      label: "above",
      name: "Safari Zone",
      roads: [[fuchsia, [12.4, 10.88]]],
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
          [15.5, 10.95],
        ],
      ],
    },
    "kanto-route-14": {
      kind: "route",
      name: "Route 14",
      roads: [
        [
          [15.5, 10.95],
          [15.5, 12],
        ],
      ],
    },
    "kanto-route-15": {
      kind: "route",
      name: "Route 15",
      roads: [[[15.5, 12], fuchsia]],
    },
    "kanto-route-19": {
      dots: true,
      kind: "route",
      name: "Route 19",
      roads: [[fuchsia, [12.4, 13.5]]],
    },
    "kanto-route-20": {
      dots: true,
      kind: "route",
      name: "Route 20",
      roads: [[[12.4, 13.5], cinnabar]],
    },
    "kanto-seafoam-islands": {
      at: [10.2, 13.5],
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
      at: [5, 5],
      kind: "spot",
      label: "right",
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
    [16.3, 9.8],
    [13.8, 12.5],
    [7.44, 9.4],
    [11.8, 10.9],
    [16.4, 2.5],
  ],
  versionGroupSlugs: ["rb", "yellow"],
  waves: [
    [12.6, 9.56],
    [6.6, 12.6],
    [11.2, 14.1],
    [16, 14],
    [19.3, 8.4],
    [4.8, 13],
    [19.2, 2.4],
  ],
};
