import { formatMilestoneRange } from "@/modules/mainline/features/plays/shared/data/play-milestones";

import type { StoryRouteBlock, StoryRouteEntry } from "./story-route-model";

type StoryRoutePlaceEntry = Extract<StoryRouteEntry, { kind: "place" }>;

/* A place on the route that a tick is saved for. */
export type StoryPassedPlace = { name: string; stepId: number };

/*
 * What one tap on a place's tick passes (#725): that place and every place
 * before it on the route that isn't passed yet, in route order, never a
 * milestone. A place already walked (ticked, or before a recorded
 * milestone) is left as it is, so Undo takes back exactly what the tap
 * added. A battle's own stop has no tick. None when the place isn't on the
 * route or is passed already.
 */
export const getStoryPlacesToPass = (
  blocks: readonly StoryRouteBlock[],
  key: string,
): StoryPassedPlace[] => {
  const entries = blocks.flatMap((block) =>
    block.kind === "route" ? block.entries : block.routes.flat(),
  );
  const index = entries.findIndex((entry) => entry.key === key);
  const tapped = entries[index];

  if (tapped?.kind !== "place" || tapped.stepId === null || tapped.reached) {
    return [];
  }

  return entries
    .slice(0, index + 1)
    .filter(
      (entry): entry is StoryRoutePlaceEntry =>
        entry.kind === "place" && entry.stepId !== null && !entry.reached,
    )
    .map((entry) => ({
      name: entry.place.name,
      stepId: entry.stepId as number,
    }));
};

/* "Mt. Moon and the 5 before it", the last place naming what one tap changed. */
export const formatStoryPassedPlaces = (
  places: readonly StoryPassedPlace[],
) => {
  const last = places.at(-1);

  if (!last) {
    return "";
  }

  return places.length > 1
    ? `${last.name} and ${formatMilestoneRange(places.length - 1, "before")}`
    : last.name;
};

/* Place steps shown passed (true) or not (false) while the page's own read catches up. */
export type StoryPassedOverrides = ReadonlyMap<number, boolean>;

/* The passed steps as the page should show them once a tick is saved. */
export const applyStoryPassedOverrides = (
  passedStepIds: readonly number[],
  overrides: StoryPassedOverrides,
): number[] => {
  if (!overrides.size) {
    return [...passedStepIds];
  }

  const passed = new Set(passedStepIds);

  for (const [stepId, isPassed] of overrides) {
    if (isPassed) {
      passed.add(stepId);
    } else {
      passed.delete(stepId);
    }
  }

  return [...passed];
};

/* The overrides fresh data doesn't show yet, so a later save outlives an earlier redraw. */
export const keepPendingPassedOverrides = (
  passedStepIds: readonly number[],
  overrides: StoryPassedOverrides,
): StoryPassedOverrides => {
  const passed = new Set(passedStepIds);

  return new Map(
    [...overrides].filter(
      ([stepId, isPassed]) => passed.has(stepId) !== isPassed,
    ),
  );
};
