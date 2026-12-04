import { StampGrid } from "@/modules/mainline/features/plays/shared/components/stamp-grid";
import type { PlayStamp } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

const titleId = "story-stamp-card-title";

/*
 * The stamp card, across the top of Story: every badge and the League in one
 * row, tilted like stamps, each with its label. The stamps name it, so its
 * title is for screen readers only. A row longer than the card scrolls
 * sideways rather than wrapping, so it never takes more than one row of
 * height. Each stamp opens its milestone; recording stamps the list below.
 * The gap keeps the dashed rims of stamps still ahead (6px past the stamp)
 * apart, and lets the next stamp peek in at the card's edge on a phone.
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
  return (
    <Card
      role="region"
      aria-labelledby={titleId}
      className={cn("gap-0 p-0", className)}
    >
      <h2 id={titleId} className="sr-only">
        Stamp card
      </h2>
      <StampGrid
        className="no-scrollbar auto-cols-[minmax(3.5rem,1fr)] grid-flow-col gap-x-4 overflow-x-auto p-(--card-spacing) sm:auto-cols-[minmax(4rem,1fr)]"
        onStampSelect={onStampSelect}
        scrollLabel="Stamps"
        stamps={stamps}
      />
    </Card>
  );
};
