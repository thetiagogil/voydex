import type { ReactNode } from "react";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { getItemImageUrl } from "@/modules/reference/features/items/data/item-images";
import { NatureEffect } from "@/modules/reference/features/pokemon/components/nature-effect";
import type {
  MemberBattle,
  MemberBattleForm,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { TipNamed } from "@/shared/components/tips/tip-parts";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { cn } from "@/shared/utils/cn";

import {
  getBattleMoves,
  getTeamMemberFacts,
  getTeamMoves,
} from "./team-member-model";
import { TeamMemberMoves } from "./team-member-moves";

/*
 * What a Pokémon of yours has recorded, under its head: its facts, what it
 * knows and your note. The panel beside the roster and the sheet's view draw
 * the same one. In a battle form its ability and moves become the form's,
 * with a note when what it holds or knows can't reach it.
 */
export const TeamMemberRecord = ({
  battle,
  battleForm,
  className,
  mechanics,
  member,
  notice,
}: {
  /* Its battle forms and Z-Moves in this game; null when it has none. */
  battle: MemberBattle | null;
  /* The battle form it shows (`useBattleFormPick`); null for its own. */
  battleForm: MemberBattleForm | null;
  className?: string;
  mechanics: GameMechanicsProfile;
  member: MainlinePlayTeamMember;
  /* A note over its facts, such as the rules it breaks. */
  notice?: ReactNode;
}) => {
  const facts = getTeamMemberFacts(member, mechanics, battleForm);
  const moves = battleForm?.maxMoves
    ? getBattleMoves(battleForm.maxMoves)
    : getTeamMoves(member.moves);
  const zMoves = battle?.zCrystal && !battleForm ? battle.zMoves : null;

  return (
    <div className={className}>
      {battleForm?.warning ? (
        <Alert role="status" variant="warning" className="mt-4.5">
          <AppIcon icon={appIcons.status.warning} />
          <AlertDescription className="text-pretty">
            {battleForm.warning}
          </AlertDescription>
        </Alert>
      ) : null}
      {notice}

      {[
        facts.filter((fact) => fact.section !== "met"),
        facts.filter((fact) => fact.section === "met"),
      ].map((group, index) =>
        group.length ? (
          <dl
            key={index === 0 ? "details" : "met"}
            className={cn(
              "grid gap-x-4 gap-y-4 sm:grid-cols-2",
              index === 0 ? "mt-5 pt-4.5" : "mt-3.5",
            )}
          >
            {group.map((fact) => (
              <div key={fact.label} className="min-w-0">
                <dt className="text-ink-2 copy-label flex h-5 items-center gap-1.5">
                  {fact.label}
                </dt>
                <dd
                  className={cn(
                    "text-15 mt-0.5 flex min-h-6 items-center gap-2 wrap-break-word",
                    fact.empty ? "text-ink-3 font-semibold" : "font-extrabold",
                  )}
                >
                  {fact.item ? (
                    <ItemIcon
                      kind={fact.item.kind}
                      name={fact.value}
                      src={getItemImageUrl(fact.item.slug)}
                    />
                  ) : null}
                  {fact.detail || fact.info ? (
                    <span className="min-w-0">
                      <ExplanatoryTip
                        content={
                          <TipNamed
                            leading={
                              fact.item ? (
                                <ItemIcon
                                  kind={fact.item.kind}
                                  name={fact.value}
                                  src={getItemImageUrl(fact.item.slug)}
                                />
                              ) : undefined
                            }
                            name={fact.value}
                            sub={fact.label}
                          >
                            {fact.detail ?? fact.info}
                          </TipNamed>
                        }
                      >
                        {fact.value}
                      </ExplanatoryTip>
                    </span>
                  ) : (
                    <span className="min-w-0">{fact.value}</span>
                  )}
                </dd>
                {fact.nature ? (
                  <dd className="mt-0.5">
                    <NatureEffect
                      increased={fact.nature.increased}
                      decreased={fact.nature.decreased}
                      size="label"
                    />
                  </dd>
                ) : null}
                {/* One line, so a long effect never moves the rows below; the name opens it all. */}
                {fact.detail ? (
                  <dd className="text-ink-2 copy-meta h-5 truncate leading-5">
                    {fact.detail}
                  </dd>
                ) : null}
              </div>
            ))}
          </dl>
        ) : null,
      )}

      {moves.length ? (
        <TeamMemberMoves
          moves={moves}
          title={battleForm?.maxMoves ? "Max Moves" : "Moves"}
        />
      ) : null}

      {zMoves && battle?.zCrystal ? (
        <TeamMemberMoves
          empty={`None of its moves can use ${battle.zCrystal.name}.`}
          moves={getBattleMoves(zMoves)}
          title={`Z-Moves with ${battle.zCrystal.name}`}
        />
      ) : null}

      {member.personal_notes ? (
        <p className="tile text-ink-2 copy-body mt-4.5 leading-relaxed">
          “{member.personal_notes}”
        </p>
      ) : null}
    </div>
  );
};
