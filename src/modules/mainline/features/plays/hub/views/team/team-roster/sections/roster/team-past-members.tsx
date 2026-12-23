import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { FoldSection } from "@/shared/components/surfaces/fold";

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
  const past = getPastTeamMembers(roster);

  if (!past.length) {
    return null;
  }

  return (
    <section aria-label="Past members">
      <FoldSection
        id="team-past-members"
        label={
          <>
            Past members{" "}
            <span className="text-ink-3 tabular-nums">{past.length}</span>
          </>
        }
      >
        <TeamRosterGrid>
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
      </FoldSection>
    </section>
  );
};
