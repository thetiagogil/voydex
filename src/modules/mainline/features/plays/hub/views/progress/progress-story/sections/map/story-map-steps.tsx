"use client";

import { useEffect, useRef } from "react";

import { tourTarget } from "@/config/tour";
import { MilestoneMarker } from "@/modules/mainline/features/plays/shared/components/milestone-marker";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Carousel } from "@/shared/components/surfaces/carousel";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";
import { getScrollBehavior } from "@/shared/utils/motion";

import type { StoryMilestone } from "../../types";

/* A step's card id, so focus can come back to it when its sheet closes. */
export const getStoryMapStepId = (milestoneId: number) =>
  `story-map-step-${milestoneId}`;

/* A swipe is over once the row has stood still this long. */
const settleMs = 120;

/* Where the row stands with a card in its middle. */
const getCentredLeft = (row: HTMLElement, card: HTMLElement) =>
  card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;

/*
 * The story's steps under the map, below 1024px where no panel says what
 * comes next (#698): one card each in the list's order, so a choice or a
 * legendary you may skip is reached from here too. The row opens on your
 * next objective. A swipe settles on a card and the map moves to where it
 * happens, and a mark opened on the map brings its card. A card opens its
 * milestone's sheet.
 */
export const StoryMapSteps = ({
  currentId,
  milestones,
  nextId,
  onCurrentChange,
  onOpen,
}: {
  /* The step in the middle of the row. */
  currentId: number;
  milestones: StoryMilestone[];
  /* Your next objective; null once the story is done. */
  nextId: number | null;
  onCurrentChange: (milestoneId: number) => void;
  onOpen: (milestone: StoryMilestone) => void;
}) => {
  const row = useRef<HTMLDivElement>(null);
  const settling = useRef<number | undefined>(undefined);
  const hasOpened = useRef(false);
  const currentIndex = milestones.findIndex(({ id }) => id === currentId);

  useEffect(() => {
    const list = row.current;
    const card = document.getElementById(getStoryMapStepId(currentId));

    if (list && card?.parentElement) {
      list.scrollTo({
        behavior: hasOpened.current ? getScrollBehavior() : "instant",
        left: getCentredLeft(list, card.parentElement),
      });
      hasOpened.current = true;
    }
  }, [currentId]);

  useEffect(() => () => window.clearTimeout(settling.current), []);

  const readCurrent = () => {
    const list = row.current;

    if (!list) {
      return;
    }

    const distances = [...list.children].map((card) =>
      card instanceof HTMLElement
        ? Math.abs(getCentredLeft(list, card) - list.scrollLeft)
        : Number.POSITIVE_INFINITY,
    );
    const settled = milestones[distances.indexOf(Math.min(...distances))];

    if (settled && settled.id !== currentId) {
      onCurrentChange(settled.id);
    }
  };

  return (
    <div className="min-w-0">
      <Carousel
        ref={row}
        render={<ul />}
        aria-label="Story steps"
        /* Room above for a card's focus ring, given back so the gap stays. */
        className="-mx-4 -mt-1.5 items-stretch px-4 pt-1.5 pb-3 max-sm:[--scroll-fade-size:0px] sm:-mx-6 sm:px-6 sm:pt-1.5"
        fadeEdges
        initialEdges={{
          canScrollEnd: currentIndex < milestones.length - 1,
          canScrollStart: currentIndex > 0,
        }}
        onScroll={() => {
          window.clearTimeout(settling.current);
          settling.current = window.setTimeout(readCurrent, settleMs);
        }}
        snap
      >
        {milestones.map((milestone) => {
          const isNext = milestone.id === nextId;

          return (
            <li
              key={milestone.id}
              className="w-4/5 max-w-80 shrink-0 list-none"
            >
              <button
                id={getStoryMapStepId(milestone.id)}
                type="button"
                aria-current={milestone.id === currentId ? "step" : undefined}
                aria-haspopup="dialog"
                {...(isNext ? tourTarget("story-next") : null)}
                onClick={() => onOpen(milestone)}
                className="tile-link focus-ring flex size-full items-center gap-3 text-left"
              >
                <MilestoneMarker
                  ahead="art"
                  badge={milestone.badge}
                  sequence={milestone.sequence}
                  size="lg"
                  state={
                    milestone.isCompleted ? "done" : isNext ? "next" : "todo"
                  }
                  subject={milestone.subject}
                  typeSlug={milestone.typeSlug}
                />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span
                    className={cn(
                      "copy-strong truncate leading-tight",
                      isNext ? "text-select-ink" : "text-ink",
                    )}
                  >
                    {milestone.name}
                  </span>
                  <FactRow
                    className={cn(
                      "text-13",
                      isNext
                        ? "text-select-ink font-extrabold"
                        : "text-ink-3 font-semibold",
                    )}
                    facts={[
                      isNext
                        ? "Next objective"
                        : milestone.isCompleted
                          ? "Recorded"
                          : milestone.sequence === null
                            ? "Optional"
                            : "Ahead",
                    ]}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </Carousel>
    </div>
  );
};

/* The two ways' ids, so focus stays on them as the panel changes. */
const stepBeforeId = "story-step-before";
const stepAfterId = "story-step-after";

/*
 * The way to the steps before and after, first in the panel beside the map
 * (#698), where it stays under the pointer whatever the panel shows. In the
 * list's order, as the cards below 1024px. From a place there is one way:
 * back to the step you were on.
 */
export const StoryMapWalk = ({
  current,
  isOpen,
  milestones,
  onOpen,
}: {
  /* The step you are on. */
  current: StoryMilestone;
  /* Whether the panel shows it; false while it shows a place. */
  isOpen: boolean;
  milestones: StoryMilestone[];
  /* Opens a step, and says which way holds focus once it is open. */
  onOpen: (milestone: StoryMilestone, focusId: string) => void;
}) => {
  const index = milestones.findIndex(({ id }) => id === current.id);
  const before = isOpen ? milestones[index - 1] : current;
  const after = isOpen ? milestones[index + 1] : undefined;

  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      {before ? (
        <Button
          id={stepBeforeId}
          type="button"
          variant="secondary"
          className="min-w-0"
          onClick={() =>
            /* The first step has none before it: focus goes to the other way. */
            onOpen(before, isOpen && index === 1 ? stepAfterId : stepBeforeId)
          }
        >
          <AppIcon icon={appIcons.actions.back} inline="start" />
          <span className="truncate">
            <span className="sr-only">
              {isOpen ? "Step before: " : "Back to "}
            </span>
            {before.name}
          </span>
        </Button>
      ) : null}
      {after ? (
        <Button
          id={stepAfterId}
          type="button"
          variant="secondary"
          className="ml-auto min-w-0"
          onClick={() =>
            /* Nor has the last one any after it. */
            onOpen(
              after,
              index === milestones.length - 2 ? stepBeforeId : stepAfterId,
            )
          }
        >
          <span className="truncate">
            <span className="sr-only">Step after: </span>
            {after.name}
          </span>
          <AppIcon icon={appIcons.actions.continue} inline="end" />
        </Button>
      ) : null}
    </div>
  );
};

/* The way back's id, so focus lands on it when a step takes the list's place. */
export const storyAllStepsId = "story-all-steps";

/*
 * Over a step or place open in the list's place, beside the map (#702): the
 * way back to the list, and for a step the ones before and after as two
 * arrows, each named on hover and focus. In the list's order, as
 * `StoryMapWalk`. A place has only the way back.
 */
export const StoryListWay = ({
  current,
  milestones,
  onBack,
  onOpen,
}: {
  /* The open step; null while a place is open. */
  current: StoryMilestone | null;
  milestones: StoryMilestone[];
  onBack: () => void;
  /* Opens a step, and says which arrow holds focus once it is open. */
  onOpen: (milestone: StoryMilestone, focusId: string) => void;
}) => {
  const index = current
    ? milestones.findIndex(({ id }) => id === current.id)
    : -1;
  const before = index > 0 ? milestones[index - 1] : undefined;
  const after = index >= 0 ? milestones[index + 1] : undefined;

  return (
    <div className="mb-5 flex items-center gap-2">
      <Button
        id={storyAllStepsId}
        type="button"
        variant="secondary"
        className="mr-auto"
        onClick={onBack}
      >
        <AppIcon icon={appIcons.actions.back} inline="start" />
        All steps
      </Button>
      {before ? (
        <IconTip
          label={before.name}
          trigger={
            <Button
              id={stepBeforeId}
              type="button"
              variant="secondary"
              size="icon"
              aria-label={`Step before: ${before.name}`}
              onClick={() =>
                /* The first step has none before it: focus goes to the other arrow. */
                onOpen(before, index === 1 ? stepAfterId : stepBeforeId)
              }
            >
              <AppIcon icon={appIcons.actions.previous} />
            </Button>
          }
        />
      ) : null}
      {after ? (
        <IconTip
          label={after.name}
          trigger={
            <Button
              id={stepAfterId}
              type="button"
              variant="secondary"
              size="icon"
              aria-label={`Step after: ${after.name}`}
              onClick={() =>
                /* Nor has the last one any after it. */
                onOpen(
                  after,
                  index === milestones.length - 2 ? stepBeforeId : stepAfterId,
                )
              }
            >
              <AppIcon icon={appIcons.actions.next} />
            </Button>
          }
        />
      ) : null}
    </div>
  );
};
