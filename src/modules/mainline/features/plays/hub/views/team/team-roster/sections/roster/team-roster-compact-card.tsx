"use client";

import { useId } from "react";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { getItemImageUrl } from "@/modules/reference/features/items/data/item-images";
import { MoveRows } from "@/modules/reference/features/moves/components/move-rows";
import { GenderIcon } from "@/modules/reference/features/pokemon/components/gender-icon";
import { NatureEffect } from "@/modules/reference/features/pokemon/components/nature-effect";
import { PokemonWideCard } from "@/modules/reference/features/pokemon/components/pokemon-wide-card";
import { WarningMark } from "@/shared/components/labels/corner-bubble";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { TipNamed, TipRow, TipRows } from "@/shared/components/tips/tip-parts";
import { cn } from "@/shared/utils/cn";

import { getTeamMemberIdentity } from "../../utils/team-member-display";
import { TeamMemberFactValue } from "../selected-pokemon/team-member-fact-value";
import {
  getCompactTeamMemberFacts,
  getTeamMemberGender,
  getTeamMoves,
} from "../selected-pokemon/team-member-model";

/*
 * A roster Pokémon on one card for a quick look at the whole team: its
 * nature and ability (what its game has) and its moves, with its ball before
 * its name and its held item on its picture. Hovering either says what it
 * is. A nickname stands alone, with no species beside it. The card opens the
 * Pokémon's sheet, which has the rest.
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
  const movesId = useId();
  const name = getPlayTeamMemberName(member);
  const gender = getTeamMemberGender(member, mechanics);
  const { ball, heldItem, met, rows } = getCompactTeamMemberFacts(
    member,
    mechanics,
  );
  const moves = getTeamMoves(member.moves);

  return (
    <PokemonWideCard
      imageUrl={getPlayTeamMemberImageUrl(member)}
      name={name}
      onOpen={() => onSelect(member)}
      openLabel={[
        `${name}${member.level ? ` Lv. ${member.level}` : ""}`,
        /* The picture's words, for a nickname. */
        member.nickname ? getTeamMemberIdentity(member) : null,
        member.is_shiny ? "Shiny" : null,
        detail,
      ]
        .filter((part) => part !== null)
        .join(", ")}
      selected={selected}
      shiny={member.is_shiny === true}
      target={dropTarget}
      types={[member.primaryType, member.secondaryType].filter(
        (type) => type !== null,
      )}
      line={
        <FactRow
          as="p"
          className="gap-x-2"
          wrap={false}
          facts={[
            member.level ? `Lv. ${member.level}` : null,
            gender ? <GenderIcon gender={gender} labelled /> : null,
            /* A nickname stands alone: its picture says what it is. */
            member.nickname ? null : getTeamMemberIdentity(member),
          ]}
        />
      }
      ball={
        ball ? (
          <ExplanatoryTip
            triggerVariant="mark"
            triggerLabel={[ball.value, met && `Met: ${met}`]
              .filter(Boolean)
              .join(", ")}
            content={
              <TipNamed name={ball.value}>
                {met ? `Met: ${met}` : "Where you met it isn't recorded."}
              </TipNamed>
            }
          >
            <ItemIcon
              kind="ball"
              name={ball.value}
              src={getItemImageUrl(ball.item?.slug)}
            />
          </ExplanatoryTip>
        ) : null
      }
      item={
        heldItem ? (
          <ExplanatoryTip
            triggerVariant="raised"
            triggerLabel={`Held item: ${heldItem.value}`}
            content={
              <TipNamed name={heldItem.value} sub={heldItem.label}>
                {heldItem.info}
              </TipNamed>
            }
          >
            <ItemIcon
              kind="held"
              name={heldItem.value}
              src={getItemImageUrl(heldItem.item?.slug)}
              className="size-6"
            />
          </ExplanatoryTip>
        ) : null
      }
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
      facts={
        rows.length ? (
          <dl className="mt-2.5 grid gap-1">
            {rows.map((fact) => (
              <div
                key={fact.label}
                className="grid min-h-6 grid-cols-[4.25rem_minmax(0,1fr)] items-center gap-2"
              >
                <dt className="text-ink-tint copy-meta">{fact.label}</dt>
                <dd
                  className={cn(
                    "copy-label flex min-w-0 items-center gap-1.5",
                    fact.empty && "text-ink-tint",
                    /* Words that open a tip stand over the card's button. */
                    (fact.detail || fact.info) && "relative z-20",
                  )}
                >
                  <TeamMemberFactValue fact={fact} oneLine />
                  {fact.nature ? (
                    <NatureEffect
                      increased={fact.nature.increased}
                      decreased={fact.nature.decreased}
                    />
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        ) : null
      }
      moves={
        moves.length ? (
          <div className="relative z-20">
            <p id={movesId} className="sr-only">
              Moves of {name}
            </p>
            <MoveRows labelledBy={movesId} moves={moves} size="sm" />
          </div>
        ) : (
          <p className="text-ink-tint copy-note">No moves recorded</p>
        )
      }
    />
  );
};
