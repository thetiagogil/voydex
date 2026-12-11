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
 * The editor head's line under the name, such as "Rillaboom" and "Lv. 48".
 * It shows what is saved, like the name above it, never the unsaved form.
 */
export const getTeamMemberEditorHeadLine = (
  member: Pick<MainlinePlayTeamMember, "level" | "species_name">,
): string[] =>
  [member.species_name, member.level ? `Lv. ${member.level}` : null].filter(
    (fact) => fact !== null,
  );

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
