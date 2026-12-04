import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { SectionHead } from "@/shared/components/section-head";

import { TeamPlanCardGrid } from "../../components/team-plan-card-grid";
import { TeamPlanTargetCard } from "./team-plan-target-card";

type TeamPlanTargetsSectionProps = {
  /*
   * On a phone: the six as the Roster's cards, in the Roster's grid with no
   * words under them, so they show on the first screen.
   */
  compact?: boolean;
  comparisons: MainlinePlayTeamPlanMemberComparison[];
  mechanics: GameMechanicsProfile;
  onSelect: (comparison: MainlinePlayTeamPlanMemberComparison) => void;
  /* Planned forms only another game has, by form id, with its name. */
  otherVersionExclusives: Record<number, string>;
};

/* A grid of cards keeps its heading on the page: the Plan's targets. */
export const TeamPlanTargetsSection = ({
  compact = false,
  comparisons,
  mechanics,
  onSelect,
  otherVersionExclusives,
}: TeamPlanTargetsSectionProps) => {
  return (
    <section aria-labelledby="team-plan-targets-title" className="grid gap-4">
      {compact ? (
        <h2 id="team-plan-targets-title" className="sr-only">
          Planned team
        </h2>
      ) : (
        <SectionHead
          title="Planned team"
          titleId="team-plan-targets-title"
          aside={
            comparisons.length
              ? "Choose a target to compare it with what you recorded"
              : undefined
          }
        />
      )}

      {comparisons.length ? (
        /* A target's card is the size of a team's. */
        <TeamPlanCardGrid compact={compact}>
          {comparisons.map((comparison) => (
            <li key={comparison.planMemberId} className="min-w-0">
              <TeamPlanTargetCard
                compact={compact}
                comparison={comparison}
                mechanics={mechanics}
                onSelect={onSelect}
                otherVersionName={
                  otherVersionExclusives[comparison.plannedFormId] ?? null
                }
              />
            </li>
          ))}
        </TeamPlanCardGrid>
      ) : (
        <p className="empty-slot text-ink-3 copy-note rounded-lg p-6 text-center">
          This Plan has no planned Pokémon yet.
        </p>
      )}
    </section>
  );
};
