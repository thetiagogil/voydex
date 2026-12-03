import { describe, expect, it } from "vitest";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { emptyRuleCheckContext } from "@/modules/mainline/features/plays/shared/data/rule-checks";

import {
  formatTeamRosterSummary,
  getDefaultTeamMember,
  getPastTeamMembers,
  getTeamRosterLayout,
  getTeamRosterSlots,
  getTeamRosterSheetKeys,
  getTeamRosterSummary,
  getTeamRuleBreakers,
} from "./team-roster-model";

const buildMember = (
  id: string,
  rosterState: "active" | "reserve",
  slot: number,
) => {
  return {
    play_pokemon_id: id,
    roster_state_slug: rosterState,
    slot,
  } as MainlinePlayTeamMember;
};

describe("getTeamRosterSlots", () => {
  it("preserves all Active positions and truthful unrecorded gaps", () => {
    const slots = getTeamRosterSlots(
      [buildMember("first", "active", 1), buildMember("third", "active", 3)],
      "active",
    );

    expect(slots.map((slot) => slot.position)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(slots.map((slot) => slot.member?.play_pokemon_id ?? null)).toEqual([
      "first",
      null,
      "third",
      null,
      null,
      null,
    ]);
  });

  it("maps stored Reserve slots 7 through 12 to positions 1 through 6", () => {
    const slots = getTeamRosterSlots(
      [
        buildMember("reserve-first", "reserve", 7),
        buildMember("reserve-last", "reserve", 12),
      ],
      "reserve",
    );

    expect(slots[0]?.position).toBe(1);
    expect(slots[0]?.member?.play_pokemon_id).toBe("reserve-first");
    expect(slots[5]?.position).toBe(6);
    expect(slots[5]?.member?.play_pokemon_id).toBe("reserve-last");
  });
});

describe("getTeamRosterLayout", () => {
  it("keeps the reserve out of sight until the Play has a Pokémon, and adds on the team's first place", () => {
    const layout = getTeamRosterLayout([]);

    expect(layout.active.map((slot) => slot.position)).toEqual([
      1, 2, 3, 4, 5, 6,
    ]);
    expect(layout.addPosition).toBe(1);
    expect(layout.reserve).toBeNull();
  });

  it("adds on the team's first open place, gaps included, and nowhere once it is full", () => {
    expect(
      getTeamRosterLayout([
        buildMember("first", "active", 1),
        buildMember("third", "active", 3),
      ]).addPosition,
    ).toBe(2);
    expect(
      getTeamRosterLayout(
        Array.from({ length: 6 }, (_, index) =>
          buildMember(`active-${index}`, "active", index + 1),
        ),
      ).addPosition,
    ).toBeNull();
  });

  it("shows the reserve as its Pokémon in slot order, with one add card on its first open slot", () => {
    const { reserve } = getTeamRosterLayout([
      buildMember("first", "active", 1),
      buildMember("reserve-third", "reserve", 9),
      buildMember("reserve-first", "reserve", 7),
    ]);

    expect(
      reserve?.filled.map(({ member, position }) => [
        member.play_pokemon_id,
        position,
      ]),
    ).toEqual([
      ["reserve-first", 1],
      ["reserve-third", 3],
    ]);
    expect(reserve?.addPosition).toBe(2);
    /* A Pokémon on the team is enough for the reserve to show, empty. */
    expect(
      getTeamRosterLayout([buildMember("first", "active", 1)]).reserve,
    ).toEqual({ addPosition: 1, filled: [] });
    /* So is one in reserve alone. */
    expect(
      getTeamRosterLayout([buildMember("reserve-first", "reserve", 7)]).reserve
        ?.filled,
    ).toHaveLength(1);
  });

  it("offers no add card for a full reserve", () => {
    expect(
      getTeamRosterLayout(
        Array.from({ length: 6 }, (_, index) =>
          buildMember(`reserve-${index}`, "reserve", index + 7),
        ),
      ).reserve?.addPosition,
    ).toBeNull();
  });
});

describe("getTeamRosterSummary", () => {
  it("counts open slots in the team and the reserve", () => {
    const teamOnly = getTeamRosterSummary([
      buildMember("first", "active", 1),
      buildMember("second", "active", 2),
    ]);
    const withReserve = getTeamRosterSummary([
      ...Array.from({ length: 6 }, (_, index) =>
        buildMember(`active-${index}`, "active", index + 1),
      ),
      buildMember("reserve-first", "reserve", 7),
      buildMember("reserve-third", "reserve", 9),
    ]);

    expect(teamOnly).toEqual({
      activeCount: 2,
      openSlotCount: 10,
      reserveCount: 0,
    });
    expect(formatTeamRosterSummary(teamOnly)).toBe("2 active · 10 open slots");
    expect(formatTeamRosterSummary(withReserve)).toBe(
      "6 active · 2 in reserve · 4 open slots",
    );
  });

  it("says so when the Play has no Pokémon yet", () => {
    expect(formatTeamRosterSummary(getTeamRosterSummary([]))).toBe(
      "No Pokémon yet",
    );
  });
});

describe("getDefaultTeamMember", () => {
  const roster = [
    buildMember("second", "active", 2),
    buildMember("first", "active", 1),
    buildMember("reserve", "reserve", 7),
  ];

  it("opens on the Pokémon the link names", () => {
    expect(getDefaultTeamMember(roster, "reserve")?.play_pokemon_id).toBe(
      "reserve",
    );
  });

  it("falls back to the first by slot for an unknown or missing id", () => {
    expect(getDefaultTeamMember(roster, "gone")?.play_pokemon_id).toBe("first");
    expect(getDefaultTeamMember(roster)?.play_pokemon_id).toBe("first");
  });
});

describe("getTeamRosterSheetKeys", () => {
  it("keeps the editor and the replace picker apart for the same Pokémon", () => {
    const id = "55375abb-2373-bb27-7797-ab75702b5364";
    const keys = getTeamRosterSheetKeys(id, {
      kind: "replace",
      playPokemonId: id,
    });

    expect(keys.editor).not.toBe(keys.picker);
  });

  it("gives the add picker one key whoever is selected", () => {
    expect(getTeamRosterSheetKeys("a", { kind: "add" }).picker).toBe(
      getTeamRosterSheetKeys("b", { kind: "add" }).picker,
    );
  });
});

describe("getTeamRuleBreakers", () => {
  const member = (
    id: string,
    rosterState: "active" | "reserve" | "retired",
    slot: number | null,
    nickname: string | null,
  ) =>
    ({
      form_id: 25,
      is_shiny: false,
      nickname,
      play_pokemon_id: id,
      primaryType: null,
      roster_state_slug: rosterState,
      secondaryType: null,
      slot,
      species_id: 25,
      species_name: "Pikachu",
    }) as MainlinePlayTeamMember;
  const context = {
    ...emptyRuleCheckContext,
    rules: [
      {
        id: "nickname",
        kind: "nickname_everything" as const,
        name: "Nickname everything",
      },
    ],
  };

  it("lists who breaks a rule, the team then the reserve, in slot order, and leaves past Pokémon out", () => {
    const breakers = getTeamRuleBreakers(
      [
        member("reserve", "reserve", 7, null),
        member("second", "active", 2, null),
        member("named", "active", 1, "Sparky"),
        member("retired", "retired", null, null),
      ],
      context,
    );

    expect(breakers.map((breaker) => breaker.playPokemonId)).toEqual([
      "second",
      "reserve",
    ]);
    expect(breakers[0]).toMatchObject({
      name: "Pikachu",
      warnings: [
        {
          key: "second:nickname",
          ruleName: "Nickname everything",
          text: "Pikachu has no nickname.",
        },
      ],
    });
  });

  it("says nothing when the Play checks no rules", () => {
    expect(
      getTeamRuleBreakers(
        [member("second", "active", 2, null)],
        emptyRuleCheckContext,
      ),
    ).toEqual([]);
  });
});

describe("getPastTeamMembers", () => {
  it("lists the ones that left, the latest first, and none still here", () => {
    const left = (id: string, state: "replaced" | "retired") =>
      ({
        play_pokemon_id: id,
        roster_state_slug: state,
        slot: null,
      }) as MainlinePlayTeamMember;

    expect(
      getPastTeamMembers([
        buildMember("lead", "active", 1),
        left("first", "retired"),
        buildMember("bench", "reserve", 7),
        left("second", "replaced"),
      ]).map((member) => member.play_pokemon_id),
    ).toEqual(["second", "first"]);
  });
});
