import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { cn } from "@/shared/utils/cn";

/*
 * The number of a step, wherever steps are counted (the front page's How it
 * works and Install, New Play, the road to a Plan's target): one 24px disc
 * in the blue that counts and says where you are. A step still ahead of you
 * is `quiet`. A step that is done shows a tick in its place (`done`), and
 * one done otherwise than asked keeps its number on the amber (`warn`).
 */
export const StepNumber = ({
  className,
  mark,
  number,
  quiet = false,
}: {
  className?: string;
  mark?: "done" | "warn";
  number: number;
  /* A step you haven't reached yet: the pale disc. */
  quiet?: boolean;
}) => (
  <span
    aria-hidden
    data-slot="step-number"
    className={cn(
      "copy-label grid size-6 shrink-0 place-items-center rounded-full tabular-nums",
      mark === "warn"
        ? "bg-warn-soft text-warn-ink"
        : quiet && mark !== "done"
          ? "bg-surface-2 text-ink-2"
          : "bg-calm text-white",
      className,
    )}
  >
    {mark === "done" ? (
      <AppIcon icon={appIcons.status.active} size="sm" className="stroke-3" />
    ) : (
      number
    )}
  </span>
);
