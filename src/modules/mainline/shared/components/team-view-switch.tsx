import type { ReactNode } from "react";

import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";

/*
 * How a team is laid out: `comfortable`, a collector card each, or
 * `compact`, a wide card each with its build and moves written out.
 */
export type TeamView = "comfortable" | "compact";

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
] satisfies { icon: ReactNode; label: string; value: TeamView }[];

/* Comfortable or Compact, for a page that shows a team. */
export const TeamViewSwitch = ({
  ariaLabel,
  onViewChange,
  view,
}: {
  ariaLabel: string;
  onViewChange: (view: TeamView) => void;
  view: TeamView;
}) => (
  <SegmentedControl
    ariaLabel={ariaLabel}
    variant="segment"
    size="sm"
    iconOnly
    options={viewOptions}
    value={view}
    onValueChange={onViewChange}
  />
);
