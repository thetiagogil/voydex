import { buildTeamPlanMemberComparison } from "./team-plan-comparison-builder";
import { getTeamPlanStanding } from "./team-plan-standing";
import {
  emptyTeamPlanGuideSource,
  getTeamPlanGuide,
  type TeamPlanGuideSource,
} from "./team-plan-guide";
import { matchTeamPlanMembers } from "./team-plan-member-matching";
import type {
  MainlinePlayTeamPlanRow,
  MainlinePlayTeamPlanSummary,
} from "@/modules/mainline/features/plays/hub/types";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import {
  resolveTypePair,
  selectLatestAttributes,
} from "@/modules/reference/features/pokemon/data/pokemon-attribute-selectors";
import type {
  PokemonAttributes,
  PokemonEvolutionEdge,
  Type,
} from "@/modules/reference/types";

type PlannedReferences = {
  attributes: PokemonAttributes[];
  /* The forms on the targets' roads and where this game has them. */
  /* Null or left out when it couldn't be read: no road then. */
  guide?: TeamPlanGuideSource | null;
  mechanics: GameMechanicsProfile;
  types: Type[];
};

const getPlannedMembers = (rows: MainlinePlayTeamPlanRow[]) => {
  return rows
    .filter(
      (row) =>
        row.team_plan_member_id &&
        row.slot &&
        row.target_species_id &&
        row.target_form_id,
    )
    .sort((left, right) => (left.slot ?? 0) - (right.slot ?? 0));
};

export const buildMainlinePlayTeamPlanSummary = (
  rows: MainlinePlayTeamPlanRow[],
  roster: MainlinePlayTeamMember[],
  evolutionEdges: PokemonEvolutionEdge[],
  plannedReferences: PlannedReferences,
): MainlinePlayTeamPlanSummary | null => {
  const plan = rows[0];

  if (!plan?.team_plan_id || !plan.team_plan_name) return null;

  const plannedMembers = getPlannedMembers(rows);
  const latestAttributesByForm = selectLatestAttributes(
    plannedReferences.attributes,
  );
  const typeById = new Map(
    plannedReferences.types.map((type) => [type.id, type]),
  );
  const { matchedPlayMemberIds, matchByPlanMemberId } = matchTeamPlanMembers(
    plannedMembers,
    roster,
    evolutionEdges,
    plannedReferences.mechanics.context,
  );
  const guideSource: TeamPlanGuideSource = plannedReferences.guide ?? {
    ...emptyTeamPlanGuideSource,
    edges: evolutionEdges,
  };
  const comparisons = plannedMembers.map((planned) => {
    const match = matchByPlanMemberId.get(planned.team_plan_member_id ?? "");
    const comparison = buildTeamPlanMemberComparison({
      mechanics: plannedReferences.mechanics,
      member: match?.member ?? null,
      planned,
      plannedTypes: resolveTypePair(
        latestAttributesByForm.get(planned.target_form_id ?? -1) ?? null,
        typeById,
      ),
      relation: match?.relation ?? null,
    });

    return { ...comparison, guide: getTeamPlanGuide(comparison, guideSource) };
  });
  const offPlanMembers = roster.filter(
    (member) =>
      member.play_pokemon_id &&
      !matchedPlayMemberIds.has(member.play_pokemon_id),
  );

  return {
    comparisons,
    /* The Pokémon the Plan asks for, still yours (whatever its build). */
    doneCount: comparisons.filter((row) => getTeamPlanStanding(row) === "done")
      .length,
    /* Yours at an earlier stage: it only has to evolve. */
    onItsWayCount: comparisons.filter(
      (row) => row.status === "earlier-evolution",
    ).length,
    mechanics: plannedReferences.mechanics,
    notes: plan.team_plan_notes,
    offPlanCount: offPlanMembers.length,
    offPlanMembers,
    otherVersionExclusives: {},
    planId: plan.team_plan_id,
    planName: plan.team_plan_name,
    statusName: plan.team_plan_status_name ?? "Draft",
    targetCount: comparisons.length,
  };
};
