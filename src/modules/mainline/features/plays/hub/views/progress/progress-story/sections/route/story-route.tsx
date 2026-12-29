"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { tourTarget } from "@/config/tour";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

/* A stop's centre on the line. */
type Point = { x: number; y: number };

/* How much of the last rolled-up stop shows under the fade, in pixels. */
const ROLL_PEEK = 30;
/* How long the roll takes, so it stops clipping once it is open. */
const ROLL_MS = 300;

/*
 * The stops behind you, rolled up above the list so it opens on what comes
 * next: the last of them shows under a fade, and the button over it unrolls
 * them down from there, as a scroll opens, and rolls them back.
 */
export type StoryRouteRoll = {
  /* How many of the first stops are rolled up. */
  count: number;
  /* What the button says: "6 recorded". */
  label: string;
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

/*
 * A Story route (#108, #199): its stops in order down one line, each beside
 * its marker. The line is solid in the progress tint where you've been and
 * dashed ahead; a stretch to or from an optional stop (side content, a
 * detour) is dotted, so it reads as a place you may stop and not a step.
 * With `roll` its first stops wait rolled up above it (`StoryRouteRoll`).
 */
export const StoryRoute = <TItem,>({
  getKey,
  isQuiet,
  isTravelled,
  items,
  label,
  renderStop,
  roll = null,
}: {
  getKey: (item: TItem) => string;
  /* An optional stop, reached by a dotted stretch. */
  isQuiet: (item: TItem) => boolean;
  /* The stretch from it to the next is walked: both are behind you. */
  isTravelled: (item: TItem, next: TItem) => boolean;
  items: TItem[];
  label: string;
  renderStop: (item: TItem) => ReactNode;
  roll?: StoryRouteRoll | null;
}) => {
  const listId = useId();
  const listRef = useRef<HTMLOListElement>(null);
  const [points, setPoints] = useState<Point[] | null>(null);
  const rollCount = roll?.count ?? 0;
  /* How far up the list sits while its first stops are rolled up. */
  const [rollShift, setRollShift] = useState(0);
  /* Rolling or unrolling right now: only then does the list glide. */
  const [isRolling, setIsRolling] = useState(false);
  const isRolledUp = rollCount > 0 && !roll?.open;

  useLayoutEffect(() => {
    if (!isRolling) {
      return;
    }

    const timer = window.setTimeout(() => setIsRolling(false), ROLL_MS);

    return () => window.clearTimeout(timer);
  }, [isRolling, isRolledUp]);

  /* The line is drawn where each stop's marker landed. */
  useLayoutEffect(() => {
    const list = listRef.current;

    if (!list) {
      return;
    }

    const measure = () => {
      const box = list.getBoundingClientRect();
      const firstShown = rollCount
        ? list.querySelector<HTMLElement>(`[data-route-stop="${rollCount}"]`)
        : null;

      setRollShift(
        firstShown ? Math.max(firstShown.offsetTop - ROLL_PEEK, 0) : 0,
      );

      setPoints(
        [...list.querySelectorAll<HTMLElement>("[data-route-stop]")]
          .sort(
            (a, b) => Number(a.dataset.routeStop) - Number(b.dataset.routeStop),
          )
          .map((stop) => {
            const node = (
              stop.querySelector("[data-route-node]") ?? stop
            ).getBoundingClientRect();

            return {
              x: node.left - box.left + node.width / 2,
              y: node.top - box.top + node.height / 2,
            };
          }),
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);

    return () => observer.disconnect();
  }, [items.length, rollCount]);

  const list = (
    <ol
      ref={listRef}
      id={listId}
      aria-label={label}
      style={isRolledUp ? { marginTop: -rollShift } : undefined}
      className={cn(
        "relative grid gap-y-1",
        isRolling &&
          "transition-[margin-top] duration-300 ease-out motion-reduce:transition-none",
      )}
    >
      {points ? (
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          {/* Points from before a chapter folded or opened wait for the next measure. */}
          {points.slice(1, items.length).map((to, index) => {
            const from = points[index];
            const travelled = isTravelled(items[index], items[index + 1]);
            const quiet = isQuiet(items[index]) || isQuiet(items[index + 1]);

            return (
              <path
                key={`${getKey(items[index])}-line`}
                d={`M ${from.x} ${from.y} L ${to.x} ${to.y}`}
                fill="none"
                strokeLinecap="round"
                strokeWidth={4}
                strokeDasharray={
                  quiet ? "0.5 9" : travelled ? undefined : "5 11"
                }
                className={
                  travelled
                    ? "stroke-progress"
                    : quiet
                      ? "stroke-mute"
                      : "stroke-dash"
                }
              />
            );
          })}
        </svg>
      ) : null}
      {items.map((item, index) => (
        <li
          key={getKey(item)}
          data-route-stop={index}
          /* Rolled up, the keyboard and a screen reader skip it. */
          inert={isRolledUp && index < rollCount}
          className={cn(
            "relative flex min-w-0",
            points === null && "invisible",
          )}
        >
          {renderStop(item)}
        </li>
      ))}
    </ol>
  );

  if (!roll || !rollCount) {
    return list;
  }

  return (
    <div className="grid">
      <Button
        type="button"
        variant="quiet"
        data-slot="route-roll"
        {...tourTarget("story-recorded")}
        /* Over the list, so the reach of its tap on a phone is not under it. */
        className="z-10 justify-self-center"
        aria-expanded={roll.open}
        aria-controls={listId}
        onClick={() => {
          setIsRolling(true);
          roll.onOpenChange(!roll.open);
        }}
      >
        {roll.label}
        <AppIcon
          icon={appIcons.actions.expand}
          inline="end"
          className={cn(
            "transition-transform motion-reduce:transition-none",
            roll.open && "rotate-180",
          )}
        />
      </Button>
      {/*
       * A grid, so the list's pull up stays inside it. Rolled up or rolling,
       * its top fades or cuts (`roll-fade`), with room at the sides and foot
       * for a row's focus ring. Open, nothing cuts.
       */}
      <div
        className={cn(
          "grid",
          (isRolledUp || isRolling) && "roll-fade -mx-3 -mb-3 px-3 pb-3",
          isRolledUp && "[--roll-fade:2.25rem]",
        )}
      >
        {list}
      </div>
    </div>
  );
};
