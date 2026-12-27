import type { ReactNode } from "react";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { GenderIcon } from "@/modules/reference/features/pokemon/components/gender-icon";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import type { MemberBattleForm } from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { StatusBadge } from "@/shared/components/labels/status-badge";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { Badge } from "@/shared/components/ui/badge";

import {
  getShownTeamMember,
  getTeamMemberGender,
  getTeamMemberMeta,
  getTeamMemberPosition,
} from "./team-member-model";

/*
 * What the head of a Pokémon of yours pictures (`PokemonSheetHead`), the same
 * beside the roster, looking at it and editing it. A battle form changes the
 * picture, the words and the types; the Pokémon itself stays as it is kept.
 */
export const getTeamMemberHead = (
  member: MainlinePlayTeamMember,
  battleForm: MemberBattleForm | null,
) => {
  const typeSlug = (battleForm ?? member).primaryType?.slug;

  return {
    imageUrl: getPlayTeamMemberImageUrl(getShownTeamMember(member, battleForm)),
    name: getPlayTeamMemberName(member),
    type: typeSlug && isPokemonTypeSlug(typeSlug) ? typeSlug : null,
  };
};

/* Under its name in that head: who it is, its level and gender, and its types. */
export const TeamMemberHeadMeta = ({
  battleForm,
  hidesLevel = false,
  mechanics,
  member,
}: {
  battleForm: MemberBattleForm | null;
  /* The head holds the level already, to change. */
  hidesLevel?: boolean;
  mechanics: GameMechanicsProfile;
  member: MainlinePlayTeamMember;
}): ReactNode => {
  const types = battleForm ?? member;
  const gender = getTeamMemberGender(member, mechanics);
  const position = getTeamMemberPosition(member);

  return (
    <div className="grid gap-2">
      <FactRow
        as="p"
        className="text-ink-2 copy-note"
        facts={[
          ...getTeamMemberMeta(
            hidesLevel ? { ...member, level: null } : member,
            battleForm,
          ),
          gender ? <GenderIcon gender={gender} labelled /> : null,
          position ? <StatusBadge dot={false}>{position}</StatusBadge> : null,
        ]}
      />
      <div className="flex flex-wrap gap-1.5">
        <PokemonTypeList
          primaryType={types.primaryType}
          secondaryType={types.secondaryType}
          badgeDisplay="icon-label"
          badgeSize="sm"
          className="flex gap-1.5"
        />
        {member.is_shiny ? (
          <Badge variant="paper" size="sm" className="type-ink">
            <AppIcon icon={appIcons.product.shiny} />
            Shiny
          </Badge>
        ) : null}
      </div>
    </div>
  );
};
