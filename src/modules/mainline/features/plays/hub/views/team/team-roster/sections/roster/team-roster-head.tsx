import type { ReactNode } from "react";

import { tourTarget } from "@/config/tour";
import {
  TeamViewSwitch,
  type TeamView,
} from "@/modules/mainline/shared/components/team-view-switch";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { PageHeader } from "@/shared/components/page/page-header";
import { Button } from "@/shared/components/ui/button";
import { FactRow } from "@/shared/components/surfaces/fact-row";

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
  onViewChange: (view: TeamView) => void;
  /* The team's Share, just before the main button. */
  share: ReactNode;
  /* Its counts, as facts set apart by space. */
  summary: string[];
  /* Null while there is no Pokémon to lay out: the switch waits for one. */
  view: TeamView | null;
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
            <TeamViewSwitch
              ariaLabel="Roster view"
              view={view}
              onViewChange={onViewChange}
            />
          ) : null}
          {share}
          <Button
            type="button"
            disabled={!canAdd}
            onClick={onAdd}
            {...tourTarget("team-add")}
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
