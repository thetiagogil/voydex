import type { RegionMap } from "../types";
import { kantoMap } from "./kanto-map";

/* Every region with a map, in the order the games came out. */
export const regionMaps: readonly RegionMap[] = [kantoMap];

/*
 * The map a story is drawn on: the first that has every one of its places.
 * One place missing (FireRed's Sevii Islands on Kanto's map) and the story
 * gets no map, so it never shows a journey with holes in it.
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
