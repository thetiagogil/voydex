import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { cn } from "@/shared/utils/cn";

/*
 * The one set of marks for where a Plan's part stands, on a target's line
 * under its card and in the sheet's checklist: a blue tick for what is
 * done, a blue ring with a dot for a target on its way, amber where it differs
 * from the Plan, an empty ring for what is still to do.
 */
export const teamPlanMarks = {
  differs: {
    className: "text-warn-ink",
    icon: appIcons.status.warning,
  },
  done: {
    className: "text-calm",
    icon: appIcons.product.collected,
  },
  progress: {
    className: "text-calm",
    icon: appIcons.product.inProgress,
  },
  todo: {
    className: "text-ink-3",
    icon: appIcons.product.uncollected,
  },
} as const;

export type TeamPlanMarkState = keyof typeof teamPlanMarks;

/* A mark, unread: the words beside it say the same. */
export const TeamPlanMark = ({
  className,
  size = "md",
  state,
}: {
  className?: string;
  size?: "md" | "sm";
  state: TeamPlanMarkState;
}) => (
  <AppIcon
    icon={teamPlanMarks[state].icon}
    size={size}
    aria-hidden
    className={cn("shrink-0", teamPlanMarks[state].className, className)}
  />
);
