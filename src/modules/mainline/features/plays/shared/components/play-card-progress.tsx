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
 * tracks (Story, Pokédex, Collectibles), as a thin bar with its figure
 * beside it, so a page of cards lines up, nothing round stands beside the
 * team and the bar never outweighs it. No word beside it: every card has
 * one, and the Play's own pages break it down.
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
    <div className={cn("flex items-center gap-2", className)}>
      <Progress
        value={percent}
        max={100}
        aria-label="Overall progress"
        className="min-w-0 flex-1"
      />
      {/* One width for every figure, so the bars of a page end together. */}
      <span
        aria-hidden
        className="text-ink-2 copy-meta w-9 shrink-0 text-right tabular-nums"
      >
        {percent}%
      </span>
    </div>
  );
};
