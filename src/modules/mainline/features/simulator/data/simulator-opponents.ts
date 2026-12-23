import {
  battleKinds,
  getTheirPicker,
} from "@/modules/mainline/public-simulator-sources";

import type { SimulatorPokemon, SimulatorSourceTeam } from "../types";
import { newSimulatorPokemon } from "./simulator-setup";

/* A battle of the game, in the story's order. */
export type OpponentBattleRow = {
  battleId: number;
  /* Null in every version, or the one that has it. */
  gameId: number | null;
  milestoneName: string;
  opponentName: string;
  role: string;
};

/* One Pokémon of a team in a battle, in its slot. */
export type OpponentMemberRow = {
  battleId: number;
  choiceLabel: string | null;
  dynamaxes: boolean;
  formId: number;
  formName: string;
  gameId: number | null;
  heldItemId: number | null;
  id: number;
  imageUrl: string | null;
  isBoss: boolean;
  isLegendary: boolean;
  level: number;
  moveIds: (number | null)[];
  slot: number;
  speciesId: number;
  /* Which of the opponent's teams it's on, where the battle has more than one. */
  teamKey: string;
  teraTypeId: number | null;
  variantLabel: string | null;
};

const toSourcePokemon = (
  member: OpponentMemberRow,
  battle: OpponentBattleRow,
  isLegendary: boolean,
): SimulatorPokemon => ({
  ...newSimulatorPokemon(member),
  heldItemId: member.heldItemId,
  level: member.level,
  moveIds: member.moveIds,
  opponent: {
    dynamaxes: member.dynamaxes,
    memberId: member.id,
    picker: getTheirPicker(battle.role, isLegendary),
  },
  teraTypeId: member.teraTypeId,
});

/*
 * A Pokémon met alone in Legends: Z-A is a boss there, many times stronger
 * than its plain self. Where Voydex doesn't have how much stronger, the
 * battle would read far too easy, so it isn't offered (Story reads it by
 * levels and types instead).
 */
const isUnmeasuredBoss = (
  members: OpponentMemberRow[],
  battle: OpponentBattleRow,
  isRealTime: boolean,
) => {
  const [lone] = members;

  return (
    isRealTime &&
    members.length === 1 &&
    !lone.isBoss &&
    (lone.isLegendary ||
      battle.opponentName.includes(
        lone.formName.split(" ").at(-1) ?? lone.formName,
      ))
  );
};

/*
 * The game's opponents as teams to pick, in the story's order: one for each
 * battle, and one for each team where the opponent's depends on a choice
 * (your starter). A battle or a team only the other version has is left out.
 */
export const toOpponentTeams = ({
  battles,
  gameId,
  isRealTime,
  members,
}: {
  /* In the story's order. */
  battles: OpponentBattleRow[];
  gameId: number;
  isRealTime: boolean;
  members: OpponentMemberRow[];
}): SimulatorSourceTeam[] => {
  const isHere = (row: { gameId: number | null }) =>
    row.gameId === null || row.gameId === gameId;
  const teamsByBattle = new Map<number, Map<string, OpponentMemberRow[]>>();

  for (const member of members
    .filter(isHere)
    .toSorted((left, right) => left.slot - right.slot)) {
    const teams = teamsByBattle.get(member.battleId) ?? new Map();

    teams.set(member.teamKey, [...(teams.get(member.teamKey) ?? []), member]);
    teamsByBattle.set(member.battleId, teams);
  }

  return battles.filter(isHere).flatMap((battle) =>
    [...(teamsByBattle.get(battle.battleId) ?? [])].flatMap(
      ([teamKey, team]): SimulatorSourceTeam[] => {
        if (isUnmeasuredBoss(team, battle, isRealTime)) {
          return [];
        }

        const isLoneLegendary = team.length === 1 && team[0].isLegendary;
        const kind = isLoneLegendary
          ? "Legendary Pokémon"
          : battleKinds[battle.role];

        return [
          {
            detail: [
              kind,
              battle.milestoneName,
              team[0].variantLabel ??
                (team[0].choiceLabel && `you chose ${team[0].choiceLabel}`),
            ]
              .filter(Boolean)
              .join(", "),
            key: `${battle.battleId}:${teamKey}`,
            members: team.map((member) => ({
              imageUrl: member.imageUrl,
              name: member.formName,
              pokemon: toSourcePokemon(member, battle, isLoneLegendary),
            })),
            name: battle.opponentName,
          },
        ];
      },
    ),
  );
};

/* Every word typed is in the team's name, detail or one of its Pokémon. */
export const matchesTeamQuery = (team: SimulatorSourceTeam, query: string) => {
  const text = [
    team.name,
    team.detail,
    ...team.members.map((member) => member.name),
  ]
    .join(" ")
    .toLowerCase();

  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
};
