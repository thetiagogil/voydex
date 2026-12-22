import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { PageHeader } from "@/shared/components/page/page-header";
import { Button } from "@/shared/components/ui/button";
import { FactRow } from "@/shared/components/surfaces/fact-row";

/* The page head: Team, one line of counts, and the page's main button. */
export const TeamRosterHead = ({
  canAdd,
  onAdd,
  summary,
}: {
  /* False once the team and the reserve are both full. */
  canAdd: boolean;
  onAdd: () => void;
  /* Its counts, as facts set apart by space. */
  summary: string[];
}) => {
  return (
    <PageHeader
      headingLevel="h2"
      title="Team"
      description={<FactRow facts={summary} />}
      className="pt-0 sm:pt-0"
      action={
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
      }
    />
  );
};
