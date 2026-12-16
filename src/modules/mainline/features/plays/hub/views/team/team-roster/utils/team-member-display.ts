import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { playTeamSize } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";

export const getTeamMemberIdentity = (
  member: MainlinePlayTeamMember,
): string | null => {
  const speciesName = member.species_name ?? "Unknown Pokémon";
  const formName = member.is_default_form ? null : member.form_name;

  if (member.nickname) {
    return formName ? `${speciesName} (${formName})` : speciesName;
  }

  return formName;
};

/*
 * Where it sits, under the name in its sheets, in one fact: "Team slot 2"
 * or "Reserve slot 1".
 */
export const getTeamMemberPlaceLabel = (
  member: Pick<MainlinePlayTeamMember, "roster_state_slug" | "slot">,
): string =>
  member.roster_state_slug === "active"
    ? `Team slot ${member.slot ?? "?"}`
    : `Reserve slot ${member.slot ? member.slot - playTeamSize : "?"}`;
