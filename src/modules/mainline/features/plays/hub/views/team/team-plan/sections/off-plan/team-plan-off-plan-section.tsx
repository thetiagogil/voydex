import { appRoutes } from "@/config/routes";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { SectionHead } from "@/shared/components/page/section-head";

import { TeamPlanCardGrid } from "../../components/team-plan-card-grid";

const groups = [
  { icon: appIcons.product.caught, key: "active", title: "On the team" },
  { icon: appIcons.product.reserve, key: "reserve", title: "In reserve" },
] as const;

/*
 * v3 "Outside the Plan": what this Play recorded that isn't one of the
 * Plan's targets, on the team and in reserve. Each is the Roster's card in
 * the targets' grid, so a Pokémon here is the size of the targets above
 * and draws its picture where they do, and opens it in the Roster as a
 * team card on the Overview does. A group with nothing in it is not drawn.
 */
export const TeamPlanOffPlanSection = ({
  compact = false,
  members,
  playId,
}: {
  /* On a phone: the Roster's grid, as the targets'. */
  compact?: boolean;
  members: MainlinePlayTeamMember[];
  playId: string;
}) => (
  <section aria-labelledby="team-plan-off-plan-title" className="grid gap-4">
    <SectionHead
      title="Outside the Plan"
      titleId="team-plan-off-plan-title"
      aside="Caught, but not in the Plan"
    />
    {groups.map((group) => {
      const groupMembers = members.filter(
        (member) => member.roster_state_slug === group.key,
      );
      const headingId = `off-plan-${group.key}`;

      if (!groupMembers.length) {
        return null;
      }

      return (
        <section
          key={group.key}
          aria-labelledby={headingId}
          className="grid gap-3"
        >
          <h3
            id={headingId}
            className="text-ink-3 copy-label flex items-center gap-2 font-sans tracking-normal"
          >
            <AppIcon icon={group.icon} />
            {group.title}
            <span className="tabular-nums">{groupMembers.length}</span>
          </h3>
          <TeamPlanCardGrid compact={compact}>
            {groupMembers.map((member) => (
              <li key={member.play_pokemon_id} className="min-w-0">
                <PokemonCollectorCard
                  size="lg"
                  href={appRoutes.mainlinePlayTeamPokemon(
                    playId,
                    member.play_pokemon_id,
                  )}
                  imageUrl={getPlayTeamMemberImageUrl(member)}
                  name={getPlayTeamMemberName(member)}
                  level={member.level}
                  shiny={member.is_shiny === true}
                  types={[member.primaryType, member.secondaryType].filter(
                    (type) => type !== null,
                  )}
                />
              </li>
            ))}
          </TeamPlanCardGrid>
        </section>
      );
    })}
  </section>
);
