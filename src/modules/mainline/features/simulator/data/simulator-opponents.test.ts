import { describe, expect, it } from "vitest";

import {
  matchesTeamQuery,
  toOpponentTeams,
  type OpponentBattleRow,
  type OpponentMemberRow,
} from "./simulator-opponents";

const battle = (
  battleId: number,
  fields: Partial<OpponentBattleRow> = {},
): OpponentBattleRow => ({
  battleId,
  gameId: null,
  milestoneName: "Boulder Badge",
  opponentName: "Brock",
  role: "gym_leader",
  ...fields,
});

const member = (
  battleId: number,
  slot: number,
  fields: Partial<OpponentMemberRow> = {},
): OpponentMemberRow => ({
  battleId,
  choiceLabel: null,
  dynamaxes: false,
  formId: slot,
  formName: `Pokémon ${slot}`,
  gameId: null,
  heldItemId: null,
  id: battleId * 10 + slot,
  imageUrl: null,
  isBoss: false,
  isLegendary: false,
  level: 10 + slot,
  moveIds: [1, null, null, null],
  slot,
  speciesId: slot,
  teamKey: "::",
  teraTypeId: null,
  variantLabel: null,
  ...fields,
});

const toTeams = (
  battles: OpponentBattleRow[],
  members: OpponentMemberRow[],
  isRealTime = false,
) => toOpponentTeams({ battles, gameId: 1, isRealTime, members });

describe("toOpponentTeams", () => {
  it("gives each battle's team in slot order, with how its trainer plays", () => {
    const [brock] = toTeams([battle(1)], [member(1, 2), member(1, 1)]);

    expect(brock.name).toBe("Brock");
    expect(brock.detail).toContain("Boulder Badge");
    expect(brock.members.map(({ pokemon }) => pokemon.level)).toEqual([11, 12]);
    expect(brock.members[0].pokemon.opponent).toMatchObject({ memberId: 11 });
  });

  it("keeps a rival's team for each starter apart, and says which", () => {
    const teams = toTeams(
      [battle(1, { opponentName: "Blue", role: "rival" })],
      [
        member(1, 1, { choiceLabel: "Charmander", teamKey: ":a:" }),
        member(1, 1, { choiceLabel: "Squirtle", teamKey: ":b:" }),
      ],
    );

    expect(teams.map((team) => team.detail.split(", ").at(-1))).toEqual([
      "you chose Charmander",
      "you chose Squirtle",
    ]);
  });

  it("leaves out what only the other version has", () => {
    expect(
      toTeams(
        [battle(1), battle(2, { gameId: 2 })],
        [member(1, 1), member(1, 1, { gameId: 2 }), member(2, 1)],
      ).map((team) => [team.key, team.members.length]),
    ).toEqual([["1:::", 1]]);
  });

  it("leaves out a Z-A boss whose strength isn't known, never its trainers", () => {
    const zygarde = battle(1, { opponentName: "Zygarde", role: "boss" });
    const lone = member(1, 1, { formName: "Zygarde", isLegendary: true });

    expect(toTeams([zygarde], [lone], true)).toEqual([]);
    expect(toTeams([zygarde], [{ ...lone, isBoss: true }], true)).toHaveLength(
      1,
    );
    expect(toTeams([zygarde], [lone])).toHaveLength(1);
    expect(
      toTeams([battle(2, { opponentName: "Emma" })], [member(2, 1)], true),
    ).toHaveLength(1);
  });
});

describe("matchesTeamQuery", () => {
  const [brock] = toTeams([battle(1)], [member(1, 1, { formName: "Onix" })]);

  it("finds a team by its trainer, its badge or a Pokémon on it", () => {
    expect(matchesTeamQuery(brock, "brock boulder")).toBe(true);
    expect(matchesTeamQuery(brock, "ONIX")).toBe(true);
    expect(matchesTeamQuery(brock, "misty")).toBe(false);
  });
});
