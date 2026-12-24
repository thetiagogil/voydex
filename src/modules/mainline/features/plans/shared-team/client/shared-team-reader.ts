import {
  buildSharedTeam,
  type SharedTeam,
} from "@/modules/mainline/features/plans/shared-team/data/shared-team-model";
import type { TeamShareProblem } from "@/modules/mainline/features/plans/shared-team/data/team-share-problems";
import {
  sharedTeamFile,
  type SharedTeamData,
} from "@/modules/mainline/features/plans/shared-team/shared-team-files";
import { decodeTeamShare } from "@/modules/mainline/shared/utils/team-share-code";
import { fetchPrebuiltData } from "@/platform/prebuilt-data/use-prebuilt-data";

export type SharedTeamRead =
  | { problem: TeamShareProblem; status: "problem" }
  | { status: "ready"; team: SharedTeam };

const toProblem = (problem: TeamShareProblem): SharedTeamRead => ({
  problem,
  status: "problem",
});

/* The team in a link's code, with everything its page shows. */
export const readSharedTeam = async (code: string): Promise<SharedTeamRead> => {
  if (!code) return toProblem("empty");

  const read = decodeTeamShare(code);

  if (read.status !== "ready") return toProblem(read.status);

  try {
    const data = await fetchPrebuiltData<SharedTeamData>(sharedTeamFile);

    if (!data) return toProblem("unread");

    const team = buildSharedTeam(data, read.share);

    /* A whole link whose game or Pokémon this Voydex doesn't have yet. */
    return team ? { status: "ready", team } : toProblem("newer");
  } catch {
    return toProblem("unread");
  }
};
