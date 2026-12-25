"use client";

import type { ReactNode } from "react";

import { MilestoneMarker } from "@/modules/mainline/features/plays/shared/components/milestone-marker";
import {
  RegionMap,
  type RegionMapPlaceView,
} from "@/modules/reference/features/maps/components/region-map";

import {
  TipBody,
  TipCard,
  TipHead,
  TipRow,
  TipRows,
} from "@/shared/components/tips/tip-parts";

import {
  isStoryMapTopMilestone,
  type StoryMap as StoryMapModel,
  type StoryMapPlace,
  type StoryMapPlaceEntry,
} from "../../data/story-map-model";
import type { StoryMilestone, StoryPlace, StoryScope } from "../../types";

/* A place's button id on the map, by its location's slug. */
export const getStoryMapPlaceId = (slug: string) => `story-map-${slug}`;

/* A milestone's mark id on the map. */
export const getStoryMapStopId = (milestoneId: number) =>
  `story-map-stop-${milestoneId}`;

const getMarkLabel = (milestone: StoryMilestone, isNext: boolean) =>
  `${milestone.name}, ${
    milestone.isCompleted
      ? "recorded"
      : isNext
        ? "your next objective"
        : "not recorded yet"
  }`;

/* How many different Pokémon are found at a place and inside it. */
const countFound = (drawn: StoryMapPlace, scope: StoryScope) =>
  new Set(
    [drawn.place, ...drawn.inner.map(({ place }) => place)].flatMap((place) =>
      (scope.placePokemon.get(place.id) ?? []).flatMap((group) =>
        group.pokemon.map((pokemon) => pokemon.name),
      ),
    ),
  ).size;

/*
 * A place's tip on the map: its name, how many Pokémon are found there,
 * what happens there and whether you've recorded it, and what is inside.
 */
const StoryMapPlaceTip = ({
  drawn,
  nextMilestoneId,
  scope,
}: {
  drawn: StoryMapPlace;
  nextMilestoneId: number | null;
  scope: StoryScope;
}) => {
  const found = countFound(drawn, scope);

  return (
    <TipCard width="fit">
      <TipHead
        name={drawn.place.name}
        sub={
          found
            ? `${found} Pokémon found here`
            : drawn.walked
              ? "Passed"
              : undefined
        }
      />
      {drawn.milestones.length || drawn.inner.length ? (
        <TipBody>
          <TipRows>
            {drawn.milestones.map((milestone) => (
              <TipRow
                key={milestone.id}
                chip={
                  milestone.isCompleted
                    ? "Recorded"
                    : milestone.id === nextMilestoneId
                      ? "Next"
                      : "Ahead"
                }
                name={milestone.name}
                tone="plain"
              />
            ))}
            {drawn.inner.map(({ place }) => (
              <TipRow
                key={`in-${place.id}`}
                detail="Inside"
                name={place.name}
              />
            ))}
          </TipRows>
        </TipBody>
      ) : null}
    </TipCard>
  );
};

/*
 * Story on its region's map (#109): the same journey as the list, drawn
 * where it happens. A town wears its badge as a mark, and the League its
 * crown. A rival or a boss stays off the drawing: its place's tip names it,
 * and the place's panel and the list open it (a choice or a legendary you
 * may skip is in the list only). The roads and places you've passed are blue, and
 * your partner stands where you are. A road, a town or a cave opens as it
 * does from the list, and so does a mark. The open town shows what is
 * inside it (its tower, its Safari Zone) as small tags that open too.
 */
export const StoryMap = ({
  here,
  onMilestoneSelect,
  onPlaceSelect,
  opensSheet,
  scope,
  selectedMilestoneId,
  selectedPlaceId,
  storyMap,
}: {
  /* Your partner's picture, or a pin: what stands where you are. */
  here: ReactNode;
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

  const places: RegionMapPlaceView[] = storyMap.places.map((drawn) => {
    /* What is inside it shows while it is open. */
    const inner = drawn.slug === selectedSlug ? drawn.inner : [];

    return {
      id: getStoryMapPlaceId(drawn.slug),
      marks: drawn.milestones
        .filter(isStoryMapTopMilestone)
        .map((milestone) => {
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
                size="md"
                state={
                  milestone.isCompleted ? "done" : isNext ? "next" : "todo"
                }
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
      tip: (
        <StoryMapPlaceTip
          drawn={drawn}
          nextMilestoneId={nextMilestoneId}
          scope={scope}
        />
      ),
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
      map={storyMap.map}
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
