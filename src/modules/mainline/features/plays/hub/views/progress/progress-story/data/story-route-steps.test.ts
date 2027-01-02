import { describe, expect, it } from "vitest";

import type { StoryMilestone, StoryScope, StorySection } from "../types";
import { buildStoryRoute } from "./story-route-model";
import {
  getStoryRouteSteps,
  getStoryStepName,
  getStoryStepWays,
  staysWhenPlacesFold,
} from "./story-route-steps";

const milestone = (id: number, isCompleted = false): StoryMilestone =>
  ({
    id,
    isCompleted,
    name: `Milestone ${id}`,
    opensAfter: null,
    place: null,
    prerequisites: [],
    sequence: id,
  }) as unknown as StoryMilestone;

const place = (id: number, name = `Place ${id}`) => ({
  battleId: null,
  id: 100 + id,
  milestoneId: null,
  note: null,
  passed: false,
  place: { id, name },
});

const at = (milestoneId: number) => ({
  battleId: null,
  id: 200 + milestoneId,
  milestoneId,
  note: null,
  passed: false,
  place: null,
});

const scopeOf = (
  milestones: StoryMilestone[],
  steps: StoryScope["steps"],
  placePokemon: StoryScope["placePokemon"] = new Map(),
) =>
  ({
    nextMilestone: milestones.find((item) => !item.isCompleted) ?? null,
    placePokemon,
    sections: [
      {
        chapterKind: "main-story",
        id: 1,
        milestones,
        name: "Main Story",
      } as unknown as StorySection,
    ],
    steps,
  }) as unknown as StoryScope;

const scope = scopeOf(
  [milestone(11), milestone(12)],
  [place(1), place(2), at(11), place(3), at(12)],
);
const steps = getStoryRouteSteps(buildStoryRoute(scope));
const keys = (way: ReturnType<typeof getStoryStepWays>) => [
  way.before?.key ?? null,
  way.after?.key ?? null,
];

describe("getStoryRouteSteps", () => {
  it("lists milestones and places in the list's order, with no chapter sign", () => {
    expect(steps.map((step) => step.key)).toEqual([
      "place-101",
      "place-102",
      "stop-11",
      "place-103",
      "stop-12",
    ]);
  });

  it("names a place without its routes", () => {
    const [path] = getStoryRouteSteps(
      buildStoryRoute(
        scopeOf(
          [milestone(11)],
          [place(1, "Underground Path (Routes 7 and 8)"), at(11)],
        ),
      ),
    );

    expect(getStoryStepName(path!)).toBe("Underground Path");
    expect(getStoryStepName(steps[2]!)).toBe("Milestone 11");
  });
});

describe("getStoryStepWays", () => {
  it("goes from a milestone to the places beside it, not to the next milestone", () => {
    expect(keys(getStoryStepWays(steps, "stop-11"))).toEqual([
      "place-102",
      "place-103",
    ]);
  });

  it("goes from a place to the steps beside it", () => {
    expect(keys(getStoryStepWays(steps, "place-102"))).toEqual([
      "place-101",
      "stop-11",
    ]);
  });

  it("has one way at the first step and at the last", () => {
    expect(keys(getStoryStepWays(steps, "place-101"))).toEqual([
      null,
      "place-102",
    ]);
    expect(keys(getStoryStepWays(steps, "stop-12"))).toEqual([
      "place-103",
      null,
    ]);
  });

  it("has no way from what is not a step of the route", () => {
    expect(keys(getStoryStepWays(steps, "map-7"))).toEqual([null, null]);
    expect(keys(getStoryStepWays(steps, null))).toEqual([null, null]);
  });

  it("walks over the steps the list folds away", () => {
    const shown = (step: (typeof steps)[number]) => step.kind === "stop";

    expect(keys(getStoryStepWays(steps, "stop-11", shown))).toEqual([
      null,
      "stop-12",
    ]);
    /* From a folded place too, should one be open. */
    expect(keys(getStoryStepWays(steps, "place-103", shown))).toEqual([
      "stop-11",
      "stop-12",
    ]);
  });
});

describe("staysWhenPlacesFold", () => {
  const noBattles = () => 0;

  it("keeps every milestone and the places on the way to the next objective", () => {
    expect(
      steps.map((step) => staysWhenPlacesFold(step, scope, noBattles)),
    ).toEqual([true, true, true, false, true]);
  });

  it("keeps a later place with a battle", () => {
    expect(
      staysWhenPlacesFold(steps[3]!, scope, (step) =>
        step.key === "place-103" ? 1 : 0,
      ),
    ).toBe(true);
  });
});
