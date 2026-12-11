"use client";

import { useIsMobile } from "@/shared/hooks/use-mobile";
import { useRef, useState, type CSSProperties } from "react";

import { appRoutes } from "@/config/routes";
import { PlayRow } from "@/modules/mainline/shared/components/play-row";
import type { StatsModel } from "@/modules/mainline/shared/data/stats-model";
import {
  formatWholeHours,
  joinStatsList,
} from "@/modules/mainline/shared/utils/stats-format";
import { getGameColourStyle } from "@/modules/reference/features/games/utils/game-color-styles";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { SectionHead } from "@/shared/components/section-head";
import { Card } from "@/shared/components/ui/card";
import { OverlaySheet } from "@/shared/components/overlay-sheet";
import { useHoverFocus } from "@/shared/hooks/use-hover-focus";
import { cn } from "@/shared/utils/cn";
import {
  getHoverFocusClassName,
  isOutsideKeyFocus,
} from "@/shared/utils/hover-focus";
import { FactRow } from "@/shared/components/fact-row";

type StatsTimeSectionProps = {
  stats: StatsModel;
};

type TimeRow = StatsModel["time"][number];

/*
 * The donut names the five Plays with the most time (three on a phone); the
 * rest share a slice.
 */
const shownByDefault = 5;
const shownOnPhones = 3;

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/* The gap between slices, along the ring. */
const SLICE_GAP = 1.6;

/*
 * Each Play's colour: its game's, lighter for a second or third Play of the
 * same game (v3), so two Scarlet Plays stay apart.
 */
const getRowColours = (rows: TimeRow[]) => {
  const seen = new Map<string, number>();

  return rows.map((row) => {
    const key = row.gameSlug ?? row.gameName;
    const repeat = seen.get(key) ?? 0;

    seen.set(key, repeat + 1);

    return {
      ...getGameColourStyle(row.gameSlug),
      "--slice":
        repeat === 0
          ? "var(--game)"
          : `color-mix(in oklab, var(--game) ${repeat === 1 ? 60 : 35}%, white)`,
    } as CSSProperties;
  });
};

type FocusProps = ReturnType<
  ReturnType<typeof useHoverFocus<string>>["getFocusProps"]
>;

/*
 * One Play's time, as the row every list of Plays uses: its colour on the
 * ring, hours and share. Hovering it picks out its slice.
 */
const TimeCard = ({
  colour,
  focusProps,
  isDimmed = false,
  row,
}: {
  colour: CSSProperties;
  focusProps?: FocusProps;
  isDimmed?: boolean;
  row: TimeRow;
}) => (
  <PlayRow
    style={colour}
    href={appRoutes.mainlinePlay(row.playId)}
    linkProps={focusProps}
    className={getHoverFocusClassName(isDimmed)}
    play={{
      gameName: row.gameName,
      gameSlug: row.gameSlug,
      name: row.playName,
    }}
    detail={[
      <span key="hours" className="inline-flex items-center gap-1.5">
        <span
          aria-hidden
          className="size-2.5 shrink-0 rounded-full bg-(--slice)"
        />
        {formatWholeHours(row.minutes)}
      </span>,
      `${row.share}%`,
    ]}
  />
);

/*
 * The time as one ring: a slice per Play in its game's colour, the rest as
 * one quiet slice, and the total in the middle. Hovering a slice picks out
 * its card (the rest's is See all) and fades the others.
 */
const TimeDonut = ({
  activeKey,
  colours,
  getFocusProps,
  minutes,
  otherMinutes,
  rows,
}: {
  activeKey: string | null;
  colours: CSSProperties[];
  getFocusProps: (key: string) => FocusProps;
  minutes: number;
  otherMinutes: number;
  rows: TimeRow[];
}) => {
  const total = Math.max(minutes, 1);
  const slices = [
    ...rows.map((row, index) => ({
      colour: colours[index],
      key: row.playId,
      minutes: row.minutes,
    })),
    ...(otherMinutes
      ? [
          {
            colour: { "--slice": "var(--mute)" } as CSSProperties,
            key: "other",
            minutes: otherMinutes,
          },
        ]
      : []),
  ];
  let start = 0;

  return (
    <div className="relative grid size-44 shrink-0 place-items-center sm:size-52">
      <svg
        viewBox="0 0 100 100"
        aria-hidden
        className="absolute inset-0 -rotate-90"
      >
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="13"
          className="stroke-track"
        />
        {slices.map((slice) => {
          const length = (slice.minutes / total) * CIRCUMFERENCE;
          const offset = start;

          start += length;

          return (
            <circle
              key={slice.key}
              cx="50"
              cy="50"
              r={RADIUS}
              fill="none"
              strokeWidth={activeKey === slice.key ? 16 : 13}
              style={slice.colour}
              {...getFocusProps(slice.key)}
              className={cn(
                getHoverFocusClassName(isOutsideKeyFocus(activeKey, slice.key)),
                "cursor-pointer stroke-(--slice) transition-[opacity,stroke-width]",
              )}
              strokeDasharray={`${Math.max(length - SLICE_GAP, 0.5)} ${CIRCUMFERENCE}`}
              strokeDashoffset={-offset}
            />
          );
        })}
      </svg>
      <span className="relative flex flex-col items-center">
        <span className="figure">{Math.round(minutes / 60)}</span>
        <span className="text-ink-2 copy-label">hours</span>
      </span>
    </div>
  );
};

/*
 * Where your time went: one ring with a slice per Play (the five with the
 * most time, three on a phone, then the rest together) beside a card for each, picked out
 * together on hover; a card opens its Play, and See all opens every Play's
 * card in a dialog. Plays without playtime are named under it,
 * not counted.
 */
export const StatsTimeSection = ({ stats }: StatsTimeSectionProps) => {
  const [isAllOpen, setIsAllOpen] = useState(false);
  /* The Play (or "other", the rest) picked out by hovering. */
  const {
    clear,
    focus: activeKey,
    getFocusProps,
    scopeProps,
  } = useHoverFocus<string>();
  const otherFocusProps = getFocusProps("other");
  /* Set briefly while the closed dialog returns focus to See all. */
  const returningFocus = useRef(false);
  const colours = getRowColours(stats.time);
  const shown = useIsMobile() ? shownOnPhones : shownByDefault;
  const rows = stats.time.slice(0, shown);
  const hidden = stats.time.slice(shown);
  const otherMinutes = hidden.reduce((total, row) => total + row.minutes, 0);
  const untracked = stats.untrackedPlayLabels;
  const hours = Math.round(stats.minutes / 60);

  return (
    <section aria-labelledby="stats-time" className="flex flex-col gap-4">
      <SectionHead
        title="Where your time went"
        titleId="stats-time"
        aside={stats.time.length ? undefined : "No playtime recorded yet"}
      />
      <Card className="gap-4">
        {stats.time.length ? (
          <div
            {...scopeProps}
            className="flex flex-col items-center gap-4 md:flex-row md:items-center md:gap-8"
          >
            <TimeDonut
              activeKey={activeKey}
              colours={colours}
              getFocusProps={getFocusProps}
              minutes={stats.minutes}
              otherMinutes={otherMinutes}
              rows={rows}
            />
            <ul className="grid w-full min-w-0 flex-1 gap-2 sm:grid-cols-2">
              {rows.map((row, index) => (
                <TimeCard
                  key={row.playId}
                  colour={colours[index]!}
                  focusProps={getFocusProps(row.playId)}
                  isDimmed={isOutsideKeyFocus(activeKey, row.playId)}
                  row={row}
                />
              ))}
              {hidden.length ? (
                <li className="flex min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      clear();
                      setIsAllOpen(true);
                    }}
                    {...otherFocusProps}
                    onFocus={(event) => {
                      /* Not when the closing dialog hands focus back. */
                      if (!returningFocus.current) {
                        otherFocusProps.onFocus(event);
                      }
                    }}
                    className={cn(
                      "tile-link focus-ring flex w-full min-w-0 items-center gap-3 text-left",
                      getHoverFocusClassName(
                        isOutsideKeyFocus(activeKey, "other"),
                      ),
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="text-link copy-strong block truncate">
                        See all {stats.time.length} Plays
                      </span>
                      <FactRow
                        className="text-ink-2 copy-meta tabular-nums"
                        facts={[
                          <span
                            key="more"
                            className="inline-flex items-center gap-1.5"
                          >
                            <span
                              aria-hidden
                              className="bg-mute size-2.5 shrink-0 rounded-full"
                            />
                            {hidden.length} more
                          </span>,
                          formatWholeHours(otherMinutes),
                        ]}
                      />
                    </span>
                    <AppIcon
                      icon={appIcons.actions.next}
                      size="md"
                      className="text-ink-3"
                    />
                  </button>
                </li>
              ) : null}
            </ul>
          </div>
        ) : (
          /* No playtime yet: the ring keeps its place, empty, beside how it fills. */
          <div className="flex flex-col items-center gap-4 md:flex-row md:items-center md:gap-8">
            <TimeDonut
              activeKey={null}
              colours={[]}
              getFocusProps={getFocusProps}
              minutes={0}
              otherMinutes={0}
              rows={[]}
            />
            <p className="text-ink-2 copy-note max-w-md max-md:text-center">
              Add playtime in a Play&apos;s settings and this shows where your
              hours go. It&apos;s optional. Everything else here works without
              it.
            </p>
          </div>
        )}

        {stats.time.length && untracked.length ? (
          <p className="text-ink-2 copy-meta">
            {untracked.length > 3
              ? `${untracked.length} Plays have no playtime recorded, so they aren't counted.`
              : `${joinStatsList(untracked, "and")} ${untracked.length === 1 ? "has" : "have"} no playtime recorded, so ${untracked.length === 1 ? "it isn't" : "they aren't"} counted.`}
          </p>
        ) : null}
      </Card>

      <OverlaySheet
        open={isAllOpen}
        size="xl"
        title="Where your time went"
        description={`${hours} hours across ${stats.time.length} Plays, most first`}
        bodyClassName="grid content-start gap-6"
        onOpenChange={(open) => {
          setIsAllOpen(open);
          if (open) return;
          clear();
          returningFocus.current = true;
          window.setTimeout(() => {
            returningFocus.current = false;
          }, 400);
        }}
      >
        <ul className="grid gap-2 sm:grid-cols-2">
          {stats.time.map((row, index) => (
            <TimeCard key={row.playId} colour={colours[index]!} row={row} />
          ))}
        </ul>
      </OverlaySheet>
    </section>
  );
};
