import {
  getPlayCombinedPercent,
  getPlayProgressNote,
} from "@/modules/mainline/features/plays/shared/utils/play-overall-progress";
import type { PlayBrowseProgress } from "@/modules/mainline/features/plays/shared/types";
import { Progress } from "@/shared/components/ui/progress";
import { cn } from "@/shared/utils/cn";

type PlayCardProgressProps = {
  className?: string;
  progress: PlayBrowseProgress;
};

/*
 * One figure for how far along the Play is: the average of the parts it
 * tracks (Story, Pokédex, Collectibles), as the thick bar with its figure
 * inside, so a page of cards lines up and nothing round stands beside the
 * team. No word beside it: every card has one, and the Play's own pages
 * break it down.
 */
export const PlayCardProgress = ({
  className,
  progress,
}: PlayCardProgressProps) => {
  const percent = getPlayCombinedPercent(progress);

  if (percent === null) {
    return (
      <p className={cn("text-ink-3 copy-meta", className)}>
        {getPlayProgressNote(progress)}
      </p>
    );
  }

  return (
    <Progress
      showValue
      value={percent}
      max={100}
      aria-label="Overall progress"
      className={className}
    />
  );
};
