import { useId } from "react";

import { StampGrid } from "@/modules/mainline/features/plays/shared/components/stamp-grid";
import type { PlayStamp } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

/*
 * The stamp card: every badge and the League in one small row, tilted like
 * stamps, beside the Story's switch from 1024px and on a line of its own below.
 * The stamps name it, so its title is for screen readers only. A row longer
 * than the card scrolls sideways rather than wrapping, so it never takes
 * more than one row of height. Each stamp opens its milestone; recording
 * stamps the list below. Each stamp is a whole 44px tap, and the next one
 * peeks in at the card's edge when the row scrolls.
 */
export const StoryStampCardSection = ({
  className,
  onStampSelect,
  stamps,
}: {
  className?: string;
  /* Opens a stamp's milestone in the list and the panel. */
  onStampSelect: (milestoneId: number) => void;
  stamps: PlayStamp[];
}) => {
  /* Drawn twice (in the head and on its own line), so each copy names itself. */
  const titleId = useId();

  return (
    <Card
      role="region"
      aria-labelledby={titleId}
      className={cn("min-w-0 gap-0 p-0", className)}
    >
      <h2 id={titleId} className="sr-only">
        Stamp card
      </h2>
      <StampGrid
        className="no-scrollbar auto-cols-11 grid-flow-col gap-x-2 overflow-x-auto px-3 py-2"
        onStampSelect={onStampSelect}
        scrollLabel="Stamps"
        stamps={stamps}
      />
    </Card>
  );
};
