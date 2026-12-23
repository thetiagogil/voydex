"use client";

import { useState } from "react";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FoldPanel } from "@/shared/components/surfaces/fold";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

import { TeamRosterCard, TeamRosterGrid } from "./team-roster-card";
import { getPastTeamMembers } from "./team-roster-model";

/*
 * The Pokémon that retired or were replaced, folded under the roster in
 * white. Nothing at all until one has left. Phones only.
 */
export const TeamPastMembers = ({
  onSelect,
  roster,
}: {
  onSelect: (member: MainlinePlayTeamMember) => void;
  roster: MainlinePlayTeamMember[];
}) => {
  const [open, setOpen] = useState(false);
  const past = getPastTeamMembers(roster);

  if (!past.length) {
    return null;
  }

  return (
    <section aria-label="Past members" className="grid gap-3">
      <Button
        type="button"
        variant="quiet"
        className="justify-self-start"
        aria-expanded={open}
        aria-controls="team-past-members"
        onClick={() => setOpen((current) => !current)}
      >
        Past members{" "}
        <span className="text-ink-3 tabular-nums">{past.length}</span>
        <AppIcon
          icon={appIcons.actions.expand}
          inline="end"
          className={cn(
            "transition-transform motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </Button>
      <FoldPanel id="team-past-members" open={open}>
        <TeamRosterGrid className="pt-1">
          {past.map((member) => (
            <li key={member.play_pokemon_id} className="min-w-0">
              <TeamRosterCard
                detail={
                  member.roster_state_slug === "replaced"
                    ? "Replaced"
                    : "Retired"
                }
                member={member}
                onSelect={onSelect}
                past
              />
            </li>
          ))}
        </TeamRosterGrid>
      </FoldPanel>
    </section>
  );
};
