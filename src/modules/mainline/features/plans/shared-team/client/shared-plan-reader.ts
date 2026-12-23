import {
  describeSharedPlanLoss,
  toSharedPlanMembers,
} from "@/modules/mainline/features/plans/shared-team/data/shared-team-model";
import {
  teamShareProblems,
  type TeamShareProblem,
} from "@/modules/mainline/features/plans/shared-team/data/team-share-problems";
import type { SharedTeamGame } from "@/modules/mainline/features/plans/shared-team/shared-team-files";
import { readSharedTeam } from "@/modules/mainline/features/plans/shared-team/client/shared-team-reader";
import { checkPlannerGameSwitchAction } from "@/modules/mainline/features/plans/planner/client/planner-game-switch-action";
import type { PlanMember } from "@/modules/mainline/features/plans/types";
import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";

/* A shared team as its game's Planner can have it. */
export type SharedPlan = {
  game: SharedTeamGame;
  /* What didn't fit a Plan, as a sentence; null when all of it did. */
  loss: string | null;
  members: PlanMember[];
  name: string;
};

export type SharedPlanRead =
  | { plan: SharedPlan; status: "ready" }
  /* Trying again can help only after a failed read. */
  | { canRetry: boolean; message: string; status: "error"; title: string };

const toProblem = (problem: TeamShareProblem): SharedPlanRead => ({
  canRetry: problem === "unread",
  message: teamShareProblems[problem].description,
  status: "error",
  title: teamShareProblems[problem].title,
});

/*
 * A link's team as a new Plan: each Pokémon in the form a Plan has it as,
 * with the moves, ability, nature, held item and gender it can have in that
 * game. Voydex downloads the game first
 * when it isn't on the device. Levels, nicknames and the rest stay on the
 * share page: a Plan has none.
 */
export const readSharedPlan = async (code: string): Promise<SharedPlanRead> => {
  const read = await readSharedTeam(code);

  if (read.status === "problem") return toProblem(read.problem);

  const { game, unknownCount } = read.team;
  const gameName = getGameShortName(game.name);
  const members = toSharedPlanMembers(read.team);
  const check = await checkPlannerGameSwitchAction({
    members,
    versionGroupSlug: game.versionGroupSlug,
  });

  if (check.status === "error") {
    return {
      canRetry: true,
      message: check.message,
      status: "error",
      title: "The team wasn't imported",
    };
  }

  if (!check.kept.length) {
    return {
      canRetry: false,
      message: `A Plan for ${gameName} can't have any of these Pokémon.`,
      status: "error",
      title: "Nothing to import",
    };
  }

  const countMoves = (team: readonly PlanMember[]) =>
    team.reduce(
      (count, member) => count + member.moveIds.filter(Boolean).length,
      0,
    );
  const countDetails = (team: readonly PlanMember[]) =>
    team.reduce(
      (count, member) =>
        count +
        [
          member.abilityId,
          member.gender,
          member.heldItemId,
          member.natureId,
        ].filter(Boolean).length,
      0,
    );
  const keptSlots = new Set(check.kept.map((member) => member.slot));
  /* What a Pokémon that is left out had goes with it, uncounted. */
  const wanted = members.filter((member) => keptSlots.has(member.slot));

  return {
    plan: {
      game,
      loss: describeSharedPlanLoss({
        gameName,
        detailCount: countDetails(wanted) - countDetails(check.kept),
        moveCount: countMoves(wanted) - countMoves(check.kept),
        pokemonCount: members.length - check.kept.length + unknownCount,
      }),
      members: check.kept,
      name: `Shared ${gameName} team`,
    },
    status: "ready",
  };
};
