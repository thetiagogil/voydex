import type { ReactNode } from "react";

import { StatusBadge } from "@/shared/components/labels/status-badge";
import { Badge } from "@/shared/components/ui/badge";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import type {
  MemberBattle,
  MemberBattleForm,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { GenderIcon } from "@/modules/reference/features/pokemon/components/gender-icon";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FallbackImage } from "@/shared/components/labels/fallback-image";

import {
  getShownTeamMember,
  getTeamMemberGender,
  getTeamMemberMeta,
  getTeamMemberPosition,
} from "./team-member-model";
import { TeamMemberRecord } from "./team-member-record";
import { FactRow } from "@/shared/components/surfaces/fact-row";

/*
 * The selected Pokémon in the panel beside the roster: its art on the
 * type's tint (lively), with the shiny tag top left and its actions top
 * right, then a quiet record of who it is, what it knows and where you met
 * it. Where the game has battle forms, a form menu on its art shows one
 * (Mega, Primal, Gigantamax): the art, types, ability and moves become the
 * form's. The member itself stays its stored form. Its sheet's view draws
 * the same record (`TeamMemberRecord`) under the sheet's head.
 */
export const TeamMemberProfile = ({
  actions,
  battle = null,
  battleForm = null,
  formMenu,
  mechanics,
  member,
  notice,
  title,
}: {
  /* Icon buttons in the art's top right corner (Edit, Open in Codex). */
  actions?: ReactNode;
  /* Its battle forms and Z-Moves in this game; null when it has none. */
  battle?: MemberBattle | null;
  /* The battle form it shows (`useBattleFormPick`); null for its own. */
  battleForm?: MemberBattleForm | null;
  /* The form menu, in the art's bottom right corner. */
  formMenu?: ReactNode;
  mechanics: GameMechanicsProfile;
  member: MainlinePlayTeamMember;
  /* A note under its types, such as the rules it breaks. */
  notice?: ReactNode;
  title: ReactNode;
}) => {
  const shown = getShownTeamMember(member, battleForm);
  const types = battleForm ?? member;
  const imageUrl = getPlayTeamMemberImageUrl(shown, "art");
  const primaryType =
    types.primaryType && isPokemonTypeSlug(types.primaryType.slug)
      ? types.primaryType.slug
      : null;
  const gender = getTeamMemberGender(member, mechanics);

  return (
    <div style={getPokemonTypeCssVariables(primaryType)} className="min-w-0">
      <div className="type-tint relative -mx-2 -mt-1.5 mb-4.5 grid h-62.5 place-items-center overflow-hidden rounded-lg">
        <span
          aria-hidden
          className="absolute size-52.5 rounded-full bg-white/55"
        />
        {member.is_shiny ? (
          <Badge
            variant="paper"
            size="md"
            className="type-ink absolute top-3.5 left-3.5 z-10"
          >
            <AppIcon icon={appIcons.product.shiny} />
            Shiny
          </Badge>
        ) : null}
        {actions ? (
          <div className="absolute top-3 right-3 z-10">{actions}</div>
        ) : null}
        {formMenu ? (
          <div className="absolute right-3 bottom-3 z-10">{formMenu}</div>
        ) : null}
        <FallbackImage
          /* The panel is about it: its words say all a tip would. */
          data-no-pokemon-tip="subject"
          src={imageUrl}
          name={getPlayTeamMemberName(member)}
          fallback="badge"
          className="relative size-42.5 sm:size-55"
        />
      </div>

      {title}
      <FactRow
        as="p"
        className="text-ink-2 mt-1 mb-3 font-semibold"
        facts={[
          ...getTeamMemberMeta(shown),
          gender ? <GenderIcon gender={gender} labelled /> : null,
          getTeamMemberPosition(shown) ? (
            <StatusBadge dot={false}>
              {getTeamMemberPosition(shown)}
            </StatusBadge>
          ) : null,
        ]}
      />
      <PokemonTypeList
        primaryType={types.primaryType}
        secondaryType={types.secondaryType}
        badgeDisplay="icon-label"
        badgeSize="lg"
        className="flex-wrap gap-2"
      />
      <TeamMemberRecord
        battle={battle}
        battleForm={battleForm}
        mechanics={mechanics}
        member={member}
        notice={notice}
      />
    </div>
  );
};
