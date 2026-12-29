"use client";

import type { ReactNode } from "react";

import { tourTarget } from "@/config/tour";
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
 * where it happens. Each town is a small picture, the roads and places
 * you've passed are blue, your partner stands where you are and the next
 * badge waits on its town. The
 * Milestones button puts what happens on the map: a badge on its town and
 * the League's crown at full size, a rival or a boss smaller beside them
 * (a choice or a legendary you may skip has no mark). Off, a
 * place's tip still names them. A road, a town or a cave opens as it does
 * from the list, and so does a mark. What is entered through a town (its
 * tower, its Safari Zone) is not on the map: the open town's detail lists it.
 */
export const StoryMap = ({
  here,
  onMilestoneSelect,
  onPlaceSelect,
  opensSheet,
  scope,
  selectedMilestoneId,
  selectedPlaceId,
  stepMilestoneId,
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
  /* The step in the middle of the row under the map: the map moves to it. */
  stepMilestoneId: number | null;
  storyMap: StoryMapModel;
}) => {
  const nextMilestoneId = scope.nextMilestone?.id ?? null;
  /* The drawn place a milestone happens at, one with no mark of its own too. */
  const findSlug = (milestoneId: number | null) => {
    const place = scope.sections
      .flatMap((section) => section.milestones)
      .find((milestone) => milestone.id === milestoneId)?.place;

    return (place && storyMap.slugByPlaceId.get(place.id)) ?? null;
  };
  const selectedSlug =
    (selectedPlaceId === null
      ? findSlug(selectedMilestoneId)
      : storyMap.slugByPlaceId.get(selectedPlaceId)) ?? null;

  /* The next badge waits on its town, so the map says where you are going. */
  const nextBadge = scope.sections
    .flatMap((section) => section.milestones)
    .find((milestone) => milestone.badge && !milestone.isCompleted);
  const nextBadgeSlug = findSlug(nextBadge?.id ?? null);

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
              shape={storyMap.map.look === "charted" ? "block" : "round"}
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
        onPlaceSelect={(slug) => {
          const drawn = bySlug.get(slug);

          if (drawn) {
            onPlaceSelect(drawn.place, drawn.entry);
          }
        }}
        opensSheet={opensSheet}
        places={places}
        selectedSlug={selectedSlug}
        shownSlug={findSlug(stepMilestoneId)}
      />
    </div>
  );
};
