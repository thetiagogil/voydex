import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { playTeamSize } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";

export const getTeamMemberIdentity = (
  member: MainlinePlayTeamMember,
): string | null => {
  const speciesName = member.species_name ?? "Unknown Pokémon";
  const formName = member.is_default_form ? null : member.form_name;

  if (member.nickname) {
    return formName ? `${speciesName} · ${formName}` : speciesName;
  }

  return formName;
};

/*
 * The editor head's line under the name, such as "Rillaboom · Lv. 48". It
 * shows what is saved, like the name above it, never the unsaved form.
 */
export const getTeamMemberEditorHeadLine = (
  member: Pick<MainlinePlayTeamMember, "level" | "species_name">,
): string =>
  [member.species_name, member.level ? `Lv. ${member.level}` : null]
    .filter(Boolean)
    .join(" · ");

/*
 * Where it sits, under the name in its sheets: "On the team · Slot 2" or
 * "In reserve · R1".
 */
export const getTeamMemberPlaceLabel = (
  member: Pick<MainlinePlayTeamMember, "roster_state_slug" | "slot">,
): string =>
  member.roster_state_slug === "active"
    ? `On the team · Slot ${member.slot ?? "?"}`
    : `In reserve · R${member.slot ? member.slot - playTeamSize : "?"}`;

/* Its species, and its form where that isn't the usual one. */
export const getTeamMemberSpeciesLine = (
  member: Pick<
    MainlinePlayTeamMember,
    "form_name" | "is_default_form" | "species_name"
  >,
): string =>
  [member.species_name, member.is_default_form ? null : member.form_name]
    .filter(Boolean)
    .join(" · ");
