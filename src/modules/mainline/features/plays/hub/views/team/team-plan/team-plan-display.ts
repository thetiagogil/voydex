import type {
  MainlinePlayTeamPlanFollowingState,
  MainlinePlayTeamPlanMemberComparison,
  MainlinePlayTeamPlanStatus,
} from "@/modules/mainline/features/plays/hub/types";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";

export const getTeamPlanFollowingLabel = (
  state: MainlinePlayTeamPlanFollowingState,
) => {
  switch (state) {
    case "following":
      return "Following the plan";
    case "following-with-changes":
      return "Following with changes";
    case "not-following":
      return "Not following the plan";
    case "not-started":
      return "Plan not started";
  }
};

export const getTeamPlanStatusLabel = (status: MainlinePlayTeamPlanStatus) => {
  switch (status) {
    case "exact-match":
      return "Exact match";
    case "build-differs":
      return "Build differs";
    case "alternate-form":
      return "Alternate form";
    case "earlier-evolution":
      return "In progress";
    case "later-evolution":
      return "Evolved beyond plan";
    case "branched-evolution":
      return "Branched evolution";
    case "retired":
      return "Previously used · retired";
    case "replaced":
      return "Previously used · replaced";
    case "not-found":
      return "Not found";
    case "exact":
      return "Exact identity";
  }
};

/*
 * How a Plan's target stands in this Play, in one plain sentence that names
 * both Pokémon: the compare dialog's verdict under the two of them.
 */
export const getTeamPlanVerdict = (
  comparison: Pick<
    MainlinePlayTeamPlanMemberComparison,
    "plannedName" | "playMember" | "status"
  >,
) => {
  const planned = comparison.plannedName;
  const recorded = comparison.playMember
    ? getPlayTeamMemberName(comparison.playMember)
    : planned;

  switch (comparison.status) {
    case "exact":
    case "exact-match":
      return `${recorded} matches the Plan.`;
    case "build-differs":
      return `${recorded} is here, but its build differs from the Plan.`;
    case "alternate-form":
      return `${recorded} is here, in another form than the Plan's.`;
    case "earlier-evolution":
      return `${recorded} still has to evolve into ${planned}.`;
    case "later-evolution":
      return `${recorded} has evolved past ${planned}.`;
    case "branched-evolution":
      return `${recorded} took another branch of ${planned}'s family.`;
    case "retired":
      return `${recorded} was on this Play's team, then retired.`;
    case "replaced":
      return `${recorded} was on this Play's team, then replaced.`;
    case "not-found":
      return `Catch ${planned} or one of its family to start this target.`;
  }
};
