import type { SharedTeamMember } from "@/modules/mainline/features/plans/shared-team/data/shared-team-model";
import { CompactPokemonCard } from "@/modules/mainline/shared/components/compact-pokemon-card";
import type { TeamView } from "@/modules/mainline/shared/components/team-view-switch";
import { getCompactPokemonFacts } from "@/modules/mainline/shared/utils/compact-pokemon-facts";
import {
  collectorCardPhoneGridClassName,
  PokemonCollectorCard,
} from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { cn } from "@/shared/utils/cn";

/*
 * A shared team as the roster draws one: a collector card each, or a wide
 * card each with its build and moves. Either opens the Pokémon's sheet.
 */
export const SharedTeamCards = ({
  members,
  onOpen,
  view,
}: {
  members: readonly SharedTeamMember[];
  onOpen: (member: SharedTeamMember) => void;
  view: TeamView;
}) => (
  <ul
    aria-label="The team"
    className={
      view === "compact"
        ? "grid gap-4 lg:grid-cols-2"
        : cn(
            collectorCardPhoneGridClassName,
            "md:grid-cols-3 md:gap-4 lg:grid-cols-6",
          )
    }
  >
    {members.map((member) => {
      const card = {
        detail: `Slot ${member.slot}`,
        imageUrl: member.imageUrl,
        level: member.level,
        name: member.nickname ?? member.name,
        shiny: member.isShiny,
        types: member.types,
      };

      return (
        <li key={member.slot} className="min-w-0">
          {view === "compact" ? (
            <CompactPokemonCard
              {...card}
              {...getCompactPokemonFacts(member.facts)}
              gender={member.gender}
              identity={member.nickname ? member.name : null}
              moves={member.moves}
              nickname={member.nickname}
              onOpen={() => onOpen(member)}
            />
          ) : (
            <PokemonCollectorCard
              {...card}
              size="lg"
              onClick={() => onOpen(member)}
            />
          )}
        </li>
      );
    })}
  </ul>
);
