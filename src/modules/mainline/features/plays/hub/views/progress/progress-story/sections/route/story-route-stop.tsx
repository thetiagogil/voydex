import type {
  AnimationEventHandler,
  CSSProperties,
  HTMLAttributes,
  ReactNode,
} from "react";

import { tourTarget } from "@/config/tour";
import type { PlayMilestoneState } from "@/modules/mainline/features/plays/shared/data/play-milestones";
import { splitPlaceName } from "@/modules/reference/features/maps/utils/place-name";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import type { AppIconComponent } from "@/shared/domain/icons/app-icons";
import { cn } from "@/shared/utils/cn";
import { FactRow } from "@/shared/components/surfaces/fact-row";

/* The stop's button id, so focus can come back to it when its detail closes. */
export const getStoryRouteStopId = (milestoneId: number) =>
  `story-stop-${milestoneId}`;

/* A place's button id on the route, by its route key. */
export const getStoryRoutePlaceId = (key: string) => `story-${key}`;

/* A row's id by its route key, a milestone's (`stop-<id>`) or a place's. */
export const getStoryRouteRowId = (key: string) =>
  key.startsWith("stop-")
    ? getStoryRouteStopId(Number(key.slice(5)))
    : getStoryRoutePlaceId(key);

/* The selected stop's ring round its marker or dot. */
const selectedRing =
  "ring-select-ink ring-offset-surface ring-[3px] ring-offset-[3px]";

/*
 * Past your next objective a row steps back: no colour, and its words and
 * marker much lighter, until you point at it, focus it or open it. The
 * words fall under 4.5:1 by the owner's choice (2026-12-29, see the Design
 * System), so they carry `data-later-words` for the contrast check. The
 * colour comes off with a filter on the whole row and the marker fades over
 * a white disc of its own size, so the line never shows through it.
 */
const laterRow =
  "grayscale transition-[filter] duration-150 hover:grayscale-0 focus-visible:grayscale-0 has-focus-visible:grayscale-0";
const laterWords =
  "opacity-60 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-has-focus-visible:opacity-100";

/*
 * What a row answers to beside the map (#702): pointing at it, or moving
 * the keyboard onto it, lights its place on the map.
 */
export type StoryRoutePointing = Pick<
  HTMLAttributes<HTMLElement>,
  "onBlur" | "onFocus" | "onPointerEnter" | "onPointerLeave"
>;

/* Lit from the map, a row not yet recorded looks as it does under the pointer, on the hover fill. */
const litRow = "row-lit";

/* The row you come back to from its step: the quick blue ring of every landing, on the row itself. */
const landedRow = "landed-ring-own";

/*
 * One milestone on the Story route: its marker on the line, its name and one
 * quiet line beside it (where it happens, then Next objective, Locked or
 * Optional). A recorded one adds its date, small, on a line of its own. The whole stop opens the milestone; the one open in
 * the detail wears a ring round its marker and its name in the selected ink.
 * Stops still ahead sink back (a grey ring on a grey fill, a quieter name),
 * so how far you've come reads at a glance; their numbers keep 4.5:1. A
 * recorded one is a row of its own (loud where you remember): flat, in a
 * soft tint of its badge's type, its ends round on the medallion's own
 * centre (`tile-link-earned`), with what you got there on its right
 * (`memento`).
 */
export const StoryRouteStop = ({
  id,
  landed = false,
  later: comesLater = false,
  lit = false,
  memento,
  opensSheet,
  marker,
  name,
  onAnimationEnd,
  onSelect,
  place,
  pointing,
  recordedOn,
  selected,
  state,
  status,
  tint,
}: {
  id: string;
  /* You came back to it from its step: it flashes the landing ring. */
  landed?: boolean;
  /*
   * Past your next objective: the row loses its colour and its name (less
   * bold) and marker go much lighter, until you point at it, focus it or
   * open it, so what you can do now stands out.
   */
  later?: boolean;
  /* Its place is under the pointer on the map beside it: it comes forward as under your own. */
  lit?: boolean;
  marker: ReactNode;
  /* What you got there, under a recorded stop: the choice, the team then. */
  memento?: ReactNode;
  name: string;
  onAnimationEnd?: AnimationEventHandler<HTMLButtonElement>;
  onSelect: () => void;
  /* Below 1024px it opens a sheet; beside the route, the detail panel. */
  opensSheet: boolean;
  /* Where it happens, before its status. */
  place: string | null;
  pointing?: StoryRoutePointing;
  /* When it was recorded: small and quiet, under where it happens. */
  recordedOn?: ReactNode;
  selected: boolean;
  state: PlayMilestoneState;
  /* Where it stands; null when it's simply not recorded yet. */
  status: ReactNode;
  /* Recorded on the way: a row of its own in this tint (`--t`, its badge's type). */
  tint?: CSSProperties | null;
}) => {
  /* Lit or landed on, a later row has its colour back, so the ring is blue. */
  const later = comesLater && !lit && !landed;

  return (
    <button
      id={id}
      type="button"
      aria-haspopup={opensSheet ? "dialog" : undefined}
      aria-current={selected ? "true" : undefined}
      data-landed={landed ? "" : undefined}
      data-lit={lit ? "" : undefined}
      /* Recorded, the line stops at its tinted row, else at its marker. */
      data-route-mark={tint ? "" : undefined}
      {...(state === "next" ? tourTarget("story-next") : null)}
      {...pointing}
      onClick={onSelect}
      onAnimationEnd={onAnimationEnd}
      style={tint ?? undefined}
      className={cn(
        "focus-ring flex w-full flex-wrap items-center gap-x-3 text-left",
        landedRow,
        /*
         * Pulled left by what its padding adds, so its marker stays on the
         * line with the stops around it.
         */
        tint
          ? "tile-link-earned my-1 -ml-0.5 w-[calc(100%+0.125rem)]"
          : cn("group rounded-lg py-1.5 pr-2 pl-1.5", litRow),
        later && !selected && laterRow,
      )}
    >
      <span
        data-route-node
        /* Its content centred too: a marker a little wider than this still stands on the line. */
        className="grid size-14 shrink-0 place-content-center place-items-center"
      >
        <span
          data-route-mark={tint ? undefined : ""}
          className={cn(
            "grid place-items-center rounded-full transition-[box-shadow,scale] duration-150",
            /* Not yet recorded: the place's light hover, its marker grows a little. */
            !tint && "group-hover:scale-105 group-data-lit:scale-105",
            /*
             * The marker fades over a white disc of its own size, so the line
             * never shows through it.
             */
            later &&
              !selected &&
              "bg-surface *:opacity-50 *:transition-opacity group-hover:*:opacity-100 group-focus-visible:*:opacity-100",
            selected && selectedRing,
          )}
        >
          {marker}
        </span>
      </span>
      {/* Takes what's left, so a long place line wraps here and never pushes the memento under. */}
      <span
        data-later-words={later && !selected ? "" : undefined}
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-0.5",
          later && !selected && laterWords,
        )}
      >
        <span
          className={cn(
            "copy-strong leading-tight",
            state === "next" || selected
              ? "text-select-ink"
              : state === "todo"
                ? /* A light hover: the name comes forward. */
                  cn(
                    "text-ink-3 group-hover:text-ink group-data-lit:text-ink transition-colors",
                    later ? "font-semibold" : "font-bold",
                  )
                : "text-ink",
          )}
        >
          {name}
        </span>
        {place || status ? (
          <FactRow
            className={cn(
              "text-13",
              /* A recorded row's three lines stay inside its marker's height. */
              tint && "leading-tight",
              state === "next"
                ? "text-select-ink font-extrabold"
                : "text-ink-3 font-semibold",
            )}
            facts={[place, status]}
          />
        ) : null}
        {recordedOn ? (
          <span className="text-ink-3 copy-meta leading-tight">
            {recordedOn}
          </span>
        ) : null}
        {status || recordedOn ? null : (
          <span className="sr-only">
            {state === "next" ? "Next objective" : "Not recorded"}
          </span>
        )}
      </span>
      {/* What you got there, on the card's right. A phone shows the Pokémon you chose and never the team alone. */}
      {memento ? (
        <span className="ml-auto flex shrink-0 self-center max-sm:has-[>[data-team-only]]:hidden">
          {memento}
        </span>
      ) : null}
    </button>
  );
};

/*
 * One count on a place's line: its icon and number, its word from 640px.
 * The number and word sit on the place name's baseline and the icon
 * centres on them, so the mark's line is the name's line (#552).
 */
const PlaceMark = ({
  count,
  icon,
  one,
  many,
}: {
  count: number;
  icon: AppIconComponent;
  many: string;
  one: string;
}) => (
  <span className="inline-flex items-baseline gap-1">
    <AppIcon icon={icon} size="sm" className="self-center" />
    {count}
    <span className="max-sm:sr-only">&nbsp;{count === 1 ? one : many}</span>
  </span>
);

/*
 * A place's tick (#725). With `onToggle` its mark is a button: a tap passes
 * the place, or takes off a tick of your own (`ticked`). Without it the
 * place is passed by the milestone it leads to, which holds it until that
 * milestone is un-recorded.
 */
export type StoryRoutePlaceTick = {
  onToggle: (() => void) | null;
  ticked: boolean;
};

/*
 * A place's mark: the circle of its tick, a small dot for a battle's own
 * stop, which has none. On its row (`row`) it sets the line's step; in the
 * head of the open step (`head`) it stands where a place has its pin, so a
 * step of the story reads apart from a place on the map, and ticks from
 * there too.
 */
export const StoryPlaceTick = ({
  at = "row",
  name,
  reached,
  selected = false,
  tick,
}: {
  at?: "head" | "row";
  name: string;
  reached: boolean;
  /* Its row is the open one: the mark wears the ring. */
  selected?: boolean;
  tick: StoryRoutePlaceTick | null;
}) => {
  const head = at === "head";
  const node = (
    <span
      data-route-node={head ? undefined : true}
      className={
        head
          ? "grid size-12 shrink-0 place-items-center"
          : /* Its mark sets the line's step, 40px and 44px on phones, as a milestone's marker does. */
            "grid min-h-10 w-14 shrink-0 place-items-center max-md:min-h-11"
      }
    >
      <span
        data-route-mark={head ? undefined : true}
        className={cn(
          "grid place-items-center rounded-full transition-[background-color,box-shadow,color,scale] duration-150 group-data-lit:scale-110",
          tick
            ? cn(head ? "size-9" : "size-5.5", "group-hover/tick:scale-110")
            : head
              ? "size-5"
              : "size-3.5",
          reached
            ? "bg-progress text-white"
            : cn(
                "bg-surface inset-ring-dash group-hover/tick:text-progress group-hover/tick:inset-ring-progress text-transparent",
                head ? "inset-ring-4" : "inset-ring-[3px]",
              ),
          selected && selectedRing,
        )}
      >
        {tick ? (
          <AppIcon
            icon={appIcons.product.completion}
            size={head ? "lg" : "sm"}
            strokeWidth={3.5}
          />
        ) : null}
      </span>
      {/* Its row says so beside its name. In the head the mark has to. */}
      {head && reached && !tick?.onToggle ? (
        <span className="sr-only">Passed</span>
      ) : null}
    </span>
  );

  return tick?.onToggle ? (
    <button
      type="button"
      aria-label={`${name} passed`}
      aria-pressed={tick.ticked}
      onClick={tick.onToggle}
      className="focus-ring group/tick shrink-0 rounded-full"
    >
      {node}
    </button>
  ) : (
    node
  );
};

/*
 * A place the route passes between milestones (Route 1, Viridian Forest): a
 * quiet circle on the line with its name and how many battles are fought
 * there and how many Pokémon are given or traded there (#322), so you see
 * the way to the next milestone and what not to miss on it. The circle is
 * its tick (#725): tap it once you've passed the place and it fills with a
 * check, as it does by itself once the milestone it leads to is recorded.
 * The name opens what is there (its note, its battles, the Pokémon found
 * there). A battle's own stop has no tick and keeps the small dot.
 */
export const StoryRoutePlace = ({
  battleCount,
  giftCount,
  id,
  landed = false,
  later: comesLater = false,
  lit = false,
  name,
  onSelect,
  opensSheet,
  pointing,
  reached,
  selected,
  tick = null,
  tradeCount,
}: {
  battleCount: number;
  /* Pokémon handed over there as gifts (fossils and Eggs too). */
  giftCount: number;
  id: string;
  /* You came back to it from its details: it flashes the landing ring. */
  landed?: boolean;
  /* Past your next objective: it steps back as a later milestone does. */
  later?: boolean;
  /* It is under the pointer on the map beside it. */
  lit?: boolean;
  name: string;
  onSelect: () => void;
  opensSheet: boolean;
  pointing?: StoryRoutePointing;
  reached: boolean;
  selected: boolean;
  /* Its tick; null for a battle's own stop, which has none. */
  tick?: StoryRoutePlaceTick | null;
  /* In-game trades offered there. */
  tradeCount: number;
}) => {
  const later = comesLater && !lit && !landed;
  const place = splitPlaceName(name);
  return (
    <div
      data-landed={landed ? "" : undefined}
      data-lit={lit ? "" : undefined}
      {...pointing}
      className={cn(
        "group flex w-full min-w-0 items-center rounded-lg pl-1.5",
        landedRow,
        litRow,
        later && !selected && laterRow,
      )}
    >
      <StoryPlaceTick
        name={name}
        reached={reached}
        selected={selected}
        tick={tick}
      />
      <button
        id={id}
        type="button"
        aria-haspopup={opensSheet ? "dialog" : undefined}
        {...tourTarget("story-place")}
        aria-current={selected ? "true" : undefined}
        onClick={onSelect}
        className="focus-ring flex min-w-0 flex-1 items-center self-stretch rounded-lg pr-2 pl-3 text-left"
      >
        {/* Its name, and on the same line, what's there. Its note is in its detail. */}
        <span
          data-later-words={later && !selected ? "" : undefined}
          className={cn(
            "flex min-w-0 flex-1 items-baseline gap-3 py-1",
            later && !selected && laterWords,
          )}
        >
          <span
            className={cn(
              "copy-note min-w-0 truncate transition-colors",
              selected
                ? "text-select-ink"
                : later
                  ? "text-ink-3 group-hover:text-ink"
                  : "text-ink-2 group-hover:text-ink group-data-lit:text-ink",
            )}
          >
            {place.name}
            {place.routes ? (
              <span className="text-ink-3 copy-meta block truncate">
                <span className="sr-only">, </span>
                {place.routes}
              </span>
            ) : null}
            {/* Its tick says so where it has one to press. */}
            {reached && !tick?.onToggle ? (
              <span className="sr-only">, passed</span>
            ) : null}
          </span>
          {battleCount || giftCount || tradeCount ? (
            <span
              className={cn(
                "text-ink-3 copy-meta ml-auto inline-flex shrink-0 items-center gap-3",
                /* What's there steps back further: its icons are solid, so they read darker than words. */
                later &&
                  !selected &&
                  "opacity-70 transition-opacity group-hover:opacity-100 group-has-focus-visible:opacity-100",
              )}
            >
              {battleCount ? (
                <PlaceMark
                  count={battleCount}
                  icon={appIcons.product.battle}
                  one="battle"
                  many="battles"
                />
              ) : null}
              {giftCount ? (
                <PlaceMark
                  count={giftCount}
                  icon={appIcons.product.gift}
                  one="gift"
                  many="gifts"
                />
              ) : null}
              {tradeCount ? (
                <PlaceMark
                  count={tradeCount}
                  icon={appIcons.product.trade}
                  one="trade"
                  many="trades"
                />
              ) : null}
            </span>
          ) : null}
        </span>
      </button>
    </div>
  );
};
