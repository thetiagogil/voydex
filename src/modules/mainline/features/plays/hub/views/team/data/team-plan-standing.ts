import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";

/*
 * Where a Plan's target stands in a Play: `done` (you have the Pokémon the
 * Plan asks for, whatever its build), `yours` (you have one of its family
 * instead: an earlier stage, another form or branch, or one evolved past
 * it), `past` (yours here, then retired or replaced) or `missing` (not
 * caught yet). The page's count and each card's line both read it.
 */
export type TeamPlanStanding = "done" | "missing" | "past" | "yours";

export const getTeamPlanStanding = (
  comparison: Pick<
    MainlinePlayTeamPlanMemberComparison,
    "playMember" | "status"
  >,
): TeamPlanStanding => {
  if (comparison.status === "retired" || comparison.status === "replaced") {
    return "past";
  }

  if (!comparison.playMember) return "missing";

  return comparison.status === "exact" ||
    comparison.status === "exact-match" ||
    comparison.status === "build-differs"
    ? "done"
    : "yours";
};
