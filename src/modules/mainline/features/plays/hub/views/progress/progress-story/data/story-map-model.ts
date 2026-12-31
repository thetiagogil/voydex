import {
  findRegionMap,
  regionMaps,
} from "@/modules/reference/features/maps/data/region-maps";
import {
  getDrawnMapPlace,
  getDrawnMapSlugs,
} from "@/modules/reference/features/maps/data/region-map-drawing";
import type { RegionMap } from "@/modules/reference/features/maps/types";

import type { StoryMilestone, StoryPlace, StoryScope } from "../types";
import type { StoryPlacePokemonGroup } from "./story-place-pokemon";
import { buildStoryRoute, type StoryRouteEntry } from "./story-route-model";

export type StoryMapPlaceEntry = Extract<StoryRouteEntry, { kind: "place" }>;

/*
 * The map knows the big moments (#109): badges, the League and the story's
 * own beats. A choice or a legendary Pokémon you may skip stays in the list.
 */
const offMapTypeSlugs = new Set(["decision", "legendary"]);

/* A place inside a drawn one (a tower in its town) with something to open. */
export type StoryMapInnerPlace = {
  entry: StoryMapPlaceEntry | null;
  /*
   * What it opens when it has no visit and no Pokémon to show: the first big
   * moment that happens there (the S.S. Anne's captain).
   */
  milestone: StoryMilestone | null;
  place: StoryPlace;
};

export type StoryMapPlace = {
  /* The visit the map opens: the next one still ahead, else the last. */
  entry: StoryMapPlaceEntry | null;
  /*
   * The places inside it with a visit, Pokémon or a big moment of their own,
   * in story order. Not a Gym, whose badge already stands on its town.
   */
  inner: StoryMapInnerPlace[];
  /* The big moments that happen there or inside it, in story order. */
  milestones: StoryMilestone[];
  place: StoryPlace;
  /* Its location's slug, which is its key on the map. */
  slug: string;
  /* You've been there: a visit of it is behind you, or a milestone there is recorded. */
  walked: boolean;
};

export type StoryMap = {
  /* Where you are: your next objective's place, else the last one recorded. */
  hereSlug: string | null;
  map: RegionMap;
  /* Each location's own slug, by location id. */
  placeSlugs: ReadonlyMap<number, string>;
  /* Every place of the story the map draws, in story order. */
  places: StoryMapPlace[];
  /*
   * The drawn places each location is entered from, by location id: one, or
   * both routes an Underground Path joins. The first is where it is drawn.
   */
  slugsByPlaceId: ReadonlyMap<number, readonly string[]>;
  /* Every time the route comes to each place, in story order, by location id. */
  visitsByPlaceId: ReadonlyMap<number, StoryMapPlaceEntry[]>;
};

/* One time the story comes to a place, as the place's detail lists it. */
export type StoryPlaceVisit = {
  key: string;
  /* What happens there that time; null where nothing does. */
  note: string | null;
  /* Behind you, the one you come to next, or one after that. */
  state: "later" | "next" | "passed";
};

/*
 * A place the story comes to more than once (Route 1, three times before the
 * first badge), as the map opens it (#702): every visit in order, the next
 * one marked, and the battles of them all. The map stands for the place, not
 * for one of its visits as a row of the list does. Null for a place the
 * story comes to once or not at all, which opens as its one visit.
 */
export const getStoryPlaceVisits = (
  storyMap: StoryMap,
  placeId: number,
): { battleIds: number[]; visits: StoryPlaceVisit[] } | null => {
  const entries = storyMap.visitsByPlaceId.get(placeId) ?? [];
  const next = entries.find((entry) => !entry.reached);

  return entries.length > 1
    ? {
        battleIds: [...new Set(entries.flatMap((entry) => entry.battleIds))],
        visits: entries.map((entry) => ({
          key: entry.key,
          note: entry.note,
          state: entry.reached ? "passed" : entry === next ? "next" : "later",
        })),
      }
    : null;
};

/*
 * What a place opened from the map leads to: the places entered through
 * it (a town's tower, its Safari Zone), or for one of those the drawn place
 * it is entered through: the one you came from (`fromId`) where it has two
 * ways in, else the first. Nothing when the map does not have the place.
 */
export const getStoryMapAccess = (
  storyMap: StoryMap,
  placeId: number,
  fromId: number | null = null,
) => {
  const holders = (storyMap.slugsByPlaceId.get(placeId) ?? []).flatMap(
    (slug) => storyMap.places.find((place) => place.slug === slug) ?? [],
  );
  const holder =
    holders.find((place) => place.place.id === fromId) ?? holders[0];

  if (!holder) {
    return null;
  }

  return holder.place.id === placeId
    ? { inner: holder.inner, within: null }
    : { inner: [], within: holder };
};

/*
 * Whether Story opens on this map until you pick a view: on one drawn for
 * its own generation (the charted look, #690). The maps still to be drawn
 * again stay behind the Map and List switch.
 */
export const isStoryMapFirst = (storyMap: StoryMap | null) =>
  storyMap?.map.look === "charted";

const getPlaceEntries = (scope: StoryScope) =>
  buildStoryRoute(scope)
    .flatMap((block) =>
      block.kind === "route" ? block.entries : block.routes.flat(),
    )
    .filter((entry): entry is StoryMapPlaceEntry => entry.kind === "place");

/* The visit to open: the next one still ahead of you, else the last. */
const pickEntry = (entries: StoryMapPlaceEntry[]) =>
  entries.find((entry) => !entry.reached) ?? entries.at(-1) ?? null;

/*
 * One scope's story on its region's map (#109), or null when no map has
 * every one of its places. Each drawn place gathers what happens there and
 * inside it: its big milestones, whether you've walked it, and the visit
 * its tap opens.
 */
export const buildStoryMap = (
  scope: StoryScope,
  placeSlugs: ReadonlyMap<number, string>,
  maps: readonly RegionMap[] = regionMaps,
): StoryMap | null => {
  const entries = getPlaceEntries(scope);
  const milestones = scope.sections.flatMap((section) => section.milestones);
  /* Every place of the story, in story order: the roadmap's, then a milestone's own. */
  const places = new Map<number, StoryPlace>();

  for (const step of scope.steps) {
    if (step.place) {
      places.set(step.place.id, step.place);
    }
  }

  for (const milestone of milestones) {
    if (milestone.place && !places.has(milestone.place.id)) {
      places.set(milestone.place.id, milestone.place);
    }
  }

  const slugs = [...places.keys()].map((id) => placeSlugs.get(id) ?? "");
  const map = findRegionMap(slugs, maps);

  if (!map) {
    return null;
  }

  const drawn = new Map<string, StoryMapPlace>();
  const slugsByPlaceId = new Map<number, string[]>();
  const entriesByPlaceId = new Map<number, StoryMapPlaceEntry[]>();

  for (const entry of entries) {
    entriesByPlaceId.set(entry.place.id, [
      ...(entriesByPlaceId.get(entry.place.id) ?? []),
      entry,
    ]);
  }

  const hasPokemon = (groups: StoryPlacePokemonGroup[] | undefined) =>
    Boolean(groups?.length);

  /* The big moment a place is opened for; none at a Gym. */
  const findOwnMilestone = (placeId: number) => {
    const own = milestones.filter(
      (milestone) => milestone.place?.id === placeId,
    );

    return own.some((milestone) => milestone.badge)
      ? null
      : (own.find((milestone) => !offMapTypeSlugs.has(milestone.typeSlug)) ??
          null);
  };

  /* Drawn places first, so a place inside one always finds its holder. */
  const ordered = [...places.values()].sort((a, b) => {
    const [aInside, bInside] = [a, b].map(
      (place) => map.places[placeSlugs.get(place.id) ?? ""]?.kind === "inside",
    );

    return Number(aInside) - Number(bInside);
  });

  for (const place of ordered) {
    const slug = placeSlugs.get(place.id) ?? "";
    const found = getDrawnMapPlace(map, slug);

    if (!found) {
      continue;
    }

    const placeEntries = entriesByPlaceId.get(place.id) ?? [];
    const walked = placeEntries.some((entry) => entry.reached);
    const entry = pickEntry(placeEntries);
    const holderSlugs = getDrawnMapSlugs(map, slug);

    slugsByPlaceId.set(place.id, holderSlugs);

    if (found.slug === slug) {
      drawn.set(slug, {
        entry,
        inner: [],
        milestones: [],
        place,
        slug,
        walked,
      });
      continue;
    }

    const opensAsPlace = Boolean(
      entry || hasPokemon(scope.placePokemon.get(place.id)),
    );
    const milestone = opensAsPlace ? null : findOwnMilestone(place.id);

    for (const holderSlug of holderSlugs) {
      const holder = drawn.get(holderSlug);

      if (!holder) {
        continue;
      }

      holder.walked ||= walked;

      if (opensAsPlace || milestone) {
        holder.inner.push({ entry, milestone, place });
      }
    }
  }

  for (const milestone of milestones) {
    const holder = milestone.place
      ? drawn.get(slugsByPlaceId.get(milestone.place.id)?.[0] ?? "")
      : null;

    if (!holder) {
      continue;
    }

    holder.walked ||= milestone.isCompleted;

    if (!offMapTypeSlugs.has(milestone.typeSlug)) {
      holder.milestones.push(milestone);
    }
  }

  const lastRecorded = milestones.findLast(
    (milestone) => milestone.isCompleted && milestone.place,
  );
  const herePlace =
    scope.nextMilestone?.place ??
    lastRecorded?.place ??
    scope.steps.find((step) => step.place)?.place ??
    null;

  /* Story order: the order the roadmap and the milestones first name each place. */
  const order = [...places.keys()];
  const rank = new Map(order.map((id, index) => [id, index]));

  return {
    hereSlug: herePlace
      ? (slugsByPlaceId.get(herePlace.id)?.[0] ?? null)
      : null,
    map,
    placeSlugs,
    places: [...drawn.values()].sort(
      (a, b) => (rank.get(a.place.id) ?? 0) - (rank.get(b.place.id) ?? 0),
    ),
    slugsByPlaceId,
    visitsByPlaceId: entriesByPlaceId,
  };
};
