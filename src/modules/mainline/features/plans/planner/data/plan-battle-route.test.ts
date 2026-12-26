import { describe, expect, it } from "vitest";

import type {
  GameStoryStep,
  GameStoryUnlock,
} from "@/modules/mainline/public-story-battles";

import { createPlanBattleRoute } from "./plan-battle-route";

const step = (overrides: Partial<GameStoryStep>): GameStoryStep => ({
  battleId: null,
  isStory: false,
  locationId: null,
  milestoneId: null,
  unlocks: [],
  versionGroupId: 1,
  wild: [],
  ...overrides,
});

const unlock = (overrides: Partial<GameStoryUnlock>): GameStoryUnlock => ({
  locationId: null,
  minimumLevel: 1,
  speciesId: null,
  waySlug: null,
  ...overrides,
});

const met = (
  waySlug: string,
  overrides: {
    locationId?: number;
    minimumLevel?: number;
    speciesId?: number;
  } = {},
) => ({ locationId: 10, minimumLevel: 5, speciesId: 1, waySlug, ...overrides });

describe("createPlanBattleRoute", () => {
  const route = createPlanBattleRoute(
    [
      step({ locationId: 10 }),
      step({ battleId: 100, locationId: 11 }),
      step({
        locationId: 10,
        unlocks: [unlock({ waySlug: "surfing" }), unlock({ waySlug: "raid" })],
      }),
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

  it("lets you use a way once the stop that allows it is done", () => {
    expect(route.unlock(met("surfing"))).toBe(2.5);
    expect(route.unlock(met("tall-grass"))).toBeNull();
  });

  it("waits for the last of the stops that a level, place or species needs", () => {
    const { unlock: getUnlock } = createPlanBattleRoute(
      [
        step({ unlocks: [unlock({ waySlug: "raid" })] }),
        step({ unlocks: [unlock({ minimumLevel: 35, waySlug: "raid" })] }),
        step({
          unlocks: [
            unlock({ locationId: 12 }),
            unlock({ locationId: 13, speciesId: 130, waySlug: "raid" }),
          ],
        }),
      ],
      1,
    );

    /* A den's first stars, then the ones a badge brings. */
    expect(getUnlock(met("raid", { minimumLevel: 15 }))).toBe(0.5);
    expect(getUnlock(met("raid", { minimumLevel: 35 }))).toBe(1.5);
    /* A place across water, for every way of meeting Pokémon there. */
    expect(getUnlock(met("tall-grass", { locationId: 12 }))).toBe(2.5);
    /* The one species whose dens there stand on water. */
    expect(getUnlock(met("raid", { locationId: 13, speciesId: 130 }))).toBe(
      2.5,
    );
    expect(getUnlock(met("raid", { locationId: 13 }))).toBe(0.5);
  });

  it("has a legendary from the stop you battle it at, not the first visit", () => {
    const dialga = { level: 70, speciesId: 483 };
    const steps = [
      step({ locationId: 10 }),
      step({ unlocks: [unlock({ locationId: 10 })] }),
      step({ milestoneId: 9, wild: [dialga] }),
    ];
    const at70 = { minimumLevel: 70, speciesId: 483 };

    expect(createPlanBattleRoute(steps, 1).unlock(met("special", at70))).toBe(
      2.5,
    );
    /* The same species met another way, or at another level, isn't that one. */
    expect(createPlanBattleRoute(steps, 1).unlock(met("raid", at70))).toBe(1.5);
    expect(
      createPlanBattleRoute(steps, 1).unlock(
        met("special", { ...at70, minimumLevel: 45 }),
      ),
    ).toBe(1.5);
  });

  it("has a legendary sooner than its stop where the game data says so", () => {
    const { unlock: getUnlock } = createPlanBattleRoute(
      [
        step({ unlocks: [unlock({ locationId: 10, speciesId: 480 })] }),
        step({ wild: [{ level: 50, speciesId: 480 }] }),
      ],
      1,
    );

    expect(
      getUnlock(met("special", { minimumLevel: 50, speciesId: 480 })),
    ).toBe(0.5);
  });

  it("ends the story at the game's own last milestone, not an expansion's", () => {
    expect(route.storyEnd).toBe(3.5);
  });
});
