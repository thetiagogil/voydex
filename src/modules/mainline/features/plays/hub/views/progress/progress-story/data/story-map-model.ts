import {
  findRegionMap,
  regionMaps,
} from "@/modules/reference/features/maps/data/region-maps";
import { getDrawnMapPlace } from "@/modules/reference/features/maps/data/region-map-drawing";
import type { RegionMap } from "@/modules/reference/features/maps/types";

import type { StoryMilestone, StoryPlace, StoryScope } from "../types";
import type { StoryPlacePokemonGroup } from "./story-place-pokemon";
import { buildStoryRoute, type StoryRouteEntry } from "./story-route-model";

export type StoryMapPlaceEntry = Extract<StoryRouteEntry, { kind: "place" }>;

/*
 * The map shows the big moments (#109): badges, the League and the story's
 * own beats. A choice or a legendary Pokémon you may skip stays in the list.
 */
const offMapTypeSlugs = new Set(["decision", "legendary"]);

/* A place inside a drawn one (a tower in its town) with something to open. */
export type StoryMapInnerPlace = {
  entry: StoryMapPlaceEntry | null;
  place: StoryPlace;
};

export type StoryMapPlace = {
  /* The visit the map opens: the next one still ahead, else the last. */
  entry: StoryMapPlaceEntry | null;
  /* The places inside it with a visit or Pokémon of their own, in story order. */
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
  /* Every place of the story the map draws, in story order. */
  places: StoryMapPlace[];
  /* The drawn place each location is found at, by location id. */
  slugByPlaceId: ReadonlyMap<number, string>;
};

/* A badge or the League: the marks the map draws biggest. */
export const isStoryMapTopMilestone = (milestone: StoryMilestone) =>
  milestone.badge !== null || milestone.typeSlug === "champion";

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
  const slugByPlaceId = new Map<number, string>();
  const entriesByPlaceId = new Map<number, StoryMapPlaceEntry[]>();

  for (const entry of entries) {
    entriesByPlaceId.set(entry.place.id, [
      ...(entriesByPlaceId.get(entry.place.id) ?? []),
      entry,
    ]);
  }

  const hasPokemon = (groups: StoryPlacePokemonGroup[] | undefined) =>
    Boolean(groups?.length);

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
    const holder = drawn.get(found.slug);

    slugByPlaceId.set(place.id, found.slug);

    if (found.slug === slug) {
      drawn.set(slug, {
        entry,
        inner: [],
        milestones: [],
        place,
        slug,
        walked,
      });
    } else if (holder) {
      holder.walked ||= walked;

      if (entry || hasPokemon(scope.placePokemon.get(place.id))) {
        holder.inner.push({ entry, place });
      }
    }
  }

  for (const milestone of milestones) {
    const holder = milestone.place
      ? drawn.get(slugByPlaceId.get(milestone.place.id) ?? "")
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
    hereSlug: herePlace ? (slugByPlaceId.get(herePlace.id) ?? null) : null,
    map,
    places: [...drawn.values()].sort(
      (a, b) => (rank.get(a.place.id) ?? 0) - (rank.get(b.place.id) ?? 0),
    ),
    slugByPlaceId,
  };
};

/*
 * The drawn places where one Pokémon is found, by any way (wild, a gift, a
 * trade), each with the names of the places it is found at there: the place
 * itself, or the ones inside it (the Safari Zone in Fuchsia City).
 */
export const getStoryMapPokemonPlaces = (
  storyMap: StoryMap,
  scope: StoryScope,
  formId: number,
): { names: string[]; slug: string }[] => {
  const names = new Map<string, string[]>();
  const nameById = new Map<number, string>();

  for (const drawn of storyMap.places) {
    nameById.set(drawn.place.id, drawn.place.name);

    for (const inner of drawn.inner) {
      nameById.set(inner.place.id, inner.place.name);
    }
  }

  for (const [placeId, groups] of scope.placePokemon) {
    const slug = storyMap.slugByPlaceId.get(placeId);
    const name = nameById.get(placeId);

    if (
      slug &&
      name &&
      groups.some((group) =>
        group.pokemon.some((pokemon) => pokemon.formId === formId),
      )
    ) {
      names.set(slug, [...(names.get(slug) ?? []), name]);
    }
  }

  return storyMap.places
    .filter((drawn) => names.has(drawn.slug))
    .map((drawn) => ({ names: names.get(drawn.slug) ?? [], slug: drawn.slug }));
};
