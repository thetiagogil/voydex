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
import { FoldPanel } from "@/shared/components/surfaces/fold";
import { cn } from "@/shared/utils/cn";

import {
  fitRouteDashes,
  ROUTE_LINE_WIDTH,
} from "../../data/story-route-dashes";

/* A stop on the line: its marker's middle, and where the line meets it. */
type Point = { bottom: number; top: number; x: number; y: number };

/*
 * The stops behind you, rolled up into one stop at the head of the line so
 * the list opens on what comes next: the last of them stacked on the line,
 * how many they are and from where to where. Pressing it opens them under it
 * as a chapter opens from its sign (`FoldPanel`): the page stays still and
 * what comes next moves down. Pressing it again folds them back.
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

/* A stretch past your next objective: no colour, and paler. */
const laterStretch = "opacity-55 grayscale";

/*
 * How a stretch between two parts of the route stands (a chapter's sign and
 * its first stop, its last stop and the next sign): walked, still ahead, or
 * past your next objective.
 */
export type StoryRouteLineKind = "ahead" | "done" | "later";

/* The colour of one stretch, as the stops either side of it stand. */
const stretchColour = (kind: StoryRouteLineKind, quiet: boolean) =>
  cn(
    kind === "done" ? "stroke-progress" : quiet ? "stroke-mute" : "stroke-dash",
    kind === "later" && laterStretch,
  );

/* Solid where you've been, dotted to an optional stop, else dashed. */
const isSolid = (kind: StoryRouteLineKind, quiet: boolean) =>
  kind === "done" && !quiet;

/* Where the line meets a marker, on screen. */
const readMark = (mark: HTMLElement) => {
  const box = mark.getBoundingClientRect();
  const middle = box.top + box.height / 2;
  /* Not from the box, which grows a little as the marker is pointed at. */
  const reach = mark.offsetHeight / 2;

  return { bottom: middle + reach, top: middle - reach };
};

/*
 * A piece of the line on a part of the Story that isn't a list of stops (a
 * chapter's sign, the rolled-up stop, a note), or where a list meets one. The
 * stretch it belongs to runs from the marker before it to the one after it,
 * through other parts, so each piece fits the dashes to the whole stretch and
 * shows what crosses its own box: the pieces meet as one line. Put it between
 * those two markers (`data-route-mark`, what the line stops at) in the page's
 * order. Its parent is
 * `relative`, and `className` says how much of it the piece covers, by a top
 * and a height (`top-0 h-1/2`): an svg keeps its own height between a top and
 * a bottom.
 */
export const StoryRouteLine = ({
  className,
  kind,
  quiet = false,
}: {
  className: string;
  kind: StoryRouteLineKind;
  /* To or from an optional stop. */
  quiet?: boolean;
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    const card = svg?.closest('[data-slot="card"]');
    const line = svg?.querySelector("line");

    if (!svg || !card || !line) {
      return;
    }

    const draw = () => {
      /* Folding away, it stays as it was. */
      if (svg.closest("[inert]")) {
        return;
      }

      const marks = [
        ...card.querySelectorAll<HTMLElement>("[data-route-mark]"),
      ].filter((mark) => !mark.closest("[inert]"));
      const nextIndex = marks.findIndex(
        (mark) =>
          svg.compareDocumentPosition(mark) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
      const before = marks.at(nextIndex < 0 ? -1 : nextIndex - 1);
      const after = marks[nextIndex];

      if (nextIndex === 0 || !before || !after) {
        return;
      }

      const solid = isSolid(kind, quiet);
      const start = readMark(before).bottom;
      /* A marker that fades in over the line has it run on underneath. */
      const end =
        solid && after.dataset.routeMark === "over"
          ? readMark(after).bottom - ROUTE_LINE_WIDTH
          : readMark(after).top;

      /* A fold still opening covers the marker it comes from: no line yet. */
      line.style.visibility = start < end ? "" : "hidden";

      if (start >= end) {
        return;
      }

      const { dashArray, inset } = solid
        ? /* A pixel into each marker, so no seam shows. */
          { dashArray: "none", inset: -1 }
        : fitRouteDashes(end - start, quiet);
      const top = svg.getBoundingClientRect().top;

      line.setAttribute("y1", String(start + inset - top));
      line.setAttribute("y2", String(end - inset - top));
      line.setAttribute("stroke-dasharray", dashArray);
    };

    draw();
    /* The card grows and shrinks with anything that moves its markers. */
    const observer = new ResizeObserver(draw);
    observer.observe(card);

    return () => observer.disconnect();
    // Each time the Story draws: a press can move the markers before it grows.
  });

  return (
    <svg
      ref={svgRef}
      aria-hidden
      className={cn(
        /* As wide as its stroke: an svg with no width draws nothing. */
        "pointer-events-none absolute left-8 w-1 overflow-hidden",
        className,
      )}
    >
      <line
        x1="50%"
        x2="50%"
        className={stretchColour(kind, quiet)}
        strokeWidth={ROUTE_LINE_WIDTH}
        strokeLinecap={isSolid(kind, quiet) ? "butt" : "round"}
      />
    </svg>
  );
};

/* How a stretch stands, and whether it goes to or from an optional stop. */
type RouteStretch = { kind: StoryRouteLineKind; quiet: boolean };

type StoryRouteItems<TItem> = {
  getKey: (item: TItem) => string;
  /* Past your next objective: the stretch that reaches it greys and pales. */
  isLater?: (item: TItem) => boolean;
  /* An optional stop, reached by a dotted stretch. */
  isQuiet: (item: TItem) => boolean;
  /* The stretch from it to the next is walked: both are behind you. */
  isTravelled: (item: TItem, next: TItem) => boolean;
  renderStop: (item: TItem) => ReactNode;
};

/* How the stretch from a stop to the next one stands. */
const readStretch = <TItem,>(
  { isLater, isQuiet, isTravelled }: StoryRouteItems<TItem>,
  from: TItem,
  to: TItem,
): RouteStretch => ({
  kind: isLater?.(to) ? "later" : isTravelled(from, to) ? "done" : "ahead",
  quiet: isQuiet(from) || isQuiet(to),
});

/* Stops in order down the line, with what reaches the first and leaves the last. */
const StoryRouteList = <TItem,>({
  followed = false,
  items,
  label,
  leadIn,
  leadOut,
  route,
}: {
  /* The rest of its route follows: its last stop keeps the space between stops. */
  followed?: boolean;
  items: TItem[];
  label: string;
  leadIn: RouteStretch | null;
  leadOut: RouteStretch | null;
  route: StoryRouteItems<TItem>;
}) => {
  const { getKey, renderStop } = route;
  const listRef = useRef<HTMLOListElement>(null);
  const [points, setPoints] = useState<Point[] | null>(null);

  /* The line is drawn where each stop's marker landed. */
  useLayoutEffect(() => {
    const list = listRef.current;

    if (!list) {
      return;
    }

    const measure = () => {
      const box = list.getBoundingClientRect();

      setPoints(
        [...list.querySelectorAll<HTMLElement>("[data-route-stop]")].map(
          (stop) => {
            const node = (
              stop.querySelector("[data-route-node]") ?? stop
            ).getBoundingClientRect();
            const mark = stop.querySelector<HTMLElement>("[data-route-mark]");
            const edges = mark ? readMark(mark) : node;

            return {
              bottom: edges.bottom - box.top,
              top: edges.top - box.top,
              x: node.left - box.left + node.width / 2,
              y: node.top - box.top + node.height / 2,
            };
          },
        ),
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);

    return () => observer.disconnect();
  }, [items.length]);

  return (
    <ol ref={listRef} aria-label={label} className="relative grid gap-y-1">
      {points ? (
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          {/* Points from before a chapter folded or opened wait for the next measure. */}
          {points.slice(1, items.length).map((to, index) => {
            const from = points[index];
            const { kind, quiet } = readStretch(
              route,
              items[index],
              items[index + 1],
            );
            const solid = isSolid(kind, quiet);
            /* A solid stretch runs on under both markers, so no seam shows. */
            const start = solid ? from.y : from.bottom;
            const end = solid ? to.y : to.top;
            const { dashArray, inset } = solid
              ? { dashArray: undefined, inset: 0 }
              : fitRouteDashes(end - start, quiet);

            return (
              <line
                key={`${getKey(items[index])}-line`}
                x1={from.x}
                y1={start + inset}
                x2={to.x}
                y2={end - inset}
                className={stretchColour(kind, quiet)}
                strokeDasharray={dashArray}
                strokeLinecap={solid ? "butt" : "round"}
                strokeWidth={ROUTE_LINE_WIDTH}
              />
            );
          })}
        </svg>
      ) : null}
      {items.map((item, index) => (
        <li
          key={getKey(item)}
          data-route-stop
          className={cn(
            "relative flex min-w-0",
            followed && "last:pb-1",
            points === null && "invisible",
          )}
        >
          {leadIn && index === 0 ? (
            <StoryRouteLine className="top-0 h-1/2" {...leadIn} />
          ) : null}
          {renderStop(item)}
          {/* And it runs on from the last stop to the list's foot. */}
          {leadOut && index === items.length - 1 ? (
            <StoryRouteLine className="top-1/2 h-1/2" {...leadOut} />
          ) : null}
        </li>
      ))}
    </ol>
  );
};

/*
 * A Story route (#108, #199): its stops in order down one line, each beside
 * its marker. The line is solid in the progress tint where you've been and
 * dashed ahead; a stretch to or from an optional stop (side content, a
 * detour) is dotted, so it reads as a place you may stop and not a step.
 * Each stretch starts and ends the same way at its two markers
 * (`fitRouteDashes`).
 * With `roll` its first stops wait rolled up above it (`StoryRouteRoll`).
 */
export const StoryRoute = <TItem,>({
  items,
  label,
  leadIn = null,
  leadOut = null,
  roll = null,
  ...route
}: StoryRouteItems<TItem> & {
  items: TItem[];
  label: string;
  /* The line comes in from what stands above the route (its chapter's sign). */
  leadIn?: StoryRouteLineKind | null;
  /* The line runs on from its last stop to what stands below (the next sign). */
  leadOut?: StoryRouteLineKind | null;
  roll?: StoryRouteRoll | null;
}) => {
  const rolledId = useId();
  const lineIn = leadIn ? { kind: leadIn, quiet: false } : null;
  const lineOut = leadOut ? { kind: leadOut, quiet: false } : null;

  if (!roll?.count) {
    return (
      <StoryRouteList
        items={items}
        label={label}
        leadIn={lineIn}
        leadOut={lineOut}
        route={route}
      />
    );
  }

  const walked: RouteStretch = { kind: "done", quiet: false };
  const rolled = items.slice(0, roll.count);
  const rest = items.slice(roll.count);
  /* From the last one rolled up, or the stop that holds it, to the next. */
  const onward = readStretch(route, items[roll.count - 1], rest[0]);

  return (
    /* One column no wider than the page: a long "from where to where" is cut. */
    <div className="grid grid-cols-1">
      <button
        type="button"
        data-route-roll
        {...tourTarget("story-recorded")}
        aria-expanded={roll.open}
        aria-controls={rolledId}
        onClick={() => roll.onOpenChange(!roll.open)}
        /* Over the list, so the reach of its tap on a phone is not under it. */
        className="focus-ring group relative z-10 flex w-full items-center gap-3 rounded-lg pr-2 pl-1.5 text-left"
      >
        {/*
         * The line reaches it from what stands above: these stops are behind
         * you. It runs the row's whole height, under the marker, so it never
         * breaks while the marker fades.
         */}
        {leadIn ? (
          <StoryRouteLine className="top-0 h-full" kind="done" />
        ) : null}
        {/*
         * What it holds, and once open what pressing it does, one fading into
         * the other. Unrolled, they stand under it themselves: it is a button,
         * not a step, so it has no mark on the line. The line runs straight
         * past its words (chosen 2026-12-29: a ring there read as a stop).
         * Their height moves with the fold under them.
         */}
        <span
          className={cn(
            "relative z-1 grid min-w-0 flex-1 grid-cols-1 items-center transition-[min-height] duration-300 ease-in-out *:[grid-area:1/1]",
            roll.open ? "min-h-10 max-md:min-h-11" : "min-h-17",
          )}
        >
          <span
            aria-hidden={roll.open}
            className={cn(
              /* Pulled in, so the row grows to it as it folds and never jumps. */
              "-my-2 flex min-w-0 items-center gap-3 transition-opacity duration-150",
              roll.open && "opacity-0",
            )}
          >
            {/* A light hover, as a stop's: the stack grows a little. */}
            <span
              data-route-mark={roll.open ? undefined : "over"}
              className="flex h-14 shrink-0 items-center transition-[scale] duration-150 group-hover:scale-105"
            >
              {roll.marker}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="copy-strong text-ink leading-tight">
                {roll.label}
              </span>
              <span className="text-ink-3 copy-meta truncate leading-tight">
                {roll.detail}
              </span>
            </span>
          </span>
          <span
            aria-hidden={!roll.open}
            className={cn(
              "copy-note text-ink-2 group-hover:text-ink pl-17 leading-tight transition-[color,opacity]",
              /* After what it held has gone, and gone before that comes back. */
              roll.open ? "delay-150 duration-150" : "opacity-0 duration-75",
            )}
          >
            Hide recorded
          </span>
        </span>
        {/* The line runs off its foot into the list. */}
        <StoryRouteLine
          className="top-1/2 h-1/2"
          {...(roll.open ? walked : onward)}
        />
        {/* Its arrow at the row's end, as a chapter's sign: down to unroll, up to roll back. */}
        <AppIcon
          icon={appIcons.actions.expand}
          className={cn(
            "text-ink-3 size-4 shrink-0 transition-transform duration-200",
            roll.open && "rotate-180",
          )}
        />
      </button>
      <FoldPanel id={rolledId} open={roll.open} uncovers>
        <StoryRouteList
          followed
          items={rolled}
          label={`${label}, recorded`}
          leadIn={walked}
          leadOut={onward}
          route={route}
        />
      </FoldPanel>
      <StoryRouteList
        items={rest}
        label={label}
        leadIn={onward}
        leadOut={lineOut}
        route={route}
      />
    </div>
  );
};
