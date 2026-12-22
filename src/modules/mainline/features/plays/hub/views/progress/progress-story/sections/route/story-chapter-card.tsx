import { useId, type ReactNode } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Card } from "@/shared/components/ui/card";
import { Progress } from "@/shared/components/ui/progress";
import { cn } from "@/shared/utils/cn";

import {
  countStoryChapter,
  type StoryChapterStop,
} from "../../data/story-route-chapters";

/*
 * One chapter of the Story as its own card (#199): its name and how far
 * through it you are in its head (the same count as its bar, so a chapter
 * of side content counts what it shows), with a quiet arrow that folds or opens
 * it, and the whole head as its button. Folded, a bar says how far along
 * it is, with a line for its optional milestones; open, its route of
 * milestones and places. While Story hides what you've recorded (#556),
 * its head counts what is left.
 */
export const StoryChapterCard = ({
  children,
  hidesRecorded,
  name,
  onToggle,
  open,
  stops,
}: {
  /* Its route, shown while it's open. */
  children: ReactNode;
  /* Story's Hide recorded is on: the head counts what is left. */
  hidesRecorded: boolean;
  name: string;
  onToggle: () => void;
  open: boolean;
  stops: StoryChapterStop[];
}) => {
  const bodyId = useId();
  const { done, optionalDone, optionalTotal, total } = countStoryChapter(stops);
  const percent = total ? Math.round((done / total) * 100) : 0;
  const leftStops = stops.filter((stop) => !stop.milestone.isCompleted);
  /*
   * Only optional ones left beside a full bar: said so, so the head and the
   * bar under it agree.
   */
  const leftWord =
    optionalTotal && leftStops.every((stop) => stop.optional)
      ? "optional left"
      : "left";

  return (
    <Card
      role="region"
      aria-label={name}
      /* Visible overflow, so a recorded row's focus ring is never cut. */
      className="gap-0 overflow-visible"
    >
      {/*
       * The whole head opens and folds the chapter: its button reaches over
       * it, and the ring shows round the head.
       */}
      <div className="relative -m-2 flex min-h-13 items-center gap-3 rounded-lg p-2 has-[[data-slot=chapter-toggle]:focus-visible]:outline-3 has-[[data-slot=chapter-toggle]:focus-visible]:outline-(--focus)">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <h3 className="title-card">
            <button
              type="button"
              data-slot="chapter-toggle"
              aria-controls={bodyId}
              /* Named for its chapter alone, so the heading reads as it shows. */
              aria-expanded={open}
              onClick={onToggle}
              className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:content-['']"
            >
              {name}
            </button>
          </h3>
          {hidesRecorded ? (
            <span className="text-ink-3 copy-meta">
              {leftStops.length} {leftWord}
            </span>
          ) : total ? (
            <span className="text-ink-3 copy-meta">
              {done} of {total}
            </span>
          ) : null}
        </span>
        <AppIcon
          icon={appIcons.actions.expand}
          className={cn(
            "text-ink-3 pointer-events-none ml-auto size-4 shrink-0 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </div>

      <div id={bodyId} className="mt-4">
        {open ? (
          children
        ) : total ? (
          <div className="grid gap-1.5">
            <div className="flex items-center gap-2">
              <Progress
                value={done}
                max={total}
                aria-label={`${name} progress`}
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
            {/* Hiding what's recorded, the head says what's left instead. */}
            {optionalTotal && !hidesRecorded ? (
              <p className="text-ink-3 copy-meta">
                {optionalDone} of {optionalTotal} optional recorded
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </Card>
  );
};
