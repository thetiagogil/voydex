import type { GameStoryStep } from "@/modules/mainline/public-story-battles";

/*
 * Where things fall on a game's roadmap, as places in its list of stops:
 * when a battle is fought, when a place is first reached, when the story is
 * over and when the game hands over what a way to catch Pokémon needs.
 */
export type PlanBattleRoute = {
  battle: (battle: { battleId: number; milestoneId: number }) => number;
  /* The first visit to a place, at or after a stop; null where the roadmap never goes. */
  firstVisit: (locationId: number, from?: number) => number | null;
  /* When the game hands over what a way needs (Surf, a rod); null where it doesn't say. */
  gear: (waySlug: string) => number | null;
  milestone: (milestoneId: number) => number | null;
  /* The place a battle is fought at, by its location's id. */
  place: (battle: { battleId: number; milestoneId: number }) => number | null;
  /* After the last stop of the game's own main story. */
  storyEnd: number;
};

/*
 * What each way to catch a Pokémon waits for, as the roadmap's text names
 * it where the game hands it over. The later games never name theirs (a
 * ride Pokémon), so there the way counts from the first visit.
 */
const gearNames: Readonly<Record<string, RegExp>> = {
  diving: /\bHM\d+ Dive\b/,
  "fishing-rod": /\bFishing Rod\b/,
  "good-rod": /\bGood Rod\b/,
  "old-rod": /\bOld Rod\b/,
  "poke-radar": /\bPoké Radar\b/,
  "rock-smash": /\b[HT]M\d+ Rock Smash\b/,
  "super-rod": /\bSuper Rod\b/,
  surfing: /\bHM\d+ Surf\b/,
};

export const createPlanBattleRoute = (
  steps: readonly GameStoryStep[],
  /* The game's own version group: its expansions come after its story. */
  versionGroupId: number,
): PlanBattleRoute => {
  const visits = new Map<number, number[]>();
  const milestones = new Map<number, number>();
  const battles = new Map<number, number>();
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
    gear: (waySlug) => {
      const name = gearNames[waySlug];
      const index = name ? steps.findIndex((step) => name.test(step.text)) : -1;

      return index === -1 ? null : index;
    },
    milestone: (milestoneId) => milestones.get(milestoneId) ?? null,
    place: (battle) => steps[getBattleStop(battle)]?.locationId ?? null,
    storyEnd: lastStoryStep + 0.5,
  };
};
