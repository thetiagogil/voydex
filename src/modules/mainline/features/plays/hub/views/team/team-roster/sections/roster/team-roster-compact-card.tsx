"use client";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { CompactPokemonCard } from "@/modules/mainline/shared/components/compact-pokemon-card";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { WarningMark } from "@/shared/components/labels/corner-bubble";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { TipNamed, TipRow, TipRows } from "@/shared/components/tips/tip-parts";

import { getTeamMemberIdentity } from "../../utils/team-member-display";
import {
  getCompactTeamMemberFacts,
  getTeamMemberGender,
  getTeamMoves,
} from "../selected-pokemon/team-member-model";

/*
 * A roster Pokémon on its compact card, with where you met it said by its
 * ball and a mark when it breaks the Play's rules.
 */
export const TeamRosterCompactCard = ({
  brokenRules,
  detail,
  dropTarget,
  mechanics,
  member,
  onSelect,
  selected,
}: {
  brokenRules: string[];
  /* Where it stands, such as "Active slot 1". */
  detail: string;
  dropTarget: boolean;
  mechanics: GameMechanicsProfile;
  member: MainlinePlayTeamMember;
  onSelect: (member: MainlinePlayTeamMember) => void;
  selected: boolean;
}) => {
  const { ball, met, rows } = getCompactTeamMemberFacts(member, mechanics);

  return (
    <CompactPokemonCard
      ball={ball}
      ballNote={{
        missing: "Where you met it isn't recorded.",
        value: met && `Met: ${met}`,
      }}
      detail={detail}
      gender={getTeamMemberGender(member, mechanics)}
      identity={getTeamMemberIdentity(member)}
      imageUrl={getPlayTeamMemberImageUrl(member)}
      level={member.level}
      marks={
        brokenRules.length ? (
          <ExplanatoryTip
            triggerVariant="mark"
            triggerLabel={`Breaks this Play's rules: ${brokenRules.join(", ")}`}
            content={
              <TipNamed name="Breaks this Play's rules" tone="warn">
                <TipRows>
                  {brokenRules.map((rule) => (
                    <TipRow key={rule} name={rule} />
                  ))}
                </TipRows>
              </TipNamed>
            }
          >
            <WarningMark />
          </ExplanatoryTip>
        ) : null
      }
      moves={getTeamMoves(member.moves, mechanics.context.versionGroupId)}
      name={getPlayTeamMemberName(member)}
      nickname={member.nickname}
      onOpen={() => onSelect(member)}
      rows={rows}
      selected={selected}
      shiny={member.is_shiny === true}
      target={dropTarget}
      types={[member.primaryType, member.secondaryType].filter(
        (type) => type !== null,
      )}
    />
  );
};
