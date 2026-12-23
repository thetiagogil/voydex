import { describe, expect, it } from "vitest";

import type { GameStoryStep } from "@/modules/mainline/public-story-battles";

import { createPlanBattleRoute } from "./plan-battle-route";

const step = (overrides: Partial<GameStoryStep>): GameStoryStep => ({
  battleId: null,
  isStory: false,
  locationId: null,
  milestoneId: null,
  text: "",
  versionGroupId: 1,
  ...overrides,
});

describe("createPlanBattleRoute", () => {
  const route = createPlanBattleRoute(
    [
      step({ locationId: 10 }),
      step({ battleId: 100, locationId: 11 }),
      step({ locationId: 10, text: "Get HM03 Surf from the warden." }),
      step({ isStory: true, locationId: 12, milestoneId: 7 }),
      step({
        isStory: true,
        locationId: 13,
        milestoneId: 8,
        versionGroupId: 2,
      }),
    ],
    1,
  );

  it("places a battle at its own stop, else at its milestone's, else at the end", () => {
    expect(route.battle({ battleId: 100, milestoneId: 7 })).toBe(1);
    expect(route.battle({ battleId: 101, milestoneId: 7 })).toBe(3);
    expect(route.battle({ battleId: 101, milestoneId: 99 })).toBe(5);
    expect(route.place({ battleId: 100, milestoneId: 7 })).toBe(11);
    expect(route.place({ battleId: 101, milestoneId: 99 })).toBeNull();
  });

  it("finds the first visit to a place, or the first from a stop on", () => {
    expect(route.firstVisit(10)).toBe(0);
    expect(route.firstVisit(10, 1)).toBe(2);
    expect(route.firstVisit(99)).toBeNull();
  });

  it("reads when the game hands over what a way needs", () => {
    expect(route.gear("surfing")).toBe(2);
    expect(route.gear("old-rod")).toBeNull();
    expect(route.gear("tall-grass")).toBeNull();
  });

  it("ends the story at the game's own last milestone, not an expansion's", () => {
    expect(route.storyEnd).toBe(3.5);
  });
});
