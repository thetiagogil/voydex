import { describe, expect, it } from "vitest";

import { toTeamShare } from "./plan-team-share";

const build = {
  abilityId: null,
  gender: null,
  heldItemId: null,
  natureId: null,
};
const sharedBuild = {
  ...build,
  ballItemId: null,
  hasGigantamaxFactor: false,
  isShiny: false,
  level: null,
  teraTypeId: null,
};

describe("toTeamShare", () => {
  it("puts each Pokémon in its slot with its moves and build, gaps left open", () => {
    expect(
      toTeamShare(32, [
        {
          ...build,
          abilityId: 65,
          formId: 200,
          gender: "male",
          moveIds: [1, null, 2, null],
          slot: 3,
        },
        { ...build, formId: 100, moveIds: [null, null, null, null], slot: 1 },
      ]),
    ).toEqual({
      gameId: 32,
      slots: [
        {
          build: sharedBuild,
          formId: 100,
          moveIds: [null, null, null, null],
          nickname: null,
        },
        null,
        {
          build: { ...sharedBuild, abilityId: 65, gender: "male" },
          formId: 200,
          moveIds: [1, null, 2, null],
          nickname: null,
        },
        null,
        null,
        null,
      ],
    });
  });
});
