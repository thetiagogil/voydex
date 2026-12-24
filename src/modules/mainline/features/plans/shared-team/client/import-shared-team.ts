import { savePlanAction } from "@/modules/mainline/features/plans/planner/client/save-plan-action";
import {
  readSharedPlan,
  type SharedPlanRead,
} from "@/modules/mainline/features/plans/shared-team/client/shared-plan-reader";

export type SharedTeamImport =
  | { loss: string | null; name: string; planId: string; status: "saved" }
  | Extract<SharedPlanRead, { status: "error" }>;

/* Saves a link's team as a new Plan on this device, never over another. */
export const importSharedTeam = async (
  code: string,
): Promise<SharedTeamImport> => {
  const read = await readSharedPlan(code);

  if (read.status === "error") return read;

  const { game, loss, members, name } = read.plan;
  const saved = await savePlanAction({
    expansionVersionGroupIds: game.expansionVersionGroupIds,
    members,
    name,
    planId: null,
    versionGameSlug: game.slug,
    versionGroupSlug: game.versionGroupSlug,
  });

  return saved.status === "error"
    ? {
        canRetry: true,
        message: saved.message,
        status: "error",
        title: "The team wasn't imported",
      }
    : { loss, name, planId: saved.planId, status: "saved" };
};
