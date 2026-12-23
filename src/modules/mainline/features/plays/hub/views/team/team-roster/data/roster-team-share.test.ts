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

const recorded = {
  ability_id: null,
  ball_item_id: null,
  fixed_tera_type_id: null,
  gender: "unknown",
  has_gigantamax_factor: false,
  held_item_id: null,
  is_shiny: false,
  level: null,
  nature_id: null,
  tera_type_id: null,
};

describe("toRosterTeamShare", () => {
  it("shares the active team by place, with all that was recorded", () => {
    expect(
      toRosterTeamShare(5, [
        {
          ...recorded,
          ability_id: 9,
          ball_item_id: 4,
          fixed_tera_type_id: 13,
          form_id: 2500,
          gender: "female",
          is_shiny: true,
          level: 48,
          moves: [move(85, 3), move(98, 1)],
          nickname: "Sparky",
          roster_state_slug: "active",
          slot: 2,
        },
        {
          ...recorded,
          form_id: 600,
          moves: [],
          nickname: null,
          roster_state_slug: "reserve",
          slot: 7,
        },
        {
          ...recorded,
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
        {
          build: {
            abilityId: 9,
            ballItemId: 4,
            gender: "female",
            hasGigantamaxFactor: false,
            heldItemId: null,
            isShiny: true,
            level: 48,
            natureId: null,
            teraTypeId: 13,
          },
          formId: 2500,
          moveIds: [98, null, 85, null],
          nickname: "Sparky",
        },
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
