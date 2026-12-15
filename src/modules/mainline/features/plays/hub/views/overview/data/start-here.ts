/* The ways in a Play can still offer under "Start here", in their order. */
export type OverviewStartStep = "add-pokemon" | "pokedex" | "story";

/*
 * What "Start here" still offers a Play that is getting going. Each way in
 * leaves once it is done: adding a Pokémon when the team has a second one,
 * the Pokédex at its first mark, and catching Story up once a second
 * milestone is recorded (the first is the partner). A Play offers only what
 * it tracks. The Pokédex never stands alone: a Play with a team and a story
 * under way is past its start, so nothing is offered.
 */
export const getOverviewStartSteps = ({
  pokedexMarkCount,
  recordedMilestoneCount,
  teamCount,
  tracksPokedex,
  tracksStory,
}: {
  /* Species marked seen or caught. */
  pokedexMarkCount: number;
  recordedMilestoneCount: number;
  /* The team and the reserve together. */
  teamCount: number;
  tracksPokedex: boolean;
  tracksStory: boolean;
}): OverviewStartStep[] => {
  const steps: OverviewStartStep[] = [];

  if (teamCount < 2) {
    steps.push("add-pokemon");
  }

  if (tracksPokedex && pokedexMarkCount === 0) {
    steps.push("pokedex");
  }

  if (tracksStory && recordedMilestoneCount < 2) {
    steps.push("story");
  }

  return steps.some((step) => step !== "pokedex") ? steps : [];
};
