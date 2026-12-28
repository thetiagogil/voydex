import type { RegionMap } from "../types";
import { hoennEmeraldMap, hoennMap } from "./hoenn-map";
import { johtoCrystalMap, johtoHgssMap, johtoMap } from "./johto-map";
import { kantoGen1Map } from "./kanto-gen-1-map";
import { kantoLetsGoMap } from "./kanto-map";

/*
 * Every map, in the order its games came out, but for two maps of one
 * region: there the one with fewer places comes first (see `findRegionMap`).
 */
export const regionMaps: readonly RegionMap[] = [
  kantoLetsGoMap,
  kantoGen1Map,
  johtoMap,
  johtoCrystalMap,
  hoennMap,
  hoennEmeraldMap,
  johtoHgssMap,
];

/*
 * The map a story is drawn on: the first that has every one of its places.
 * One place missing (FireRed's Sevii Islands on Kanto's map) and the story
 * gets no map, so it never shows a journey with holes in it. A region's
 * games can each have their own map on the one drawing (Hoenn for Ruby and
 * Sapphire, and for Emerald with its Battle Frontier): the one with fewer
 * places comes first. A game that walks two regions (Gold in Johto, then
 * Kanto) has both on its map, side by side.
 */
export const findRegionMap = (
  placeSlugs: readonly string[],
  maps: readonly RegionMap[] = regionMaps,
): RegionMap | null =>
  placeSlugs.length
    ? (maps.find((map) => placeSlugs.every((slug) => slug in map.places)) ??
      null)
    : null;

/*
 * The map a game is walked on, by its version group's slug: the one that
 * names it, which has every place of the game. Null for a game with no map
 * yet (FireRed, whose Sevii Islands Kanto's map lacks).
 */
export const findVersionGroupRegionMap = (
  versionGroupSlug: string,
  maps: readonly RegionMap[] = regionMaps,
): RegionMap | null =>
  maps.find((map) => map.versionGroupSlugs.includes(versionGroupSlug)) ?? null;

/* Every place a map draws, with its name, in the map's own order. */
export const getRegionMapPlaceNames = (map: RegionMap) =>
  Object.entries(map.places).flatMap(([slug, place]) =>
    place.kind === "inside" ? [] : [{ name: place.name, slug }],
  );
