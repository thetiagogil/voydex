"use client";

import { useEffect, useState } from "react";

import { landedMs } from "@/shared/utils/landing";

import type { StoryMap } from "../data/story-map-model";

/*
 * Story's list and the map beside it light each other (#702): a row pointed
 * at names its place, drawn on the map as the open one, and a place under
 * the pointer on the map brings its rows forward in the list. The two are
 * kept apart, so neither answers its own echo. The row you come back to
 * from its step is landed on: the quick blue ring of every landing
 * (`landed-ring-own`), so the eye finds it.
 *
 * Null when the list isn't beside the map.
 */
export const useStoryMapPointing = ({
  active,
  isStepOpen,
  storyMap,
}: {
  active: boolean;
  /* A step stands in the list's place: no row is under the pointer. */
  isStepOpen: boolean;
  /* Where each of the route's places is on the map. */
  storyMap: Pick<StoryMap, "placeSlugs" | "slugsByPlaceId"> | null;
}) => {
  const [listSlug, setListSlug] = useState<string | null>(null);
  const [mapSlug, setMapSlug] = useState<string | null>(null);
  const [landedKey, setLandedKey] = useState<string | null>(null);

  useEffect(() => {
    if (landedKey === null) {
      return;
    }

    const timer = window.setTimeout(() => setLandedKey(null), landedMs);

    return () => window.clearTimeout(timer);
  }, [landedKey]);

  if (!active || !storyMap) {
    return null;
  }

  return {
    /*
     * For the list: the row just landed on, which rows are lit, and what a
     * row says when pointed at.
     */
    list: {
      isLanded: (key: string) => key === landedKey,
      isLit: (placeId: number | null) =>
        mapSlug !== null &&
        placeId !== null &&
        Boolean(storyMap.slugsByPlaceId.get(placeId)?.includes(mapSlug)),
      onPoint: (placeId: number | null) =>
        setListSlug(
          placeId === null ? null : (storyMap.placeSlugs.get(placeId) ?? null),
        ),
    },
    /* For the map: the place to draw as pointed at, and what it says back. */
    map: {
      onPlacePoint: setMapSlug,
      pointedSlug: isStepOpen ? null : listSlug,
    },
    /* Back to the list from a step: its row is landed on, and nothing is pointed at yet. */
    showLanded: (key: string | null) => {
      setLandedKey(key);
      setListSlug(null);
      setMapSlug(null);
    },
  };
};
