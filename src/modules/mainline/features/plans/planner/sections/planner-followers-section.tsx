import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";

/*
 * How many Plays follow this Plan, in one quiet line, in the words its card
 * in the Planner uses ("Used by 2 Plays"): locked while it reads
 * (Unlock to edit sits where Save does), and once unlocked, that saving
 * updates their comparison. The ⋯ menu's See Plays lists them.
 */
export const PlannerFollowersSection = ({
  count,
  locked,
}: {
  count: number;
  locked: boolean;
}) => {
  const plays = `${count} ${count === 1 ? "Play" : "Plays"}`;

  return (
    <p className="text-ink-tint copy-note flex items-center gap-1.5">
      <AppIcon
        icon={locked ? appIcons.status.locked : appIcons.milestones.story}
        size="sm"
      />
      {locked
        ? `Locked: used by ${plays}.`
        : `Used by ${plays}. Saving updates ${count === 1 ? "its" : "their"} comparison.`}
    </p>
  );
};
