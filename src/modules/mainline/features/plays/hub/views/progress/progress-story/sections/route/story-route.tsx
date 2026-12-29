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
import { cn } from "@/shared/utils/cn";

/* A stop's centre on the line. */
type Point = { x: number; y: number };

/* How long the roll takes, so it stops clipping once it is open. */
const ROLL_MS = 300;

/*
 * The stops behind you, rolled up into one stop at the head of the line so
 * the list opens on what comes next: the last of them stacked on the line,
 * how many they are and from where to where. Pressing it unrolls them down
 * from under it, as a scroll opens, and rolls them back.
 */
export type StoryRouteRoll = {
  /* How many of the first stops are rolled up. */
  count: number;
  /* From where to where: "Choose Starter to Thunder Badge". */
  detail: string;
  /* What the stop says: "6 recorded". */
  label: string;
  /* The last of them, stacked: the newest in front, on the line. */
  marker: ReactNode;
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

/* One stretch of the line, drawn as the stops either side of it stand. */
const stretchLook = (travelled: boolean, quiet: boolean) => ({
  className: travelled
    ? "stroke-progress"
    : quiet
      ? "stroke-mute"
      : "stroke-dash",
  fill: "none",
  strokeDasharray: quiet ? "0.5 9" : travelled ? undefined : "5 11",
  strokeLinecap: "round" as const,
  strokeWidth: 4,
});

/*
 * A Story route (#108, #199): its stops in order down one line, each beside
 * its marker. The line is solid in the progress tint where you've been and
 * dashed ahead; a stretch to or from an optional stop (side content, a
 * detour) is dotted, so it reads as a place you may stop and not a step.
 * With `roll` its first stops wait rolled up above it (`StoryRouteRoll`).
 */
export const StoryRoute = <TItem,>({
  getKey,
  isLater,
  isQuiet,
  isTravelled,
  items,
  label,
  renderStop,
  roll = null,
}: {
  getKey: (item: TItem) => string;
  /* Past your next objective: the stretch that reaches it greys and pales. */
  isLater?: (item: TItem) => boolean;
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

      setRollShift(firstShown?.offsetTop ?? 0);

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
            const look = stretchLook(
              isTravelled(items[index], items[index + 1]),
              isQuiet(items[index]) || isQuiet(items[index + 1]),
            );

            return (
              <path
                key={`${getKey(items[index])}-line`}
                d={`M ${from.x} ${from.y} L ${to.x} ${to.y}`}
                {...look}
                className={cn(
                  look.className,
                  isLater?.(items[index + 1]) && "opacity-70 grayscale",
                )}
              />
            );
          })}
          {/* Unrolled, the line comes down from the stop that held them. */}
          {rollCount && !isRolledUp && points[0] ? (
            <path
              d={`M ${points[0].x} 0 L ${points[0].x} ${points[0].y}`}
              {...stretchLook(true, false)}
            />
          ) : null}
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

  /* The stretch under the stop: to the next one rolled up, to the first of them unrolled. */
  const stub = isRolledUp
    ? stretchLook(
        isTravelled(items[rollCount - 1], items[rollCount]),
        isQuiet(items[rollCount - 1]) || isQuiet(items[rollCount]),
      )
    : stretchLook(true, false);

  return (
    <div className="grid">
      <button
        type="button"
        data-route-roll
        {...tourTarget("story-recorded")}
        aria-expanded={roll.open}
        aria-controls={listId}
        onClick={() => {
          setIsRolling(true);
          roll.onOpenChange(!roll.open);
        }}
        /* Over the list, so the reach of its tap on a phone is not under it. */
        className={cn(
          "focus-ring group relative z-10 flex w-full items-center gap-3 rounded-lg pr-2 pl-1.5 text-left",
          !roll.open && "py-1.5",
        )}
      >
        {/* Its line starts at the marker's centre, where a stop's does, and runs off its foot into the list. */}
        <svg
          aria-hidden
          className="pointer-events-none absolute top-1/2 bottom-0 left-8.5 w-0 overflow-visible"
        >
          <line x1="0" y1="0" x2="0" y2="100%" {...stub} />
        </svg>
        {roll.open ? (
          /*
           * Unrolled, they stand under it themselves: it is the arrow that
           * rolls them back, in a ring on the line, so it is never taken for
           * a place or a milestone.
           */
          <span className="grid min-h-10 w-14 shrink-0 place-items-center max-md:min-h-11">
            <span className="bg-surface text-progress inset-ring-progress grid size-6 place-items-center rounded-full inset-ring-2 transition-[scale] duration-150 group-hover:scale-110">
              <AppIcon
                icon={appIcons.actions.expand}
                size="sm"
                className="rotate-180"
              />
            </span>
          </span>
        ) : (
          /* A light hover, as a stop's: the stack grows a little. */
          <span className="relative flex h-14 shrink-0 items-center transition-[scale] duration-150 group-hover:scale-105">
            {roll.marker}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 leading-tight",
              roll.open
                ? "copy-note text-ink-2 group-hover:text-ink transition-colors"
                : "copy-strong text-ink",
            )}
          >
            {roll.label}
            {roll.open ? null : (
              <AppIcon
                icon={appIcons.actions.expand}
                size="sm"
                className="text-ink-3"
              />
            )}
          </span>
          {roll.open ? null : (
            <span className="text-ink-3 copy-meta truncate leading-tight">
              {roll.detail}
            </span>
          )}
        </span>
      </button>
      {/*
       * A grid, so the list's pull up stays inside it. Rolled up or rolling,
       * its top cuts under the stop (`roll-fade`), with room at the sides and
       * foot for a row's focus ring. Open, nothing cuts.
       */}
      <div
        className={cn(
          "grid",
          (isRolledUp || isRolling) && "roll-fade -mx-3 -mb-3 px-3 pb-3",
        )}
      >
        {list}
      </div>
    </div>
  );
};
