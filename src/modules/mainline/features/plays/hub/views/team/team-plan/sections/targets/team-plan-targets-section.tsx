import { tourTarget } from "@/config/tour";
import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { SectionHead } from "@/shared/components/page/section-head";

import { TeamPlanCardGrid } from "../../components/team-plan-card-grid";
import { TeamPlanTargetCard } from "./team-plan-target-card";

type TeamPlanTargetsSectionProps = {
  /*
   * On a phone: the six in the Roster's grid, so they show on the first
   * screen, with no section title (the Plan tab names the page).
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
        <SectionHead title="Planned team" titleId="team-plan-targets-title" />
      )}

      {comparisons.length ? (
        /* A target's card is the size of a team's. */
        <TeamPlanCardGrid compact={compact}>
          {comparisons.map((comparison) => (
            <li
              key={comparison.planMemberId}
              className="min-w-0"
              {...tourTarget("team-plan-card")}
            >
              <TeamPlanTargetCard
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
