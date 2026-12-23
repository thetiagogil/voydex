import type { GameStoryStep } from "@/modules/mainline/public-story-battles";

/*
 * Where things fall on a game's roadmap, as places in its list of stops:
 * when a battle is fought, when a place is first reached, when the story is
 * over and when each way to catch Pokémon can first be used.
 */
export type PlanBattleRoute = {
  battle: (battle: { battleId: number; milestoneId: number }) => number;
  /* The first visit to a place, at or after a stop; null where the roadmap never goes. */
  firstVisit: (locationId: number, from?: number) => number | null;
  milestone: (milestoneId: number) => number | null;
  /* The place a battle is fought at, by its location's id. */
  place: (battle: { battleId: number; milestoneId: number }) => number | null;
  /* After the last stop of the game's own main story. */
  storyEnd: number;
  /*
   * When a way of meeting Pokémon can first be used (Surf, a rod, a swarm):
   * after the stop that allows it. Null for one that needs nothing.
   */
  unlock: (waySlug: string) => number | null;
};

export const createPlanBattleRoute = (
  steps: readonly GameStoryStep[],
  /* The game's own version group: its expansions come after its story. */
  versionGroupId: number,
): PlanBattleRoute => {
  const visits = new Map<number, number[]>();
  const milestones = new Map<number, number>();
  const battles = new Map<number, number>();
  const unlocks = new Map<string, number>();
  let lastStoryStep = -1;

  for (const [index, step] of steps.entries()) {
    if (step.locationId !== null) {
      visits.set(step.locationId, [
        ...(visits.get(step.locationId) ?? []),
        index,
      ]);
    }

    if (step.milestoneId !== null && !milestones.has(step.milestoneId)) {
      milestones.set(step.milestoneId, index);
    }

    if (step.battleId !== null && !battles.has(step.battleId)) {
      battles.set(step.battleId, index);
    }

    for (const waySlug of step.unlockedWaySlugs) {
      if (!unlocks.has(waySlug)) unlocks.set(waySlug, index + 0.5);
    }

    if (step.isStory && step.versionGroupId === versionGroupId) {
      lastStoryStep = index;
    }
  }

  /* Every Story battle has a stop: its own, or its milestone's. */
  const getBattleStop: PlanBattleRoute["battle"] = ({
    battleId,
    milestoneId,
  }) => battles.get(battleId) ?? milestones.get(milestoneId) ?? steps.length;

  return {
    battle: getBattleStop,
    firstVisit: (locationId, from = 0) =>
      visits.get(locationId)?.find((index) => index >= from) ?? null,
    milestone: (milestoneId) => milestones.get(milestoneId) ?? null,
    place: (battle) => steps[getBattleStop(battle)]?.locationId ?? null,
    storyEnd: lastStoryStep + 0.5,
    unlock: (waySlug) => unlocks.get(waySlug) ?? null,
  };
};
