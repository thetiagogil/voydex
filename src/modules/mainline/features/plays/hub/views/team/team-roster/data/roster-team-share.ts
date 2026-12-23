import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { getPlayTeamSlots } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";
import type { TeamShare } from "@/modules/mainline/shared/utils/team-share-code";

type SharedMember = Pick<
  MainlinePlayTeamMember,
  "form_id" | "moves" | "nickname" | "roster_state_slug" | "slot"
>;

/*
 * The active team for its link: the Play's game and each Pokémon by its
 * place, with its moves and nickname. The reserve, levels and the rest of
 * the Play stay yours. Null while the team is empty.
 */
export const toRosterTeamShare = (
  gameId: number,
  roster: readonly SharedMember[],
): TeamShare | null => {
  const active = roster.filter(
    (member) => member.roster_state_slug === "active",
  );

  return active.length
    ? {
        gameId,
        slots: getPlayTeamSlots(active).map(({ member }) =>
          member
            ? {
                formId: member.form_id,
                moveIds: [1, 2, 3, 4].map(
                  (slot) =>
                    member.moves.find((move) => move.slot === slot)?.id ?? null,
                ),
                nickname: member.nickname,
              }
            : null,
        ),
      }
    : null;
};
