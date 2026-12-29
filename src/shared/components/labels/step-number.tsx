import { cn } from "@/shared/utils/cn";

/*
 * The number of a step, wherever steps are counted (the front page's How it
 * works and Install, New Play, a place's visits in Story): one 24px disc in the blue that counts and
 * says where you are. A step still ahead of you in a flow is `quiet`.
 */
export const StepNumber = ({
  className,
  number,
  quiet = false,
}: {
  className?: string;
  number: number;
  /* A step you haven't reached yet: the pale disc. */
  quiet?: boolean;
}) => (
  <span
    aria-hidden
    data-slot="step-number"
    className={cn(
      "copy-label grid size-6 shrink-0 place-items-center rounded-full tabular-nums",
      quiet ? "bg-surface-2 text-ink-2" : "bg-calm text-white",
      className,
    )}
  >
    {number}
  </span>
);
