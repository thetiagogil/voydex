import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { getPlayTeamSlots } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";
import type { TeamShare } from "@/modules/mainline/shared/utils/team-share-code";

type SharedMember = Pick<
  MainlinePlayTeamMember,
  | "ability_id"
  | "ball_item_id"
  | "fixed_tera_type_id"
  | "form_id"
  | "gender"
  | "has_gigantamax_factor"
  | "held_item_id"
  | "is_shiny"
  | "level"
  | "moves"
  | "nature_id"
  | "nickname"
  | "roster_state_slug"
  | "slot"
  | "tera_type_id"
>;

const genders = ["female", "genderless", "male"] as const;

/*
 * The active team for its link: the Play's game and each Pokémon by its
 * place, with its moves, nickname and build. The reserve, your notes, where
 * you met each one and the rest of the Play stay yours. Null while the team
 * is empty.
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
                build: {
                  abilityId: member.ability_id,
                  ballItemId: member.ball_item_id,
                  gender:
                    genders.find((gender) => gender === member.gender) ?? null,
                  hasGigantamaxFactor: member.has_gigantamax_factor,
                  heldItemId: member.held_item_id,
                  isShiny: member.is_shiny,
                  level: member.level,
                  natureId: member.nature_id,
                  teraTypeId: member.tera_type_id ?? member.fixed_tera_type_id,
                },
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
