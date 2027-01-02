"use client";

import { StatusBadge } from "@/shared/components/labels/status-badge";
import { useMemo, useState, type ReactNode } from "react";

import { MilestoneMarker } from "@/modules/mainline/features/plays/shared/components/milestone-marker";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import type { StampOrder } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import type { PlayMilestoneState } from "@/modules/mainline/features/plays/shared/data/play-milestones";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { getHoverFocusHandlers } from "@/shared/hooks/use-hover-focus";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

import {
  findLaterChapterKeys,
  findStopChapterKey,
  getCurrentChapterKey,
  splitStoryRouteChapters,
  type StoryRouteChapter,
} from "../../data/story-route-chapters";
import {
  buildStoryRoute,
  getStoryRouteRoll,
  isStoryRouteEntryDone,
  type StoryRouteEntry,
} from "../../data/story-route-model";
import { countStoryPlaceHandovers } from "../../data/story-place-pokemon";
import { staysWhenPlacesFold } from "../../data/story-route-steps";
import type { StoryMilestone, StoryScope } from "../../types";
import { StoryChapter } from "./story-chapter";
import { StoryMilestoneMemento } from "./story-milestone-memento";
import {
  StoryRoute,
  StoryRouteLine,
  type StoryRouteLineKind,
  type StoryRouteRoll,
} from "./story-route";
import {
  getStoryRoutePlaceId,
  getStoryRouteStopId,
  StoryRoutePlace,
  StoryRouteStop,
  type StoryRoutePointing,
} from "./story-route-stop";

type StoryRoutePlaceEntry = Extract<StoryRouteEntry, { kind: "place" }>;
type StoryRouteItem = StoryRouteChapter["entries"][number];

const getStoryMilestoneState = (
  milestone: StoryMilestone,
  nextMilestoneId: number | null,
): PlayMilestoneState =>
  milestone.isCompleted
    ? "done"
    : milestone.id === nextMilestoneId
      ? "next"
      : "todo";

/*
 * Story as a roadmap (#108, #199, #698): one card with one line down it,
 * every chapter in order as a sign on that line (`StoryChapter`) with its
 * route under it, the places on the way to each milestone between them and
 * side content as optional stops where it sits (`buildStoryRoute`). A place
 * has a tick of its own (#725), until the milestone it leads to is recorded
 * and holds it passed. Every
 * chapter folds; only the one you're in starts open, and a folded one shows
 * how far along it is. An open chapter starts on what comes next: what you
 * had recorded when you came is rolled up above it under a fade
 * (`StoryRouteRoll`), and what you record on this visit stays where it is.
 * Chapters played in any order sit together under one note on the line. Milestones recorded
 * together cascade: each stop waits as it was, then its marker stamps down,
 * one after another in Story order; one un-recorded pops back to its number.
 */
export const StoryRoadmap = ({
  compact = false,
  fadingMilestoneIds,
  getPlaceBattleCount,
  linked = null,
  nextAction,
  onMilestoneSelect,
  onMotionEnd,
  onPlaceSelect,
  onPlaceTick,
  opensNextStop = false,
  opensSheet,
  scope,
  selectedKey,
  showPlaces = true,
  stampOrder,
  waitingMilestoneIds,
}: {
  /* The milestones un-recorded a moment ago, whose markers pop back once. */
  /*
   * The list in a narrow column beside the map (#702): a recorded stop
   * shows the Pokémon you chose and never the team, as on a phone.
   */
  compact?: boolean;
  fadingMilestoneIds: ReadonlySet<number>;
  /* The battles at a place on the way, for its row. */
  getPlaceBattleCount: (entry: StoryRoutePlaceEntry) => number;
  /*
   * Beside the map (#702) the list and the map light each other: a row
   * pointed at names its place (`onPoint`), a row whose place is under the
   * pointer on the map comes forward (`isLit`), and the row you come back to
   * from its step is landed on (`isLanded`, by its key).
   */
  linked?: {
    isLanded: (key: string) => boolean;
    isLit: (placeId: number | null) => boolean;
    onPoint: (placeId: number | null) => void;
  } | null;
  /*
   * What records your next objective, on its row: beside the map no detail
   * stands open to hold it (#702).
   */
  nextAction?: (milestone: StoryMilestone) => ReactNode;
  onMilestoneSelect: (milestone: StoryMilestone) => void;
  /* Called once a marker has stamped or popped. */
  onMotionEnd: (milestoneId: number) => void;
  onPlaceSelect: (entry: StoryRoutePlaceEntry) => void;
  /* A place's tick was tapped: pass it, or take its tick off. */
  onPlaceTick: (entry: StoryRoutePlaceEntry) => void;
  /*
   * Starts open the chapter that shows the next objective even when that
   * is side content, which opens no chapter by itself (a phone, whose dock
   * offers Record for it).
   */
  opensNextStop?: boolean;
  /* Below 1024px a stop opens a sheet; beside the route, the detail panel. */
  opensSheet: boolean;
  scope: StoryScope;
  /* The route key of the stop or place open in the detail, if any. */
  selectedKey: string | null;
  /*
   * Every place on the way between milestones. Off (a phone, until All
   * places), the route keeps its milestones, the places on the way to your
   * next objective, which you tick as you walk (#725), and past those only
   * the places with a battle, a gift or a trade.
   */
  showPlaces?: boolean;
  /* The milestones recorded a moment ago, whose markers stamp as they turn. */
  stampOrder: StampOrder;
  /* Recorded a moment ago but still waiting their turn in the cascade. */
  waitingMilestoneIds: ReadonlySet<number>;
}) => {
  const nextMilestoneId = scope.nextMilestone?.id ?? null;
  /*
   * Stops still waiting their turn in the cascade read as they were, so the
   * line and the counts fill in as their stamps land, not before.
   */
  const blocks = useMemo(
    () =>
      buildStoryRoute(
        waitingMilestoneIds.size
          ? {
              ...scope,
              sections: scope.sections.map((section) => ({
                ...section,
                milestones: section.milestones.map((milestone) =>
                  waitingMilestoneIds.has(milestone.id)
                    ? { ...milestone, completedAt: null, isCompleted: false }
                    : milestone,
                ),
              })),
            }
          : scope,
      ),
    [scope, waitingMilestoneIds],
  );

  /*
   * Every chapter folds from its sign. The one you're in starts open and
   * the rest folded; a chapter you open or fold stays as you left it. A
   * step opened from elsewhere (the arrows, the map) opens its chapter.
   */
  const getArrivalChapterKey = () =>
    getCurrentChapterKey(scope) ??
    (opensNextStop ? findStopChapterKey(blocks, nextMilestoneId) : null);
  /* The chapter you were in when you came, so recording never folds it away. */
  /* What was behind you when you came: only that rolls up, never what you record now. */
  const getArrivalDoneKeys = () =>
    new Set(
      blocks
        .flatMap((block) =>
          block.kind === "route" ? block.entries : block.routes.flat(),
        )
        .filter(isStoryRouteEntryDone)
        .map((entry) => entry.key),
    );
  const [arrival, setArrival] = useState(() => ({
    chapterKey: getArrivalChapterKey(),
    doneKeys: getArrivalDoneKeys(),
    scopeId: scope.id,
  }));
  const [chapterOpen, setChapterOpen] = useState<ReadonlyMap<string, boolean>>(
    new Map(),
  );
  /* The chapters whose recorded stops you unrolled. */
  const [unrolled, setUnrolled] = useState<ReadonlySet<string>>(new Set());
  /* Nothing seen yet, so a stop already open when you come unrolls its rows too. */
  const [seenSelectedKey, setSeenSelectedKey] = useState<string | null>(null);

  if (arrival.scopeId !== scope.id) {
    setArrival({
      chapterKey: getArrivalChapterKey(),
      doneKeys: getArrivalDoneKeys(),
      scopeId: scope.id,
    });
    setChapterOpen(new Map());
    setUnrolled(new Set());
  }

  const currentChapterKey = arrival.chapterKey;
  const isChapterOpen = (signKey: string) =>
    chapterOpen.get(signKey) ?? signKey === currentChapterKey;

  const toggleChapter = (signKey: string) =>
    setChapterOpen((current) =>
      new Map(current).set(signKey, !isChapterOpen(signKey)),
    );

  /* What's given or traded there shows the first time the route comes by. */
  const getHandovers = (item: StoryRoutePlaceEntry) =>
    item.firstVisit
      ? countStoryPlaceHandovers(scope.placePokemon.get(item.place.id) ?? [])
      : { gifts: 0, trades: 0 };

  /* A row names its place while the pointer or the keyboard is on it. */
  const getPointing = (
    placeId: number | null,
  ): StoryRoutePointing | undefined =>
    linked && placeId !== null
      ? {
          ...getHoverFocusHandlers(placeId, linked.onPoint),
          onPointerLeave: () => linked.onPoint(null),
        }
      : undefined;

  const renderEntry = (item: StoryRouteItem, later = false) => {
    if (item.kind === "place") {
      const handovers = getHandovers(item);

      return (
        <StoryRoutePlace
          landed={linked?.isLanded(item.key)}
          lit={linked?.isLit(item.place.id)}
          pointing={getPointing(item.place.id)}
          battleCount={getPlaceBattleCount(item)}
          giftCount={handovers.gifts}
          tradeCount={handovers.trades}
          id={getStoryRoutePlaceId(item.key)}
          name={item.place.name}
          onSelect={() => onPlaceSelect(item)}
          opensSheet={opensSheet}
          later={later && !item.reached}
          reached={item.reached}
          selected={item.key === selectedKey}
          tick={
            item.stepId === null
              ? null
              : {
                  /* Its milestone recorded holds it passed, with or without a tick. */
                  onToggle: item.toward.isCompleted
                    ? null
                    : () => onPlaceTick(item),
                  ticked: item.ticked,
                }
          }
        />
      );
    }

    /* Its turn in the cascade hasn't come: shown as it was (see `blocks`). */
    const isWaiting = waitingMilestoneIds.has(item.milestone.id);
    const { milestone } = item;
    const state = getStoryMilestoneState(milestone, nextMilestoneId);
    const motion = isWaiting
      ? null
      : milestone.isCompleted
        ? stampOrder.has(milestone.id)
          ? "recorded"
          : null
        : fadingMilestoneIds.has(milestone.id)
          ? "unrecorded"
          : null;

    const action = state === "next" ? nextAction?.(milestone) : null;
    const stop = (
      <StoryRouteStop
        id={getStoryRouteStopId(milestone.id)}
        landed={linked?.isLanded(item.key)}
        lit={linked?.isLit(milestone.place?.id ?? null)}
        pointing={getPointing(milestone.place?.id ?? null)}
        later={later && state === "todo"}
        memento={
          state === "done" ? (
            <StoryMilestoneMemento milestone={milestone} teamHidden={compact} />
          ) : null
        }
        /* A recorded stop on the way is a row of its own, tinted in its badge's type. */
        tint={
          state === "done" && !item.optional
            ? getPokemonTypeCssVariables(milestone.badge?.type ?? null)
            : null
        }
        name={milestone.name}
        onSelect={() => onMilestoneSelect(milestone)}
        opensSheet={opensSheet}
        /* Named for its place (S.S. Anne, Silph Co.): said once. */
        place={
          milestone.place && milestone.place.name !== milestone.name
            ? milestone.place.name
            : null
        }
        selected={item.key === selectedKey}
        state={state}
        onAnimationEnd={(event) => {
          if (
            motion &&
            (event.animationName === "slap" ||
              event.animationName === "marker-in")
          ) {
            onMotionEnd(milestone.id);
          }
        }}
        marker={
          <MilestoneMarker
            badge={milestone.badge}
            popIn={motion !== null}
            ahead="art"
            sequence={milestone.sequence}
            /* An optional stop is a detour off the route: a step smaller. */
            size={item.optional ? "md" : "lg"}
            state={state}
            subject={milestone.subject}
            /* Still ahead: it sinks back, so the way you've come stands out. */
            className={
              state === "todo" ? "bg-surface-2 inset-ring-dash" : undefined
            }
            typeSlug={milestone.typeSlug}
          />
        }
        recordedOn={
          state === "done" ? (
            <>
              <span className="sr-only">Recorded </span>
              <PlayMomentTime
                value={milestone.completedAt}
                format="date"
                fallback="Recorded"
              />
            </>
          ) : null
        }
        status={
          state === "done" ? null : state ===
            "next" /* The ring says it; the stop says it to a screen reader. */ ? null : !milestone.isAvailable ? (
            <StatusBadge dot={false}>
              <AppIcon icon={appIcons.status.locked} size="sm" />
              Locked
            </StatusBadge>
          ) : milestone.sequence === null ? (
            <StatusBadge dot={false}>Optional</StatusBadge>
          ) : null
        }
      />
    );

    /* Its Record stands at the row's end, beside the stop and never inside it. */
    return action ? (
      <>
        {stop}
        <span className="flex shrink-0 items-center pr-2">{action}</span>
      </>
    ) : (
      stop
    );
  };

  const laterChapterKeys = findLaterChapterKeys(blocks, nextMilestoneId);
  /*
   * A chapter's rows as the list shows them: on a phone, only the places on
   * the way to your next objective and the ones with something there.
   */
  const getShownEntries = (chapter: StoryRouteChapter) =>
    chapter.entries.filter(
      (entry) =>
        showPlaces || staysWhenPlacesFold(entry, scope, getPlaceBattleCount),
    );
  /* Every chapter in the order it stands on the line. */
  const chapterGroups = blocks.map((block) => ({
    block,
    chapters:
      block.kind === "route"
        ? splitStoryRouteChapters(block.entries)
        : block.routes.flatMap((entries) => splitStoryRouteChapters(entries)),
  }));
  const chapters = chapterGroups.flatMap((group) => group.chapters);
  /*
   * How the line reaches a chapter's sign from the chapter above it: walked
   * when both ends are behind you, grey past your next objective's chapter.
   * None for the first chapter and past the last.
   */
  const getLineInto = (index: number): StoryRouteLineKind | null => {
    const chapter = chapters[index];

    if (index <= 0 || !chapter) {
      return null;
    }

    if (laterChapterKeys.has(chapter.key)) {
      return "later";
    }

    const before = getShownEntries(chapters[index - 1]).at(-1);
    const first = getShownEntries(chapter)[0];

    return before &&
      first &&
      isStoryRouteEntryDone(before) &&
      isStoryRouteEntryDone(first)
      ? "done"
      : "ahead";
  };

  const chapterCard = (chapter: StoryRouteChapter, label: string) => {
    const stops = chapter.entries.flatMap((entry) =>
      entry.kind === "stop"
        ? [
            {
              milestone: entry.milestone,
              /* As its Optional badge and the head's count read it. */
              optional: entry.milestone.sequence === null,
            },
          ]
        : [],
    );
    const isOpen = isChapterOpen(chapter.key);
    const entries = getShownEntries(chapter);
    const index = chapters.indexOf(chapter);
    const lineIn = getLineInto(index);
    const lineOn = getLineInto(index + 1);
    /* From the sign down to its first row. */
    const lineDown: StoryRouteLineKind = laterChapterKeys.has(chapter.key)
      ? "later"
      : entries[0] && isStoryRouteEntryDone(entries[0])
        ? "done"
        : "ahead";
    /*
     * What comes after your next objective steps back: the rest of its
     * chapter, and every chapter after it. What you recorded out of turn
     * there keeps its colour.
     */
    const nextIndex = entries.findIndex(
      (entry) =>
        entry.kind === "stop" && entry.milestone.id === nextMilestoneId,
    );
    const laterKeys = new Set(
      (laterChapterKeys.has(chapter.key)
        ? entries
        : nextIndex < 0
          ? []
          : entries.slice(nextIndex + 1)
      )
        .filter((entry) => !isStoryRouteEntryDone(entry))
        .map((entry) => entry.key),
    );
    const rolled = getStoryRouteRoll(entries, arrival.doneKeys);
    const rolledStops = rolled
      ? entries
          .slice(0, rolled.rows)
          .flatMap((entry) => (entry.kind === "stop" ? [entry.milestone] : []))
      : [];
    const roll: StoryRouteRoll | null = rolled
      ? {
          count: rolled.rows,
          detail:
            rolledStops.length > 1
              ? `${rolledStops[0].name} to ${rolledStops.at(-1)?.name}`
              : rolledStops[0].name,
          label: `${rolled.stops} recorded`,
          /* The last three, the newest in front and the two before it peeking out behind. */
          marker: rolledStops
            .slice(-3)
            .reverse()
            .map((milestone, index) => (
              <span
                key={milestone.id}
                style={{ zIndex: 3 - index }}
                className={cn("relative", index > 0 && "-ml-9")}
              >
                <MilestoneMarker
                  badge={milestone.badge}
                  ahead="art"
                  sequence={milestone.sequence}
                  size="lg"
                  state="done"
                  subject={milestone.subject}
                  typeSlug={milestone.typeSlug}
                />
              </span>
            )),
          onOpenChange: (open) =>
            setUnrolled((current) => {
              const next = new Set(current);

              if (open) {
                next.add(chapter.key);
              } else {
                next.delete(chapter.key);
              }

              return next;
            }),
          open: unrolled.has(chapter.key),
        }
      : null;

    /* A stop opened from elsewhere (the map, a link) unrolls the rows it is under. */
    if (
      roll &&
      !roll.open &&
      selectedKey !== seenSelectedKey &&
      entries.slice(0, roll.count).some((entry) => entry.key === selectedKey)
    ) {
      roll.onOpenChange(true);
    }

    return (
      <StoryChapter
        key={chapter.key}
        lineIn={lineIn}
        lineOut={isOpen && entries.length ? lineDown : lineOn}
        later={
          laterChapterKeys.has(chapter.key) &&
          !entries.some((entry) => entry.key === selectedKey)
        }
        name={chapter.sign.name}
        onToggle={() => toggleChapter(chapter.key)}
        open={isOpen}
        stops={stops}
      >
        {entries.length ? (
          <StoryRoute
            label={label}
            leadIn={lineDown}
            leadOut={lineOn}
            items={entries}
            getKey={(item) => item.key}
            isLater={(item) => laterKeys.has(item.key)}
            isQuiet={(item) => item.optional}
            isTravelled={(item, next) =>
              isStoryRouteEntryDone(item) && isStoryRouteEntryDone(next)
            }
            renderStop={(item) => renderEntry(item, laterKeys.has(item.key))}
            roll={roll}
          />
        ) : null}
      </StoryChapter>
    );
  };

  const cards = chapterGroups.flatMap(({ block, chapters: group }) => {
    const signs = group.map((chapter) =>
      chapterCard(chapter, `${chapter.sign.name} route`),
    );

    if (block.kind === "route" || !group.length) {
      return signs;
    }

    const lineIn = getLineInto(chapters.indexOf(group[0]));

    return [
      <section
        key={block.key}
        aria-label="Chapters in any order"
        className="grid"
      >
        {/* A note on the line, before the chapters it speaks for. */}
        <p className="text-ink-2 copy-label relative flex min-h-10 items-center gap-2 pr-2 pl-18.5">
          {lineIn ? (
            <StoryRouteLine className="top-0 h-full" kind={lineIn} />
          ) : null}
          <AppIcon icon={appIcons.product.journey} size="sm" />
          In any order
        </p>
        {signs}
      </section>,
    ];
  });

  if (selectedKey !== seenSelectedKey) {
    setSeenSelectedKey(selectedKey);

    /* A step opened from elsewhere (an arrow, the map) opens the chapter it is in. */
    const opened = chapters.find((chapter) =>
      chapter.entries.some((entry) => entry.key === selectedKey),
    );

    if (opened && !isChapterOpen(opened.key)) {
      setChapterOpen((current) => new Map(current).set(opened.key, true));
    }
  }

  return (
    <Card
      role="region"
      aria-label={`${scope.label} route`}
      /* Visible overflow, so a recorded row's focus ring is never cut. */
      className="gap-0 overflow-visible"
    >
      {cards}
    </Card>
  );
};
