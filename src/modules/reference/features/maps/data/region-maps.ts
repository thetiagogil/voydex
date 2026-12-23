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
