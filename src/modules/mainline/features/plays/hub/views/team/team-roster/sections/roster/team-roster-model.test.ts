import { describe, expect, it } from "vitest";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { emptyRuleCheckContext } from "@/modules/mainline/features/plays/shared/data/rule-checks";

import {
  formatTeamRosterSummary,
  getDefaultTeamMember,
  getPastTeamMembers,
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

describe("getTeamRosterSummary", () => {
  it("counts open slots in the team and the reserve, which always shows", () => {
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
