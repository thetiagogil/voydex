import { Progress } from "@/shared/components/ui/progress";

/*
 * How much of the Plan this Play has: its targets found, in words and as
 * the progress bar, one line under the Plan's name. Found counts a target
 * on its way (an earlier stage) as much as one you have exactly: the cards
 * show which is which.
 */
export const TeamPlanProgress = ({
  found,
  total,
}: {
  found: number;
  total: number;
}) => (
  <div className="flex max-w-md min-w-0 items-center gap-3">
    <p className="text-ink-2 copy-body shrink-0">
      <b className="text-ink font-extrabold tabular-nums">
        {found} of {total}
      </b>{" "}
      found
    </p>
    <Progress
      aria-label="Targets found"
      value={found}
      max={Math.max(total, 1)}
      className="min-w-0 flex-1"
    />
  </div>
);
