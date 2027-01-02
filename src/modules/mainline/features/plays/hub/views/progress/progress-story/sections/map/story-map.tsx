"use client";

import type { ReactNode } from "react";

import { tourTarget } from "@/config/tour";
import { MilestoneMarker } from "@/modules/mainline/features/plays/shared/components/milestone-marker";
import {
  RegionMap,
  type RegionMapPlaceView,
} from "@/modules/reference/features/maps/components/region-map";

import {
  type StoryMap as StoryMapModel,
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

/*
 * Story on its region's map (#109): the same journey as the list, drawn
 * where it happens. Each town is a small picture, the roads and places
 * you've passed are blue, your partner stands where you are and the next
 * badge waits on its town. The
 * Milestones button puts what happens on the map: a badge on its town and
 * the League's crown at full size, a rival or a boss smaller beside them
 * (a choice or a legendary you may skip has no mark). A place
 * under the pointer shows its name and nothing more: what happens there is
 * in the list and in its detail. A road, a town or a cave opens as it does
 * from the list, and so does a mark. What is entered through a town (its
 * tower, its Safari Zone) is not on the map: the open town's detail lists it.
 */
export const StoryMap = ({
  here,
  onMilestoneSelect,
  onPlacePoint,
  onPlaceSelect,
  opensSheet,
  pointedSlug = null,
  scope,
  selectedMilestoneId,
  selectedPlaceId,
  shownSlug = null,
  stepMilestoneId,
  storyMap,
}: {
  /* Your partner's picture, or a pin: what stands where you are. */
  here: ReactNode;
  onMilestoneSelect: (milestone: StoryMilestone) => void;
  /* The drawn place under the pointer or the keyboard, for the list beside the map (#702). */
  onPlacePoint?: (slug: string | null) => void;
  /* A place opened from the map, with the visit to show when the route has one. */
  onPlaceSelect: (place: StoryPlace, entry: StoryMapPlaceEntry | null) => void;
  opensSheet: boolean;
  /* The place of the row pointed at in the list beside the map: drawn as the open one. */
  pointedSlug?: string | null;
  scope: StoryScope;
  selectedMilestoneId: number | null;
  /* The open place's location, which may be one inside a drawn place. */
  selectedPlaceId: number | null;
  /* A place asked for from outside the map (See on the map): the map moves to it. */
  shownSlug?: string | null;
  /* The step in the middle of the row under the map: the map moves to it. */
  stepMilestoneId: number | null;
  storyMap: StoryMapModel;
}) => {
  const nextMilestoneId = scope.nextMilestone?.id ?? null;
  /* The place a milestone happens at, one with no mark of its own too. */
  const findSlug = (milestoneId: number | null) => {
    const place = scope.sections
      .flatMap((section) => section.milestones)
      .find((milestone) => milestone.id === milestoneId)?.place;

    return (place && storyMap.placeSlugs.get(place.id)) ?? null;
  };
  const selectedSlug =
    (selectedPlaceId === null
      ? findSlug(selectedMilestoneId)
      : storyMap.placeSlugs.get(selectedPlaceId)) ?? null;

  /* The next badge waits on its town, so the map says where you are going. */
  const nextBadge = scope.sections
    .flatMap((section) => section.milestones)
    .find((milestone) => milestone.badge && !milestone.isCompleted);
  const nextBadgeSlug = nextBadge?.place
    ? storyMap.slugsByPlaceId.get(nextBadge.place.id)?.[0]
    : null;

  const places: RegionMapPlaceView[] = storyMap.places.map((drawn) => {
    return {
      corner:
        nextBadge && nextBadgeSlug === drawn.slug
          ? {
              label: `your next badge, ${nextBadge.name}`,
              node: (
                <MilestoneMarker
                  ahead="art"
                  badge={nextBadge.badge}
                  sequence={nextBadge.sequence}
                  size="sm"
                  state="todo"
                  subject={nextBadge.subject}
                  typeSlug={nextBadge.typeSlug}
                />
              ),
            }
          : undefined,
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
              shape={storyMap.map.look === "charted" ? "disc" : "ring"}
              /* Every mark one size, the small one: a badge reads by its picture, not by being bigger. */
              size="sm"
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
      walked: drawn.walked,
    };
  });
  const bySlug = new Map(storyMap.places.map((place) => [place.slug, place]));

  return (
    <div className="min-w-0" {...tourTarget("story-map")}>
      <RegionMap
        here={
          storyMap.hereSlug
            ? { label: "you are here", node: here, slug: storyMap.hereSlug }
            : null
        }
        label={`${storyMap.map.name} map`}
        map={storyMap.map}
        marksName="Milestones"
        onPlacePoint={onPlacePoint}
        pointedSlug={pointedSlug}
        onPlaceSelect={(slug) => {
          const drawn = bySlug.get(slug);

          if (drawn) {
            onPlaceSelect(drawn.place, drawn.entry);
          }
        }}
        opensSheet={opensSheet}
        places={places}
        selectedSlug={selectedSlug}
        shownSlug={shownSlug ?? findSlug(stepMilestoneId)}
      />
    </div>
  );
};
