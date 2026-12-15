import { describe, expect, it } from "vitest";

import { getOverviewStartSteps } from "./start-here";

const newPlay = {
  pokedexMarkCount: 0,
  recordedMilestoneCount: 0,
  teamCount: 0,
  tracksPokedex: true,
  tracksStory: true,
};

describe("getOverviewStartSteps", () => {
  it("offers every way in to a new Play, with its partner or without", () => {
    expect(getOverviewStartSteps(newPlay)).toEqual([
      "add-pokemon",
      "pokedex",
      "story",
    ]);
    expect(
      getOverviewStartSteps({
        ...newPlay,
        recordedMilestoneCount: 1,
        teamCount: 1,
      }),
    ).toEqual(["add-pokemon", "pokedex", "story"]);
  });

  it.each([
    [{ teamCount: 2 }, ["pokedex", "story"]],
    [{ pokedexMarkCount: 1 }, ["add-pokemon", "story"]],
    [{ recordedMilestoneCount: 2 }, ["add-pokemon", "pokedex"]],
  ] as const)("drops a way in once it is done: %o", (done, left) => {
    expect(getOverviewStartSteps({ ...newPlay, ...done })).toEqual(left);
  });

  it("offers only what the Play tracks", () => {
    expect(getOverviewStartSteps({ ...newPlay, tracksStory: false })).toEqual([
      "add-pokemon",
      "pokedex",
    ]);
    expect(getOverviewStartSteps({ ...newPlay, tracksPokedex: false })).toEqual(
      ["add-pokemon", "story"],
    );
  });

  it("never leaves the Pokédex standing alone", () => {
    expect(
      getOverviewStartSteps({
        ...newPlay,
        recordedMilestoneCount: 2,
        teamCount: 2,
      }),
    ).toEqual([]);
    /* A Play that tracks no Story is past its start at its second Pokémon. */
    expect(
      getOverviewStartSteps({ ...newPlay, teamCount: 2, tracksStory: false }),
    ).toEqual([]);
  });

  it("offers nothing to a Play well under way", () => {
    expect(
      getOverviewStartSteps({
        pokedexMarkCount: 40,
        recordedMilestoneCount: 12,
        teamCount: 9,
        tracksPokedex: true,
        tracksStory: true,
      }),
    ).toEqual([]);
  });
});
