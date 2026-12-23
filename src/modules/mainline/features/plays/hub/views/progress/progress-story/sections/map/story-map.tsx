"use client";

import type { ReactNode } from "react";

import { MilestoneMarker } from "@/modules/mainline/features/plays/shared/components/milestone-marker";
import {
  RegionMap,
  type RegionMapPlaceView,
} from "@/modules/reference/features/maps/components/region-map";
import { RemovableChip } from "@/shared/components/labels/removable-chip";

import {
  getStoryMapPokemonPlaces,
  isStoryMapTopMilestone,
  type StoryMap as StoryMapModel,
  type StoryMapPlaceEntry,
} from "../../data/story-map-model";
import type { StoryMilestone, StoryPlace, StoryScope } from "../../types";

/* A place's button id on the map, by its location's slug. */
export const getStoryMapPlaceId = (slug: string) => `story-map-${slug}`;

/* A milestone's mark id on the map. */
export const getStoryMapStopId = (milestoneId: number) =>
  `story-map-stop-${milestoneId}`;

/* The Pokémon whose places the map lights. */
export type StoryMapFind = { formId: number; name: string };

const getMarkLabel = (milestone: StoryMilestone, isNext: boolean) =>
  `${milestone.name}, ${
    milestone.isCompleted
      ? "recorded"
      : isNext
        ? "your next objective"
        : "not recorded yet"
  }`;

/*
 * Story on its region's map (#109): the same journey as the list, drawn
 * where it happens. Each town holds its badges and big story moments as
 * marks (a choice or a legendary you may skip stays in the list), the roads
 * and places you've passed are blue, and your partner stands where you are.
 * A road, a town or a cave opens as it does from the list, and so does a
 * mark. The open town shows what is inside it (its tower, its Safari Zone)
 * as small tags that open too. Picking a Pokémon in a place's detail lights
 * every place it is found (`find`), and the chip on the map's corner puts
 * the lights out.
 */
export const StoryMap = ({
  find,
  here,
  onFindClear,
  onMilestoneSelect,
  onPlaceSelect,
  opensSheet,
  scope,
  selectedMilestoneId,
  selectedPlaceId,
  storyMap,
}: {
  find: StoryMapFind | null;
  /* Your partner's picture, or a pin: what stands where you are. */
  here: ReactNode;
  onFindClear: () => void;
  onMilestoneSelect: (milestone: StoryMilestone) => void;
  /* A place opened from the map, with the visit to show when the route has one. */
  onPlaceSelect: (place: StoryPlace, entry: StoryMapPlaceEntry | null) => void;
  opensSheet: boolean;
  scope: StoryScope;
  selectedMilestoneId: number | null;
  /* The open place's location, which may be one inside a drawn place. */
  selectedPlaceId: number | null;
  storyMap: StoryMapModel;
}) => {
  const nextMilestoneId = scope.nextMilestone?.id ?? null;
  const selectedMilestone =
    selectedMilestoneId === null
      ? null
      : (storyMap.places
          .flatMap((place) => place.milestones)
          .find((milestone) => milestone.id === selectedMilestoneId) ?? null);
  const selectedSlug =
    (selectedPlaceId === null
      ? selectedMilestone?.place
        ? storyMap.slugByPlaceId.get(selectedMilestone.place.id)
        : null
      : storyMap.slugByPlaceId.get(selectedPlaceId)) ?? null;
  const found = find
    ? getStoryMapPokemonPlaces(storyMap, scope, find.formId)
    : [];
  const foundBySlug = new Map(found.map((place) => [place.slug, place.names]));

  const places: RegionMapPlaceView[] = storyMap.places.map((drawn) => {
    const foundNames = foundBySlug.get(drawn.slug);
    /* What is inside it: all of it while it is open, or where the Pokémon is. */
    const inner = foundNames
      ? drawn.inner.filter(({ place }) => foundNames.includes(place.name))
      : !find && drawn.slug === selectedSlug
        ? drawn.inner
        : [];

    return {
      id: getStoryMapPlaceId(drawn.slug),
      marks: drawn.milestones.map((milestone) => {
        const isNext = milestone.id === nextMilestoneId;

        return {
          id: getStoryMapStopId(milestone.id),
          key: String(milestone.id),
          label: getMarkLabel(milestone, isNext),
          node: (
            <MilestoneMarker
              ahead="art"
              badge={milestone.badge}
              sequence={milestone.sequence}
              size={isStoryMapTopMilestone(milestone) ? "md" : "sm"}
              state={milestone.isCompleted ? "done" : isNext ? "next" : "todo"}
              subject={milestone.subject}
              typeSlug={milestone.typeSlug}
            />
          ),
          onSelect: () => onMilestoneSelect(milestone),
          selected: milestone.id === selectedMilestoneId,
        };
      }),
      name: drawn.place.name,
      slug: drawn.slug,
      tags: inner.map(({ entry, place }) => ({
        key: String(place.id),
        label: place.name,
        onSelect: () => onPlaceSelect(place, entry),
      })),
      walked: drawn.walked,
    };
  });
  const bySlug = new Map(storyMap.places.map((place) => [place.slug, place]));

  return (
    <RegionMap
      here={
        storyMap.hereSlug
          ? { label: "you are here", node: here, slug: storyMap.hereSlug }
          : null
      }
      label={`${storyMap.map.name} map`}
      litSlugs={find ? new Set(foundBySlug.keys()) : null}
      map={storyMap.map}
      notice={
        find ? (
          <RemovableChip
            onRemove={onFindClear}
            removeLabel={`Stop showing where ${find.name} is found`}
          >
            <span aria-live="polite">
              Where to find {find.name}{" "}
              <span className="text-ink-3 font-semibold tabular-nums">
                {found.length} {found.length === 1 ? "place" : "places"}
              </span>
            </span>
          </RemovableChip>
        ) : null
      }
      onPlaceSelect={(slug) => {
        const drawn = bySlug.get(slug);

        if (drawn) {
          onPlaceSelect(drawn.place, drawn.entry);
        }
      }}
      opensSheet={opensSheet}
      places={places}
      selectedSlug={selectedSlug}
    />
  );
};
