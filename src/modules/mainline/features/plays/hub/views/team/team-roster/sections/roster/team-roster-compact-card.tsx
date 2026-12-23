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
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { WarningMark } from "@/shared/components/labels/corner-bubble";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import {
  TipNamed,
  TipRow,
  TipRows,
  TipScroll,
  TipText,
} from "@/shared/components/tips/tip-parts";
import { cn } from "@/shared/utils/cn";

import { TeamMemberFactValue } from "../selected-pokemon/team-member-fact-value";
import {
  getCompactTeamMemberFacts,
  getTeamMemberGender,
  getTeamMemberMeta,
  getTeamMoves,
} from "../selected-pokemon/team-member-model";

/*
 * A roster Pokémon with all it has recorded on one card, so a whole team
 * reads without opening anything: its nature, ability, held item and Tera
 * Type (what its game has), and its moves. A broken rule, your note, and its
 * ball with where you met it stand behind small marks. The card opens the
 * Pokémon's sheet.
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
  const { caught, rows } = getCompactTeamMemberFacts(member, mechanics);
  const moves = getTeamMoves(member.moves);

  return (
    <PokemonWideCard
      imageUrl={getPlayTeamMemberImageUrl(member)}
      name={name}
      onOpen={() => onSelect(member)}
      openLabel={[
        `${name}${member.level ? ` Lv. ${member.level}` : ""}`,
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
            /* Its species under a nickname, or its form: the level is said. */
            ...getTeamMemberMeta({ ...member, level: null }),
          ]}
        />
      }
      marks={
        brokenRules.length || member.personal_notes || caught ? (
          <>
            {brokenRules.length ? (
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
            ) : null}
            {member.personal_notes ? (
              <ExplanatoryTip
                triggerVariant="mark"
                triggerLabel={`Your note on ${name}`}
                content={
                  <TipNamed name="Your note">
                    <TipScroll>
                      <TipText>{member.personal_notes}</TipText>
                    </TipScroll>
                  </TipNamed>
                }
              >
                <AppIcon
                  icon={appIcons.product.note}
                  size="md"
                  className="text-ink-tint"
                />
              </ExplanatoryTip>
            ) : null}
            {caught ? (
              <ExplanatoryTip
                triggerVariant="mark"
                triggerLabel={[
                  caught.ball?.value,
                  caught.met && `Met: ${caught.met}`,
                ]
                  .filter(Boolean)
                  .join(", ")}
                content={
                  <TipNamed name={caught.ball?.value ?? "Where you met it"}>
                    {caught.met ?? "Where you met it isn't recorded."}
                  </TipNamed>
                }
              >
                {caught.ball ? (
                  <ItemIcon
                    kind="ball"
                    name={caught.ball.value}
                    src={getItemImageUrl(caught.ball.item?.slug ?? null)}
                  />
                ) : (
                  <AppIcon
                    icon={appIcons.product.location}
                    size="md"
                    className="text-ink-tint"
                  />
                )}
              </ExplanatoryTip>
            ) : null}
          </>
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
