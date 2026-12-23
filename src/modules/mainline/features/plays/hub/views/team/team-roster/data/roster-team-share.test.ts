import { describe, expect, it } from "vitest";

import { toRosterTeamShare } from "./roster-team-share";

const move = (id: number, slot: number) => ({
  attributes: null,
  id,
  name: `Move ${id}`,
  slot,
  slug: `move-${id}`,
  type: null,
});

describe("toRosterTeamShare", () => {
  it("shares the active team by place, with moves and nicknames", () => {
    expect(
      toRosterTeamShare(5, [
        {
          form_id: 2500,
          moves: [move(85, 3), move(98, 1)],
          nickname: "Sparky",
          roster_state_slug: "active",
          slot: 2,
        },
        {
          form_id: 600,
          moves: [],
          nickname: null,
          roster_state_slug: "reserve",
          slot: 7,
        },
        {
          form_id: 900,
          moves: [],
          nickname: null,
          roster_state_slug: "retired",
          slot: null,
        },
      ]),
    ).toEqual({
      gameId: 5,
      slots: [
        null,
        { formId: 2500, moveIds: [98, null, 85, null], nickname: "Sparky" },
        null,
        null,
        null,
        null,
      ],
    });
  });

  it("has nothing to share while the team is empty", () => {
    expect(toRosterTeamShare(5, [])).toBeNull();
  });
});
