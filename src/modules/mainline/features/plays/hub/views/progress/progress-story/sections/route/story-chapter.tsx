import { useId, type ReactNode } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FoldPanel } from "@/shared/components/surfaces/fold";
import { cn } from "@/shared/utils/cn";

import {
  countStoryChapter,
  type StoryChapterStop,
} from "../../data/story-route-chapters";
import { StoryRouteLine, type StoryRouteLineKind } from "./story-route";

/*
 * One chapter of the Story as a sign on the route's line (#199, #698): a
 * flag on the line with the chapter's name and how far through it you are
 * (the same count as its stops, so a chapter of side content counts what it
 * shows), and a quiet arrow. The whole sign is its button: it folds the
 * chapter to the sign alone, with its percent and a line for its optional
 * milestones, or opens its route of milestones and places under it. The line
 * runs through the sign from the chapter above (`lineIn`) and on to its
 * route or the next sign (`lineOut`), so the Story is one line from its
 * first step to its last. A chapter past your next objective's (`later`)
 * steps back as its stops do: no colour and a lighter name, until you point
 * at its sign or reach it with the keyboard.
 */
export const StoryChapter = ({
  children,
  later = false,
  lineIn = null,
  lineOut = null,
  name,
  onToggle,
  open,
  stops,
}: {
  /* Its route, shown while it's open. */
  children: ReactNode;
  /* Past your next objective's chapter, with none of its stops open. */
  later?: boolean;
  /* How the line reaches the sign from the chapter above: none for the first. */
  lineIn?: StoryRouteLineKind | null;
  /* How it runs on, to its route or the next sign: none where the line ends. */
  lineOut?: StoryRouteLineKind | null;
  name: string;
  onToggle: () => void;
  open: boolean;
  stops: StoryChapterStop[];
}) => {
  const bodyId = useId();
  const { done, optionalDone, optionalTotal, total } = countStoryChapter(stops);
  const percent = total ? Math.round((done / total) * 100) : 0;
  const isFinished = total > 0 && done >= total;

  return (
    <section aria-label={name} className="grid">
      {/*
       * The whole sign opens and folds the chapter: its button reaches over
       * it, and the ring shows round the sign.
       */}
      <div
        className={cn(
          "group relative flex items-center gap-3 rounded-lg pr-2 pl-1.5 has-[[data-slot=chapter-toggle]:focus-visible]:outline-3 has-[[data-slot=chapter-toggle]:focus-visible]:outline-(--focus)",
          /* A sign down the line stands clear of the stops above it. */
          lineIn ? "min-h-18" : "min-h-13",
          later &&
            "grayscale transition-[filter] duration-150 hover:grayscale-0 has-[[data-slot=chapter-toggle]:focus-visible]:grayscale-0",
        )}
      >
        {lineIn ? (
          <StoryRouteLine className="top-0 h-1/2" kind={lineIn} />
        ) : null}
        {/* On the line, where a stop's marker stands. */}
        <span className="relative grid w-14 shrink-0 place-items-center">
          <span
            data-route-mark
            className={cn(
              "grid size-7 place-items-center rounded-full",
              isFinished
                ? "bg-progress text-white"
                : later
                  ? "bg-surface text-ink-3 inset-ring-dash inset-ring-2"
                  : "bg-surface text-progress inset-ring-progress inset-ring-2",
            )}
          >
            <AppIcon icon={appIcons.milestones.story} size="sm" />
          </span>
        </span>
        {lineOut ? (
          <StoryRouteLine className="top-1/2 h-1/2" kind={lineOut} />
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <h3
              className={cn(
                "title-bar",
                later &&
                  "text-ink-3 group-hover:text-ink group-has-[[data-slot=chapter-toggle]:focus-visible]:text-ink transition-colors",
              )}
            >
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
            {total ? (
              <span className="text-ink-3 copy-meta">
                {done} of {total}
              </span>
            ) : null}
          </div>
          {/* It folds the other way, so the name glides instead of jumping. */}
          {optionalTotal ? (
            <FoldPanel id={`${bodyId}-optional`} open={!open} uncovers>
              <p className="text-ink-3 copy-meta pt-0.5">
                {optionalDone} of {optionalTotal} optional recorded
              </p>
            </FoldPanel>
          ) : null}
        </div>
        {/* Folded, how far along it is, as a figure. */}
        {!open && total ? (
          <span className="text-ink-2 copy-meta shrink-0 tabular-nums transition-opacity duration-300 starting:opacity-0">
            {percent}%
          </span>
        ) : null}
        <AppIcon
          icon={appIcons.actions.expand}
          className={cn(
            "text-ink-3 pointer-events-none size-4 shrink-0 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </div>

      <FoldPanel id={bodyId} open={open} uncovers>
        {children}
      </FoldPanel>
    </section>
  );
};
