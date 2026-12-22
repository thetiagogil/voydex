"use client";

import { useState } from "react";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { playTeamSize } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";
import {
  PokemonCollectorCard,
  collectorCardPhoneGridClassName,
} from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { PokemonEmptySlot } from "@/modules/reference/features/pokemon/components/pokemon-empty-slot";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FoldPanel } from "@/shared/components/surfaces/fold";
import { SectionHead } from "@/shared/components/page/section-head";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

import {
  getPastTeamMembers,
  getTeamRosterLayout,
  type TeamRosterGroup,
} from "./team-roster-model";

/*
 * One grid for every card on a phone's roster: three across from a 360px
 * phone (chosen 2026-12-04, the Team Planner's), two on a smaller one.
 */
const phoneCardGridClassName = collectorCardPhoneGridClassName;

/*
 * The Roster on a phone: the six as collector cards three across (the first
 * open place adds a Pokémon), then
 * the reserve as the same cards with one card that adds to it in place of
 * its empty ones, and the Pokémon that retired or were replaced folded
 * under Past members, in white. Every Pokémon opens its sheet on a tap;
 * nothing drags (its sheet's Move does that).
 */
export const TeamRosterPhoneSection = ({
  brokenRulesById,
  onAdd,
  onAddToReserve,
  onSelect,
  roster,
}: {
  /* The names of the Play's rules each Pokémon breaks, by its id. */
  brokenRulesById: Record<string, string[]>;
  onAdd: () => void;
  onAddToReserve: () => void;
  onSelect: (member: MainlinePlayTeamMember) => void;
  roster: MainlinePlayTeamMember[];
}) => {
  const { active, addPosition, reserve } = getTeamRosterLayout(roster);
  const past = getPastTeamMembers(roster);
  const [pastOpen, setPastOpen] = useState(false);

  return (
    <div className="grid min-w-0 content-start gap-6">
      <GroupSection
        count={active.filter((slot) => slot.member).length}
        group="active"
      >
        <ul className={phoneCardGridClassName}>
          {active.map(({ member, position }) => (
            <li key={position} className="min-w-0">
              {member ? (
                <RosterCard
                  brokenRules={brokenRulesById[member.play_pokemon_id ?? ""]}
                  detail={`Active slot ${position}`}
                  member={member}
                  onSelect={onSelect}
                />
              ) : position === addPosition ? (
                <PokemonEmptySlot
                  label="Add Pokémon"
                  text="Add Pokémon"
                  ring
                  onClick={onAdd}
                />
              ) : (
                <PokemonEmptySlot label={`Empty active slot ${position}`} />
              )}
            </li>
          ))}
        </ul>
      </GroupSection>

      {reserve ? (
        <GroupSection count={reserve.filled.length} group="reserve">
          <ul className={phoneCardGridClassName}>
            {reserve.filled.map(({ member, position }) => (
              <li key={position} className="min-w-0">
                <RosterCard
                  brokenRules={brokenRulesById[member.play_pokemon_id ?? ""]}
                  detail={`Reserve slot ${position}`}
                  member={member}
                  onSelect={onSelect}
                />
              </li>
            ))}
            {reserve.addPosition === null ? null : (
              <li className="min-w-0">
                <PokemonEmptySlot
                  label="Add to reserve"
                  text="Add to reserve"
                  ring
                  onClick={onAddToReserve}
                />
              </li>
            )}
          </ul>
        </GroupSection>
      ) : null}

      {past.length ? (
        <section aria-label="Past members" className="grid gap-3">
          <Button
            type="button"
            variant="quiet"
            className="justify-self-start"
            aria-expanded={pastOpen}
            aria-controls="team-past-members"
            onClick={() => setPastOpen((open) => !open)}
          >
            Past members{" "}
            <span className="text-ink-3 tabular-nums">{past.length}</span>
            <AppIcon
              icon={appIcons.actions.expand}
              inline="end"
              className={cn(
                "transition-transform motion-reduce:transition-none",
                pastOpen && "rotate-180",
              )}
            />
          </Button>
          <FoldPanel id="team-past-members" open={pastOpen}>
            <ul className={cn(phoneCardGridClassName, "pt-1")}>
              {past.map((member) => (
                <li key={member.play_pokemon_id} className="min-w-0">
                  <RosterCard
                    absent
                    detail={
                      member.roster_state_slug === "replaced"
                        ? "Replaced"
                        : "Retired"
                    }
                    member={member}
                    onSelect={onSelect}
                  />
                </li>
              ))}
            </ul>
          </FoldPanel>
        </section>
      ) : null}
    </div>
  );
};

/*
 * A Pokémon on the phone's roster: its collector card, the rules it breaks
 * on its corner, in white (`absent`) once it has left the team.
 */
const RosterCard = ({
  absent = false,
  brokenRules,
  detail,
  member,
  onSelect,
}: {
  absent?: boolean;
  brokenRules?: string[];
  detail: string;
  member: MainlinePlayTeamMember;
  onSelect: (member: MainlinePlayTeamMember) => void;
}) => (
  <PokemonCollectorCard
    size="lg"
    absent={absent ? "past" : undefined}
    imageUrl={getPlayTeamMemberImageUrl(member)}
    name={getPlayTeamMemberName(member)}
    level={member.level}
    types={[member.primaryType, member.secondaryType].filter(
      (type) => type !== null,
    )}
    shiny={member.is_shiny === true}
    onClick={() => onSelect(member)}
    detail={detail}
    warning={
      brokenRules?.length
        ? `Breaks this Play's rules: ${brokenRules.join(", ")}`
        : undefined
    }
  />
);

const groupTitles: Record<TeamRosterGroup, string> = {
  active: "Active team",
  reserve: "Reserve",
};

const GroupSection = ({
  children,
  count,
  group,
}: {
  children: React.ReactNode;
  count: number;
  group: TeamRosterGroup;
}) => {
  const headingId = `team-${group}-heading`;

  return (
    <section aria-labelledby={headingId}>
      <SectionHead
        headingLevel={3}
        titleId={headingId}
        title={groupTitles[group]}
        aside={`${count} / ${playTeamSize}`}
        className="mb-3"
      />
      {children}
    </section>
  );
};
