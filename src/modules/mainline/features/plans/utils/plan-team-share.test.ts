import { describe, expect, it } from "vitest";

import { toTeamShare } from "./plan-team-share";

describe("toTeamShare", () => {
  it("puts each Pokémon in its slot with its moves, gaps left open", () => {
    expect(
      toTeamShare(32, [
        { formId: 200, moveIds: [1, null, 2, null], slot: 3 },
        { formId: 100, moveIds: [null, null, null, null], slot: 1 },
      ]),
    ).toEqual({
      gameId: 32,
      slots: [
        { formId: 100, moveIds: [null, null, null, null], nickname: null },
        null,
        { formId: 200, moveIds: [1, null, 2, null], nickname: null },
        null,
        null,
        null,
      ],
    });
  });
});
