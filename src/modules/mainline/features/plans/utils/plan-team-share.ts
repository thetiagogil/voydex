import type { PlanMember } from "@/modules/mainline/features/plans/types";
import type { TeamShare } from "@/modules/mainline/shared/utils/team-share-code";

/*
 * A Plan's team for its link: its version's game and each Pokémon, by its
 * slot, with its moves. A Plan's Pokémon have no nicknames.
 */
export const toTeamShare = (
  gameId: number,
  members: readonly Pick<PlanMember, "formId" | "moveIds" | "slot">[],
): TeamShare => ({
  gameId,
  slots: Array.from({ length: 6 }, (_, index) => {
    const member = members.find((candidate) => candidate.slot === index + 1);

    return member
      ? { formId: member.formId, moveIds: member.moveIds, nickname: null }
      : null;
  }),
});
