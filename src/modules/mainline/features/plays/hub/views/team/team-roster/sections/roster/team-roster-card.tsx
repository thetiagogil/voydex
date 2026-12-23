import type { ReactNode } from "react";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import {
  PokemonCollectorCard,
  collectorCardPhoneGridClassName,
} from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { cn } from "@/shared/utils/cn";

/*
 * One grid for every card on the roster: a phone's three across from 360px,
 * two on a smaller one (chosen 2026-12-04, the Team Planner's), then
 * Overview's team grid's gaps, so a card is the same size on both.
 */
export const TeamRosterGrid = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <ul
    className={cn(
      collectorCardPhoneGridClassName,
      "md:grid-cols-3 md:gap-4",
      className,
    )}
  >
    {children}
  </ul>
);

/*
 * A roster Pokémon as its card, which opens its detail: one name (the
 * nickname, or the species without one), its level beside it, and a warning
 * mark when it breaks the Play's rules. In white (`past`) once it has left
 * the team.
 */
export const TeamRosterCard = ({
  brokenRules = [],
  detail,
  dropTarget = false,
  member,
  onSelect,
  past = false,
  selected = false,
}: {
  brokenRules?: string[];
  /* Where it stands, such as "Active slot 1". */
  detail: string;
  dropTarget?: boolean;
  member: MainlinePlayTeamMember;
  onSelect: (member: MainlinePlayTeamMember) => void;
  past?: boolean;
  selected?: boolean;
}) => (
  <PokemonCollectorCard
    size="lg"
    absent={past ? "past" : undefined}
    target={dropTarget}
    imageUrl={getPlayTeamMemberImageUrl(member)}
    name={getPlayTeamMemberName(member)}
    level={member.level}
    types={[member.primaryType, member.secondaryType].filter(
      (type) => type !== null,
    )}
    shiny={member.is_shiny === true}
    selected={selected}
    onClick={() => onSelect(member)}
    detail={detail}
    warning={
      brokenRules.length
        ? `Breaks this Play's rules: ${brokenRules.join(", ")}`
        : undefined
    }
  />
);
