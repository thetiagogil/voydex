import type { GameStoryStep } from "@/modules/mainline/public-story-battles";

import type { PlanEncounter } from "./plan-battle-joins";

type PlanUnlockedEncounter = Pick<
  PlanEncounter,
  "locationId" | "minimumLevel" | "speciesId" | "waySlug"
>;

/*
 * Where things fall on a game's roadmap, as places in its list of stops:
 * when a battle is fought, when a place is first reached, when the story is
 * over and when each wild Pokémon can first be met or caught.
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
   * When the game lets you have an encounter (you can Surf, a den shows that
   * many stars, a badge lets you catch that level): after the last of the
   * stops it waits for. A legendary waits for the stop you battle it at too,
   * unless one is set for its species. Null for one that needs nothing but
   * being there.
   */
  unlock: (encounter: PlanUnlockedEncounter) => number | null;
};

export const createPlanBattleRoute = (
  steps: readonly GameStoryStep[],
  /* The game's own version group: its expansions come after its story. */
  versionGroupId: number,
): PlanBattleRoute => {
  const visits = new Map<number, number[]>();
  const milestones = new Map<number, number>();
  const battles = new Map<number, number>();
  const wild = steps.flatMap((step, index) =>
    step.wild.map((pokemon) => ({ ...pokemon, at: index + 0.5 })),
  );
  const unlocks = steps.flatMap((step, index) =>
    step.unlocks.map((unlock) => ({ ...unlock, at: index + 0.5 })),
  );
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
    unlock: ({ locationId, minimumLevel, speciesId, waySlug }) => {
      const opened = unlocks.filter(
        (unlock) =>
          (unlock.waySlug === null || unlock.waySlug === waySlug) &&
          (unlock.locationId === null || unlock.locationId === locationId) &&
          (unlock.speciesId === null || unlock.speciesId === speciesId) &&
          unlock.minimumLevel <= minimumLevel,
      );
      const battled =
        waySlug === "special" &&
        !opened.some((unlock) => unlock.speciesId !== null)
          ? wild.find(
              (pokemon) =>
                pokemon.speciesId === speciesId &&
                pokemon.level === minimumLevel,
            )
          : undefined;
      const stops = [...opened, ...(battled ? [battled] : [])];

      return stops.length ? Math.max(...stops.map(({ at }) => at)) : null;
    },
  };
};
