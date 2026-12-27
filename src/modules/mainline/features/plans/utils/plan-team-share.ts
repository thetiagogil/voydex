import type { PlanMember } from "@/modules/mainline/features/plans/types";
import type { TeamShare } from "@/modules/mainline/shared/utils/team-share-code";

/*
 * A Plan's team for its link: its version's game and each Pokémon, by its
 * slot, with its moves and build. A Plan's Pokémon have no nickname, level,
 * Poké Ball or Tera Type, and its notes stay yours.
 */
export const toTeamShare = (
  gameId: number,
  members: readonly Omit<PlanMember, "notes" | "speciesId">[],
): TeamShare => ({
  gameId,
  slots: Array.from({ length: 6 }, (_, index) => {
    const member = members.find((candidate) => candidate.slot === index + 1);

    return member
      ? {
          build: {
            abilityId: member.abilityId,
            ballItemId: null,
            gender: member.gender,
            hasGigantamaxFactor: false,
            heldItemId: member.heldItemId,
            isShiny: false,
            level: null,
            natureId: member.natureId,
            teraTypeId: null,
          },
          formId: member.formId,
          moveIds: member.moveIds,
          nickname: null,
        }
      : null;
  }),
});
