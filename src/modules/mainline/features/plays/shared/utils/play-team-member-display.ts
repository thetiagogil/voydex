import type {
  MainlinePlayTeamMember,
  MainlinePlayTeamMemberRow,
} from "@/modules/mainline/features/plays/shared/types";
import type { PokemonTipFacts } from "@/modules/reference/features/pokemon/data/pokemon-tip-facts";
import {
  getPokemonFormImageUrl,
  getPokemonFormShinyImageUrl,
  type PokemonImageSize,
} from "@/modules/reference/features/pokemon/data/pokemon-images";

type PlayTeamMemberDisplay = Pick<
  MainlinePlayTeamMemberRow,
  "form_name" | "form_slug" | "is_shiny" | "nickname" | "species_name"
>;

export const getPlayTeamMemberName = (member: PlayTeamMemberDisplay) => {
  return member.nickname ?? member.species_name ?? "Unknown Pokémon";
};

/*
 * What a member is, as its tip and anything that looks the Pokémon over
 * name it: the species, or its form's own name ("Alolan Raichu"), never the
 * Play's nickname for it.
 */
export const getPlayTeamMemberPokemonName = (
  member: Pick<
    MainlinePlayTeamMemberRow,
    "form_name" | "is_default_form" | "species_name"
  >,
) => (member.is_default_form ? null : member.form_name) ?? member.species_name;

/* The quiet line under a member's name in its tip: its level, "Lv. 48". */
export const getPlayTeamMemberDetail = (
  member: Pick<MainlinePlayTeamMemberRow, "level">,
) => (member.level === null ? null : `Lv. ${member.level}`);

export const getPlayTeamMemberImageUrl = (
  member: PlayTeamMemberDisplay,
  size?: PokemonImageSize,
) => {
  const imageForm = {
    name: member.form_name ?? member.species_name ?? "Pokémon",
    slug: member.form_slug,
  };

  if (member.is_shiny) {
    return (
      getPokemonFormShinyImageUrl(imageForm, size) ??
      getPokemonFormImageUrl(imageForm, size)
    );
  }

  return getPokemonFormImageUrl(imageForm, size);
};

/* A member's Pokémon tip: its Pokémon's name, its level and types. */
export const getPlayTeamMemberTip = (
  member: PlayTeamMemberDisplay &
    Pick<
      MainlinePlayTeamMember,
      "is_default_form" | "level" | "primaryType" | "secondaryType"
    >,
): PokemonTipFacts => ({
  detail: getPlayTeamMemberDetail(member),
  imageUrl: getPlayTeamMemberImageUrl(member),
  name: getPlayTeamMemberPokemonName(member),
  typeSlugs: [member.primaryType?.slug, member.secondaryType?.slug],
});
