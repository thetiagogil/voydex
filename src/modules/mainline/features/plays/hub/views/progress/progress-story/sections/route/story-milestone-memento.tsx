import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { getPlayTeamSnapshotMemberName } from "@/modules/mainline/features/plays/shared/data/play-team-snapshot";

import type { StoryMilestone } from "../../types";

/*
 * What you got at a recorded milestone, on its stop's right (#199):
 * the Pokémon you chose (your first partner, the fossil's), as its portrait,
 * and the team you had then, small. Nothing when neither was recorded.
 */
export const StoryMilestoneMemento = ({
  milestone,
}: {
  milestone: StoryMilestone;
}) => {
  const team = milestone.snapshotMembers;
  const choice = milestone.decisionOptions.find(
    (option) => option.id === milestone.selectedDecisionId,
  );

  if (!milestone.selectedDecisionLabel && !team.length) {
    return null;
  }

  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 py-1">
      {/* The Pokémon you chose, as its portrait; a choice without one, by name. */}
      {choice?.imageUrl ? (
        <PokemonAvatar
          className="bubble size-10"
          imageUrl={choice.imageUrl}
          name={choice.speciesName ?? choice.label}
          typeSlugs={choice.typeSlugs}
        />
      ) : milestone.selectedDecisionLabel ? (
        <span className="text-ink-2 copy-label">
          {milestone.selectedDecisionLabel}
        </span>
      ) : null}
      {team.length ? (
        <span className="flex -space-x-1">
          <span className="sr-only">
            Your team then: {team.map(getPlayTeamSnapshotMemberName).join(", ")}
          </span>
          {team.map((member) => (
            <PokemonAvatar
              key={`${member.position}-${member.speciesName}-${member.formName ?? ""}`}
              className="bubble size-7"
              decorative
              imageUrl={member.imageUrl}
              name={getPlayTeamSnapshotMemberName(member)}
              typeSlugs={member.typeSlugs}
            />
          ))}
        </span>
      ) : null}
    </span>
  );
};
