import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { StepNumber } from "@/shared/components/step-number";
import { cn } from "@/shared/utils/cn";

/*
 * Where you are in a few steps (New Play): the step you're on is the blue
 * disc, a step ahead stays quiet, and a finished step is a tick that takes
 * you back. On a phone a step shows its mark alone, the one you're on keeps
 * its word.
 */
export const StepTrail = ({
  className,
  current,
  labels,
  onStepChange,
}: {
  className?: string;
  /* The step you're on, counted from 1. */
  current: number;
  labels: readonly string[];
  onStepChange: (step: number) => void;
}) => (
  <ol
    aria-label="Steps"
    className={cn("flex items-center justify-center gap-1.5", className)}
  >
    {labels.map((label, index) => {
      const number = index + 1;
      const isDone = number < current;
      const isCurrent = number === current;

      return (
        <li key={label} className="flex items-center gap-1.5">
          {number > 1 ? (
            <span
              aria-hidden
              className="bg-line mr-1 h-0.5 w-4 rounded-full sm:w-6"
            />
          ) : null}
          {isDone ? (
            <button
              type="button"
              onClick={() => onStepChange(number)}
              /* On a phone it is its tick alone: the reach makes it a 44px tap. */
              className="text-calm-ink copy-label hover:bg-surface focus-ring relative inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 max-md:after:absolute max-md:after:-inset-x-1.5 max-md:after:-inset-y-1 max-md:after:content-['']"
            >
              <AppIcon
                icon={appIcons.status.active}
                size="sm"
                strokeWidth={3}
              />
              <span className="max-sm:sr-only">{label}</span>
            </button>
          ) : (
            <span
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "copy-label inline-flex h-9 items-center gap-1.5 px-2",
                isCurrent ? "text-ink" : "text-ink-2",
              )}
            >
              <StepNumber number={number} quiet={!isCurrent} />
              <span className={isCurrent ? undefined : "max-sm:sr-only"}>
                {label}
              </span>
            </span>
          )}
        </li>
      );
    })}
  </ol>
);
