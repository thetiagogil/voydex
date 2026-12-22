"use client";

import { StatusBadge } from "@/shared/components/labels/status-badge";
import { useEffect, useMemo, useRef, useState } from "react";

import { MilestoneMarker } from "@/modules/mainline/features/plays/shared/components/milestone-marker";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import type { StampOrder } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import type { PlayMilestoneState } from "@/modules/mainline/features/plays/shared/data/play-milestones";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { Button } from "@/shared/components/ui/button";

import {
  findStopChapterKey,
  getCurrentChapterKey,
  splitStoryRouteChapters,
  type StoryRouteChapter,
} from "../../data/story-route-chapters";
import {
  buildStoryRoute,
  isStoryRouteEntryDone,
  type StoryRouteEntry,
} from "../../data/story-route-model";
import { countStoryPlaceHandovers } from "../../data/story-place-pokemon";
import type { StoryMilestone, StoryScope } from "../../types";
import { StoryChapterCard } from "./story-chapter-card";
import { useStoryHidesRecorded } from "./use-story-hides-recorded";
import { StoryMilestoneMemento } from "./story-milestone-memento";
import { StoryRoute } from "./story-route";
import {
  getStoryRoutePlaceId,
  getStoryRouteStopId,
  StoryRoutePlace,
  StoryRouteStop,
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
 * Story as a roadmap (#108, #199): every chapter in order, each its own card
 * (`StoryChapterCard`) with its route down one line, the places on the way
 * to each milestone between them and side content as optional stops where
 * it sits (`buildStoryRoute`). Every chapter folds; only the one you're in
 * starts open, and a folded one shows how far along it is. Chapters
 * played in any order sit together under one label. Milestones recorded
 * together cascade: each stop waits as it was, then its marker stamps down,
 * one after another in Story order; one un-recorded pops back to its number.
 */
export const StoryRoadmap = ({
  fadingMilestoneIds,
  getPlaceBattleCount,
  onMilestoneSelect,
  onMotionEnd,
  onPlaceSelect,
  opensNextStop = false,
  opensSheet,
  scope,
  selectedKey,
  showPlaces = true,
  stampOrder,
  waitingMilestoneIds,
}: {
  /* The milestones un-recorded a moment ago, whose markers pop back once. */
  fadingMilestoneIds: ReadonlySet<number>;
  /* The battles at a place on the way, for its row. */
  getPlaceBattleCount: (entry: StoryRoutePlaceEntry) => number;
  onMilestoneSelect: (milestone: StoryMilestone) => void;
  /* Called once a marker has stamped or popped. */
  onMotionEnd: (milestoneId: number) => void;
  onPlaceSelect: (entry: StoryRoutePlaceEntry) => void;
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
   * places), the route keeps its milestones and only the places with a
   * battle, a gift or a trade.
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
   * the rest folded; a chapter you open or fold stays as you left it.
   */
  const getArrivalChapterKey = () =>
    getCurrentChapterKey(scope) ??
    (opensNextStop ? findStopChapterKey(blocks, nextMilestoneId) : null);
  /* The chapter you were in when you came, so recording never folds it away. */
  const [arrival, setArrival] = useState(() => ({
    chapterKey: getArrivalChapterKey(),
    scopeId: scope.id,
  }));
  const [chapterOpen, setChapterOpen] = useState<ReadonlyMap<string, boolean>>(
    new Map(),
  );

  if (arrival.scopeId !== scope.id) {
    setArrival({ chapterKey: getArrivalChapterKey(), scopeId: scope.id });
    setChapterOpen(new Map());
  }

  const currentChapterKey = arrival.chapterKey;
  const isChapterOpen = (signKey: string) =>
    chapterOpen.get(signKey) ?? signKey === currentChapterKey;

  /* Story's Hide recorded, kept on this device. */
  const [hidesRecorded, setHidesRecorded] = useStoryHidesRecorded();
  /*
   * A focused stop that leaves once its stamp lands hands focus to the next
   * objective, or to Show recorded when nothing is left.
   */
  const focusesOn = useRef(false);
  const showRecordedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!focusesOn.current) {
      return;
    }

    focusesOn.current = false;
    (nextMilestoneId === null
      ? null
      : document.getElementById(getStoryRouteStopId(nextMilestoneId))
    )?.focus() ?? showRecordedRef.current?.focus();
  });

  const toggleChapter = (signKey: string) =>
    setChapterOpen((current) =>
      new Map(current).set(signKey, !isChapterOpen(signKey)),
    );

  /* What's given or traded there shows the first time the route comes by. */
  const getHandovers = (item: StoryRoutePlaceEntry) =>
    item.firstVisit
      ? countStoryPlaceHandovers(scope.placePokemon.get(item.place.id) ?? [])
      : { gifts: 0, trades: 0 };

  /* A place with a battle, a gift or a trade: it stays when places fold. */
  const hasSomethingThere = (item: StoryRoutePlaceEntry) => {
    const handovers = getHandovers(item);

    return handovers.gifts + handovers.trades + getPlaceBattleCount(item) > 0;
  };

  const renderEntry = (item: StoryRouteItem) => {
    if (item.kind === "place") {
      const handovers = getHandovers(item);

      return (
        <StoryRoutePlace
          battleCount={getPlaceBattleCount(item)}
          giftCount={handovers.gifts}
          tradeCount={handovers.trades}
          id={getStoryRoutePlaceId(item.key)}
          name={item.place.name}
          onSelect={() => onPlaceSelect(item)}
          opensSheet={opensSheet}
          reached={item.reached}
          selected={item.key === selectedKey}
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

    return (
      <StoryRouteStop
        id={getStoryRouteStopId(milestone.id)}
        memento={
          state === "done" ? (
            <StoryMilestoneMemento milestone={milestone} />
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
            /* Hidden once its stamp lands: focus goes on, not to the page. */
            if (
              hidesRecorded &&
              milestone.isCompleted &&
              event.currentTarget.contains(document.activeElement)
            ) {
              focusesOn.current = true;
            }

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
    /*
     * Hidden, a recorded milestone leaves the route with the places on the
     * way to it. One recorded a moment ago stays until its stamp has landed,
     * in an open chapter only: a folded one never draws the stamp.
     */
    const isOpen = isChapterOpen(chapter.key);
    const isHidden = (entry: StoryRouteItem) =>
      hidesRecorded &&
      isStoryRouteEntryDone(entry) &&
      !(
        isOpen &&
        entry.kind === "stop" &&
        (stampOrder.has(entry.milestone.id) ||
          waitingMilestoneIds.has(entry.milestone.id))
      );
    const entries = chapter.entries.filter(
      (entry) =>
        (showPlaces || entry.kind === "stop" || hasSomethingThere(entry)) &&
        !isHidden(entry),
    );

    /* A chapter with nothing left leaves the page. */
    if (hidesRecorded && !entries.some((entry) => entry.kind === "stop")) {
      return null;
    }

    return (
      <StoryChapterCard
        key={chapter.key}
        hidesRecorded={hidesRecorded}
        name={chapter.sign.name}
        onToggle={() => toggleChapter(chapter.key)}
        open={isOpen}
        stops={stops}
      >
        {entries.length ? (
          <StoryRoute
            label={label}
            items={entries}
            getKey={(item) => item.key}
            isQuiet={(item) => item.optional}
            isTravelled={(item, next) =>
              isStoryRouteEntryDone(item) && isStoryRouteEntryDone(next)
            }
            renderStop={renderEntry}
          />
        ) : null}
      </StoryChapterCard>
    );
  };

  const cards = blocks.flatMap((block) => {
    if (block.kind === "route") {
      return splitStoryRouteChapters(block.entries).map((chapter) =>
        chapterCard(chapter, `${chapter.sign.name} route`),
      );
    }

    const anyOrder = block.routes
      .flatMap((entries) =>
        splitStoryRouteChapters(entries).map((chapter) =>
          chapterCard(chapter, `${chapter.sign.name} route`),
        ),
      )
      .filter(Boolean);

    return anyOrder.length
      ? [
          <section
            key={block.key}
            aria-label="Chapters in any order"
            className="grid gap-3"
          >
            <p className="text-ink-2 copy-label flex items-center gap-2 px-2">
              <AppIcon icon={appIcons.product.journey} size="sm" />
              In any order
            </p>
            {anyOrder}
          </section>,
        ]
      : [];
  });
  /* Everything hidden: one card says so, with the way back. */
  const hasCards = cards.some(Boolean);

  return (
    <div
      role="region"
      aria-label={`${scope.label} route`}
      className="grid content-start gap-4"
    >
      {hasCards ? (
        cards
      ) : (
        <EmptyState
          title="Everything is recorded"
          description="Every milestone in this story is recorded. Show them again to look back."
          action={
            <Button
              ref={showRecordedRef}
              type="button"
              variant="secondary"
              onClick={() => setHidesRecorded(false)}
            >
              Show recorded
            </Button>
          }
        />
      )}
    </div>
  );
};
