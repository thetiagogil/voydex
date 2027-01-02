import { splitPlaceName } from "@/modules/reference/features/maps/utils/place-name";

import type { StoryScope } from "../types";
import { countStoryPlaceHandovers } from "./story-place-pokemon";
import type { StoryRouteBlock, StoryRouteEntry } from "./story-route-model";

/* A step of the story: a milestone's stop, or a place on the way to one. */
export type StoryRouteStep = Exclude<StoryRouteEntry, { kind: "sign" }>;
type StoryRoutePlaceStep = Extract<StoryRouteEntry, { kind: "place" }>;

/* Every step of the route once, in the list's order (#725). */
export const getStoryRouteSteps = (
  blocks: readonly StoryRouteBlock[],
): StoryRouteStep[] =>
  blocks
    .flatMap((block) =>
      block.kind === "route" ? block.entries : block.routes.flat(),
    )
    .filter((entry) => entry.kind !== "sign");

/* A step's name as its row and its head say it: a place's without its routes. */
export const getStoryStepName = (step: StoryRouteStep) =>
  step.kind === "stop"
    ? step.milestone.name
    : splitPlaceName(step.place.name).name;

/*
 * Whether a step stays on a list with its places folded (a phone, until All
 * places): every milestone, the places on the way to your next objective,
 * which you tick as you walk, and past those only the places with a battle,
 * a gift or a trade.
 */
export const staysWhenPlacesFold = (
  step: StoryRouteStep,
  scope: StoryScope,
  getBattleCount: (place: StoryRoutePlaceStep) => number,
) => {
  if (step.kind === "stop" || step.toward.id === scope.nextMilestone?.id) {
    return true;
  }

  /* What's given or traded there shows the first time the route comes by. */
  const handovers = step.firstVisit
    ? countStoryPlaceHandovers(scope.placePokemon.get(step.place.id) ?? [])
    : { gifts: 0, trades: 0 };

  return handovers.gifts + handovers.trades + getBattleCount(step) > 0;
};

/*
 * The steps before and after one, by its route key, as the arrows of an open
 * step walk them: in the list's order, places too, over the ones the list
 * folds away (`isShown`). Neither for a key the route does not have.
 */
export const getStoryStepWays = (
  steps: readonly StoryRouteStep[],
  key: string | null,
  isShown: (step: StoryRouteStep) => boolean = () => true,
): { after: StoryRouteStep | null; before: StoryRouteStep | null } => {
  const index = steps.findIndex((step) => step.key === key);

  return index < 0
    ? { after: null, before: null }
    : {
        after: steps.slice(index + 1).find(isShown) ?? null,
        before: steps.slice(0, index).findLast(isShown) ?? null,
      };
};
