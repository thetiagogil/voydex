import { Progress } from "@/shared/components/ui/progress";

/*
 * How much of the Plan this Play has, one line under the Plan's name: the
 * targets done (you have the Pokémon the Plan asks for) in words and as the
 * bar, then how many are on their way (yours at an earlier stage), when any
 * are. Only what is done fills the bar.
 */
export const TeamPlanProgress = ({
  done,
  onItsWay,
  total,
}: {
  done: number;
  onItsWay: number;
  total: number;
}) => (
  <div className="flex max-w-md min-w-0 items-center gap-3">
    <p className="text-ink-2 copy-body shrink-0">
      <b className="text-ink font-extrabold tabular-nums">
        {done} of {total}
      </b>{" "}
      done
      {onItsWay
        ? `, ${onItsWay} ${onItsWay === 1 ? "on its way" : "on their way"}`
        : null}
    </p>
    <Progress
      aria-label="Targets done"
      value={done}
      max={Math.max(total, 1)}
      className="min-w-0 flex-1"
    />
  </div>
);
