import type { ReactNode } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { PageHeader } from "@/shared/components/page/page-header";
import { Button } from "@/shared/components/ui/button";
import { FactRow } from "@/shared/components/surfaces/fact-row";

import type { TeamRosterView } from "./team-roster-model";

const viewOptions = [
  {
    icon: <AppIcon icon={appIcons.views.display.grid} />,
    label: "Comfortable",
    value: "comfortable",
  },
  {
    icon: <AppIcon icon={appIcons.views.display.list} />,
    label: "Compact",
    value: "compact",
  },
] satisfies { icon: ReactNode; label: string; value: TeamRosterView }[];

/*
 * The page head: Team, one line of counts, how the roster is laid out, Share
 * and the page's main button.
 */
export const TeamRosterHead = ({
  canAdd,
  onAdd,
  onViewChange,
  share,
  summary,
  view,
}: {
  /* False once the team and the reserve are both full. */
  canAdd: boolean;
  onAdd: () => void;
  onViewChange: (view: TeamRosterView) => void;
  /* The team's Share, just before the main button. */
  share: ReactNode;
  /* Its counts, as facts set apart by space. */
  summary: string[];
  /* Null while there is no Pokémon to lay out: the switch waits for one. */
  view: TeamRosterView | null;
}) => {
  return (
    <PageHeader
      headingLevel="h2"
      title="Team"
      description={<FactRow facts={summary} />}
      className="pt-0 sm:pt-0"
      action={
        <>
          {view ? (
            <SegmentedControl
              ariaLabel="Roster view"
              variant="segment"
              size="sm"
              iconOnly
              options={viewOptions}
              value={view}
              onValueChange={onViewChange}
            />
          ) : null}
          {share}
          <Button
            type="button"
            disabled={!canAdd}
            onClick={onAdd}
            aria-label={
              canAdd ? undefined : "Add Pokémon: your team and reserve are full"
            }
          >
            <AppIcon icon={appIcons.actions.create} inline="start" />
            Add Pokémon
          </Button>
        </>
      }
    />
  );
};
