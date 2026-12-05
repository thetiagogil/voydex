import {
  getPlayCombinedPercent,
  getPlayProgressNote,
} from "@/modules/mainline/features/plays/shared/utils/play-overall-progress";
import type { PlayBrowseProgress } from "@/modules/mainline/features/plays/shared/types";
import { ProgressDonut } from "@/shared/components/progress-donut";
import { Progress } from "@/shared/components/ui/progress";
import { cn } from "@/shared/utils/cn";

type PlayCardProgressProps = {
  className?: string;
  /*
   * `ring` on a wide card, beside the team. `bar` where a ring has no room
   * to read (the grid, a phone's cards and rows): the thick bar with its
   * figure inside, so a list of them lines up.
   */
  form?: "bar" | "ring";
  progress: PlayBrowseProgress;
  size?: "md" | "sm";
};

/*
 * One figure for how far along the Play is: the average of the parts it
 * tracks (Story, Pokédex, Collectibles), so a long list stays light. No
 * word beside it: every card has one, and the Play's own pages break it down.
 */
export const PlayCardProgress = ({
  className,
  form = "ring",
  progress,
  size = "md",
}: PlayCardProgressProps) => {
  const percent = getPlayCombinedPercent(progress);

  if (percent === null) {
    return (
      <p className={cn("text-ink-3 copy-meta", className)}>
        {getPlayProgressNote(progress)}
      </p>
    );
  }

  if (form === "bar") {
    return (
      <Progress
        showValue
        value={percent}
        max={100}
        aria-label="Overall progress"
        className={className}
      />
    );
  }

  return (
    <ProgressDonut
      label="Overall progress"
      size={size}
      value={percent}
      className={cn("w-14 sm:w-18", className)}
    />
  );
};
