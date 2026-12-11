import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import type { MainlinePlaySummary } from "@/modules/mainline/features/plays/shared/types";
import {
  gameMechanics,
  supportsGameMechanic,
  type GameMechanicsProfile,
} from "@/modules/reference/features/games/domain/game-mechanics";
import type { Generation, Type } from "@/modules/reference/types";

import type { TeamAnalysisModel } from "../types";
import {
  buildTeamAnalysisHealth,
  buildTeamAnalysisVerdict,
  getTeamFieldRoughNote,
} from "./team-analysis-health";
import { buildTeamAnalysisRows } from "./team-analysis-rows";
import { readTeamField } from "./team-field-reading";

/* Which team it reads, named by the Play's status, and why, for its tip. */
const getLineup = (statusSlug: string | null) => {
  if (statusSlug === "completed") {
    return {
      label: "Final team",
      note: "This Play is completed, so the analysis reads the team you finished with.",
    };
  }
  if (statusSlug === "abandoned") {
    return {
      label: "Last known team",
      note: "This Play is abandoned, so the analysis reads the team you had when you stopped.",
    };
  }
  return {
    label: "Active team",
    note: "This Play is still going, so the analysis reads your team as it is now.",
  };
};

export const buildTeamAnalysisModel = ({
  generation,
  mechanics,
  members,
  play,
  types,
}: {
  generation: Generation;
  mechanics: GameMechanicsProfile;
  members: MainlinePlayTeamMember[];
  play: MainlinePlaySummary;
  types: Type[];
}): TeamAnalysisModel => {
  const activeMembers = members
    .filter((member) => member.roster_state_slug === "active")
    .sort((left, right) => (left.slot ?? 0) - (right.slot ?? 0));
  const { coverageRows, defensiveRows } = buildTeamAnalysisRows({
    generationOrder: generation.sort_order,
    members: activeMembers,
    types,
  });

  const evidence = {
    activeCount: activeMembers.length,
    possibleMoveCount: activeMembers.length * 4,
    recordedMoveCount: activeMembers.reduce(
      (count, member) => count + member.moves.length,
      0,
    ),
    typedMemberCount: activeMembers.filter((member) => member.primaryType)
      .length,
  };

  const field = readTeamField({
    generationOrder: generation.sort_order,
    members: activeMembers,
    types,
  });

  const healthMetrics = buildTeamAnalysisHealth({
    coverageRows,
    evidence,
    field,
  });

  return {
    abilitiesApply: supportsGameMechanic(mechanics, gameMechanics.abilities),
    coverageRows,
    defensiveRows,
    evidence,
    generation,
    healthMetrics,
    heldItemsApply: supportsGameMechanic(mechanics, gameMechanics.heldItems),
    lineupLabel: getLineup(play.status_slug).label,
    lineupNote: getLineup(play.status_slug).note,
    members: activeMembers,
    /* Only beside cards it grades. */
    roughNote: healthMetrics.some((metric) => metric.status !== "limited-data")
      ? getTeamFieldRoughNote(field)
      : null,
    verdict: buildTeamAnalysisVerdict({ evidence, field }),
  };
};
