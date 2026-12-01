"use client";

import { useState } from "react";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { playTeamSize } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";
import {
  PokemonAvatarSlot,
  PokemonAvatarTile,
} from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { PokemonEmptySlot } from "@/modules/reference/features/pokemon/components/pokemon-empty-slot";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { FoldPanel } from "@/shared/components/fold";
import { SectionHead } from "@/shared/components/section-head";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

import {
  getPastTeamMembers,
  getTeamRosterSlots,
  type TeamRosterGroup,
} from "./team-roster-model";

const brokenRulesWarning = (brokenRules: string[] | undefined) =>
  brokenRules?.length
    ? `Breaks this Play's rules: ${brokenRules.join(", ")}`
    : undefined;

/*
 * The Roster on a phone, so the team fits the first screen: the six as
 * collector cards three across, the reserve as one row of small Pokémon
 * with one add tile in place of its empty slots, and the Pokémon that
 * retired or were replaced folded under Past members. Every Pokémon opens
 * its sheet on a tap; nothing drags (its sheet's Move does that).
 */
export const TeamRosterPhoneSection = ({
  brokenRulesById,
  onAddToReserve,
  onSelect,
  roster,
}: {
  /* The names of the Play's rules each Pokémon breaks, by its id. */
  brokenRulesById: Record<string, string[]>;
  onAddToReserve: () => void;
  onSelect: (member: MainlinePlayTeamMember) => void;
  roster: MainlinePlayTeamMember[];
}) => {
  const active = getTeamRosterSlots(roster, "active");
  const reserve = getTeamRosterSlots(roster, "reserve").flatMap(
    ({ member, position }) => (member ? [{ member, position }] : []),
  );
  const past = getPastTeamMembers(roster);
  const [pastOpen, setPastOpen] = useState(false);

  return (
    <div className="grid min-w-0 content-start gap-6">
      <GroupSection
        count={active.filter((slot) => slot.member).length}
        group="active"
      >
        <ul className="grid grid-cols-3 gap-2">
          {active.map(({ member, position }) => (
            <li key={position} className="min-w-0">
              {member ? (
                <PokemonCollectorCard
                  size="lg"
                  imageUrl={getPlayTeamMemberImageUrl(member)}
                  name={getPlayTeamMemberName(member)}
                  level={member.level}
                  types={[member.primaryType, member.secondaryType].filter(
                    (type) => type !== null,
                  )}
                  shiny={member.is_shiny === true}
                  onClick={() => onSelect(member)}
                  detail={`Active slot ${position}`}
                  warning={brokenRulesWarning(
                    brokenRulesById[member.play_pokemon_id ?? ""],
                  )}
                />
              ) : (
                <PokemonEmptySlot
                  label={`Empty active slot ${position}`}
                  className="text-13"
                />
              )}
            </li>
          ))}
        </ul>
      </GroupSection>

      <GroupSection count={reserve.length} group="reserve">
        <ul className="grid grid-cols-6 gap-2">
          {reserve.map(({ member, position }) => (
            <li key={position} className="min-w-0">
              <PokemonAvatarTile
                detail={`Reserve slot ${position}`}
                imageUrl={getPlayTeamMemberImageUrl(member)}
                level={member.level}
                name={getPlayTeamMemberName(member)}
                onClick={() => onSelect(member)}
                typeSlug={member.primaryType?.slug ?? null}
                warning={brokenRulesWarning(
                  brokenRulesById[member.play_pokemon_id ?? ""],
                )}
              />
            </li>
          ))}
          {reserve.length < playTeamSize ? (
            <li className="min-w-0">
              <PokemonAvatarSlot
                label="Add Pokémon to the reserve"
                onClick={onAddToReserve}
              />
            </li>
          ) : null}
        </ul>
      </GroupSection>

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
            Past members · {past.length}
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
            <ul className="grid grid-cols-6 gap-2 pt-1">
              {past.map((member) => (
                <li key={member.play_pokemon_id} className="min-w-0">
                  <PokemonAvatarTile
                    detail={
                      member.roster_state_slug === "replaced"
                        ? "Replaced"
                        : "Retired"
                    }
                    imageUrl={getPlayTeamMemberImageUrl(member)}
                    level={member.level}
                    name={getPlayTeamMemberName(member)}
                    onClick={() => onSelect(member)}
                    typeSlug={member.primaryType?.slug ?? null}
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
