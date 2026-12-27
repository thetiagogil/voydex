import type { MainlinePlayTeamPreviewMember } from "@/modules/mainline/features/plays/hub/types";
import { getPlayTeamSlots } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";

/*
 * Where on the team the last change happened, 1 to 6: the place of the
 * Pokémon that joined, or the one that a Pokémon left. Null when the team
 * is the same, whatever changed about its Pokémon.
 */
export const getChangedTeamPlace = (
  before: MainlinePlayTeamPreviewMember[],
  after: MainlinePlayTeamPreviewMember[],
) => {
  const newIn = (
    team: MainlinePlayTeamPreviewMember[],
    other: MainlinePlayTeamPreviewMember[],
  ) => {
    const ids = new Set(other.map((member) => member.play_pokemon_id));

    return getPlayTeamSlots(team).find(
      ({ member }) => member && !ids.has(member.play_pokemon_id),
    )?.position;
  };

  return newIn(after, before) ?? newIn(before, after) ?? null;
};
