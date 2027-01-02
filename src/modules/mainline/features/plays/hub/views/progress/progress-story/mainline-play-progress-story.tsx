"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { useRecordMilestone } from "@/modules/mainline/features/plays/hub/client/use-record-milestone";
import {
  createStampOrder,
  stampStepMs,
  type StampOrder,
} from "@/modules/mainline/features/plays/shared/data/play-stamps";
import { getPlayTeamMemberTip } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { splitPlaceName } from "@/modules/reference/features/maps/utils/place-name";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconDisc } from "@/shared/components/labels/icon-disc";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { useBottomSheetLayout } from "@/shared/hooks/use-bottom-sheet-layout";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { ListWithPanel } from "@/shared/components/surfaces/list-with-panel";

import {
  getOwnStoryBattles,
  groupStoryBattlesByMilestone,
  type StoryMatchupBattle,
  type StoryMatchupsModel,
} from "./data/story-matchups-model";
import {
  buildStoryMap,
  getStoryMapAccess,
  getStoryPlaceVisits,
  isStoryMapFirst,
  type StoryMapPlaceEntry,
} from "./data/story-map-model";
import {
  applyStoryPassedOverrides,
  getStoryPlacesToPass,
  keepPendingPassedOverrides,
  type StoryPassedOverrides,
} from "./data/story-passed-places";
import {
  buildStoryRoute,
  getStoryRouteMilestones,
} from "./data/story-route-model";
import {
  getStoryRouteSteps,
  getStoryStepName,
  getStoryStepWays,
  staysWhenPlacesFold,
  type StoryRouteStep,
} from "./data/story-route-steps";
import { getStoryPlacePokemonByForm } from "./data/story-place-pokemon";
import { buildStoryProgressModel } from "./data/story-progress-model";
import {
  applyStoryRecordingOverrides,
  keepPendingOverrides,
  type StoryRecordingOverrides,
} from "./data/story-recording-overrides";
import type { StoryMilestoneActionIntent } from "./client/story-milestone-action";
import { useStoryListPlace } from "./client/use-story-list-place";
import { useStoryPlaceTicks } from "./client/use-story-place-ticks";
import { useStoryMapPointing } from "./client/use-story-map-pointing";
import { getStoryArrivalTarget } from "./utils/story-arrival";
import {
  getStoryMilestoneChoiceStep,
  type StoryMilestoneChoice,
} from "./utils/story-milestone-choice";
import { StoryMilestoneActions } from "./sections/detail/story-milestone-actions";
import { StoryMilestoneEditor } from "./sections/detail/story-milestone-editor";
import {
  StoryDetail,
  type StoryDetailTarget,
} from "./sections/detail/story-detail";
import {
  getStoryAccessRowId,
  storyAccessBackId,
  storyWhereId,
  type StoryPlaceAccess,
} from "./sections/detail/story-place-detail";
import { StoryPageHead } from "./sections/head/story-page-head";
import {
  getStoryMapPlaceId,
  getStoryMapStopId,
  StoryMap,
} from "./sections/map/story-map";
import {
  getStoryMapStepId,
  storyAllStepsId,
  StoryListWay,
  StoryMapSteps,
  storyStepAfterId,
  storyStepBeforeId,
  StoryStepWalk,
  type StoryStepWay,
} from "./sections/map/story-map-steps";
import { useStoryView } from "./sections/map/use-story-view";
import { StoryRoadmap } from "./sections/route/story-roadmap";
import {
  getStoryRouteRowId,
  getStoryRouteStopId,
} from "./sections/route/story-route-stop";
import type {
  MainlinePlayProgressStoryData,
  StoryMilestone,
  StoryPlace,
  StoryScope,
} from "./types";

/*
 * What is open in the detail: a milestone, or a place on the way to one. A
 * milestone, or a place opened as a row of the list, is a step of the story;
 * a place the map stands for (`fromMap`) is a place.
 */
type StorySelection = (
  | {
      /* The town it was opened from, as a place it gives access to. */
      fromId?: number;
      id: number;
      kind: "milestone";
    }
  | {
      /* The battles fought on the way at this visit. */
      battleIds: number[];
      /* The milestone it leads to shows on the first pass on the way to it. */
      firstPass: boolean;
      /* The place it was entered through, for one with two ways in. */
      fromId?: number;
      /* Opened as the place, which stands for every visit of it: from the map, a step or another place. */
      fromMap?: boolean;
      /* The step open beside an older map when the map opened it, by its route key. */
      fromStepKey?: string;
      key: string;
      kind: "place";
      note: string | null;
      place: StoryPlace;
      towardId: number;
    }
) & {
  /* What it was opened from (a step's link, an Access to list): its way back returns there. */
  back?: StorySelection;
};

/* A step's route key, a milestone's (`stop-<id>`) or a place's. */
const getSelectionKey = (picked: StorySelection | null) =>
  picked?.kind === "place" ? picked.key : picked ? `stop-${picked.id}` : null;

/* A step of the story, not a place the map stands for. */
const isStorySelectionStep = (picked: StorySelection | null) =>
  picked !== null && (picked.kind === "milestone" || !picked.fromMap);

/* A step of the route as what is open in the detail. */
const toStepSelection = (step: StoryRouteStep): StorySelection =>
  step.kind === "stop"
    ? { id: step.milestone.id, kind: "milestone" }
    : {
        battleIds: step.battleIds,
        firstPass: step.firstPass,
        key: step.key,
        kind: "place",
        note: step.note,
        place: step.place,
        towardId: step.toward.id,
      };

/* A place opened as the place, with the visit to show when the route has one. */
const toPlaceSelection = (
  place: StoryPlace,
  entry: StoryMapPlaceEntry | null,
): Extract<StorySelection, { kind: "place" }> => ({
  battleIds: entry?.battleIds ?? [],
  firstPass: entry?.firstPass ?? false,
  fromMap: true,
  key: entry?.key ?? `map-${place.id}`,
  kind: "place",
  note: entry?.note ?? null,
  place,
  towardId: entry?.toward.id ?? 0,
});

const noBattles: StoryMatchupBattle[] = [];

const noStamps: StampOrder = new Map();
const noOverrides: StoryRecordingOverrides = new Map();
const noPassedOverrides: StoryPassedOverrides = new Map();
const noFades: ReadonlySet<number> = new Set();

const withoutMilestone = (order: StampOrder, milestoneId: number) => {
  const next = new Map(order);
  next.delete(milestoneId);
  return next;
};

const getScopeMilestones = (scope: StoryScope) =>
  scope.sections.flatMap((section) => section.milestones);

const getChapterName = (scope: StoryScope, milestone: StoryMilestone | null) =>
  scope.sections.find((section) => section.id === milestone?.categoryId)
    ?.name ?? null;

/*
 * Story: one scope's milestones as one route down the
 * page, the places on the way between them, chapters as signs on it and side
 * content where it sits. A stop or place opens in the detail beside the
 * route from 1024px (your next objective until you pick another), or in a
 * bottom sheet below that, with its battles inside. A game with DLC switches
 * scopes in the page head. Where the scope's region has a map (#109), List
 * and Map switch the route for the same journey drawn where it happens, with
 * the same detail beside it. Red, Blue and Yellow open on the map until you
 * pick a view (#698). Below 1024px the story's steps stand under the map as
 * cards you swipe, open on your next objective, and the map moves to each.
 * From 1024px the list stands beside that map with no switch (#702): the
 * map follows the scroll, a step or place opens in the list's place with the
 * way back to all steps, your next objective has its Record on its row, and
 * a row pointed at lights its place on the map as a place lights its rows.
 * A place on the list has a tick (#725): one tap passes it and the places
 * before it, never a milestone, with Undo, and the map shows them passed.
 * A map still behind the switch keeps the panel beside it.
 * An open step has the ways to the steps before and after it, in the
 * list's order and places too (#725): two arrows beside the way back to all
 * steps, two named buttons first in a panel beside the list or an older map,
 * and at the foot of the sheet below 1024px. A step that is inside a town
 * has a link to it, and one the map draws has See on the map where the map
 * is not on the screen. What you open from a step goes back to that step.
 * A phone opens on your next objective with the empty places past it folded
 * away (its options bring them back; one with a battle, a gift or a trade
 * stays), and every place on the way to it shown, to tick as you walk. The
 * objective's sheet records it, as the red + does from anywhere.
 */
export const MainlinePlayProgressStory = ({
  data,
  matchups,
  playId,
  recordMilestoneId = null,
}: {
  data: MainlinePlayProgressStoryData;
  /* The Story's battles read against your team, for each milestone's sheet. */
  matchups: StoryMatchupsModel | null;
  playId: string;
  /* Opens straight into recording this milestone, as Overview's Record button asks. */
  recordMilestoneId?: number | null;
}) => {
  /*
   * Record and Undo show as soon as they are saved, ahead of the page's
   * own read: these milestones are shown recorded or not until fresh data
   * agrees.
   */
  const [overrides, setOverrides] =
    useState<StoryRecordingOverrides>(noOverrides);
  const [overriddenAt, setOverriddenAt] = useState("");
  /* A place's tick shows the same way, once it is saved. */
  const [passedOverrides, setPassedOverrides] =
    useState<StoryPassedOverrides>(noPassedOverrides);
  const [seenData, setSeenData] = useState(data);

  if (data !== seenData) {
    setSeenData(data);
    setOverrides((current) => keepPendingOverrides(data, current));
    setPassedOverrides((current) =>
      keepPendingPassedOverrides(data.passedStepIds, current),
    );
  }

  const model = useMemo(
    () =>
      buildStoryProgressModel({
        ...applyStoryRecordingOverrides(data, overrides, overriddenAt),
        passedStepIds: applyStoryPassedOverrides(
          data.passedStepIds,
          passedOverrides,
        ),
      }),
    [data, overriddenAt, overrides, passedOverrides],
  );
  const battlesByMilestone = useMemo(
    () => groupStoryBattlesByMilestone(matchups),
    [matchups],
  );
  const placeSlugs = useMemo(() => new Map(data.placeSlugs), [data.placeSlugs]);
  const battlesById = useMemo(
    () =>
      new Map(
        [...battlesByMilestone.values()]
          .flat()
          .map((battle) => [battle.battleId, battle]),
      ),
    [battlesByMilestone],
  );
  const findMilestone = (milestoneId: number | null) =>
    model.scopes
      .flatMap(getScopeMilestones)
      .find((milestone) => milestone.id === milestoneId) ?? null;
  const findScope = (milestoneId: number | null) =>
    model.scopes.find((scope) =>
      getScopeMilestones(scope).some(
        (milestone) => milestone.id === milestoneId,
      ),
    ) ?? null;
  const recordTarget = findMilestone(recordMilestoneId);
  /* A locked or already recorded target opens in its sheet, not for recording. */
  const recordMilestone =
    recordTarget?.isAvailable && !recordTarget.isCompleted
      ? recordTarget
      : null;
  const defaultScope =
    findScope(recordTarget?.id ?? model.nextMilestone?.id ?? null) ??
    model.scopes[0];
  const [activeScopeId, setActiveScopeId] = useState(defaultScope?.id ?? null);
  /* The milestone or place open in the detail. */
  const [selection, setSelection] = useState<StorySelection | null>(
    recordTarget ? { id: recordTarget.id, kind: "milestone" } : null,
  );
  const usesDetailSheet = useBottomSheetLayout();
  const isPhone = useIsMobile();
  /* A phone folds the places with nothing to do there until its options show them. */
  const [showsPlaces, setShowsPlaces] = useState(false);
  /* The step you picked or swiped to; null stands on the next objective. */
  const [mapStepId, setMapStepId] = useState<number | null>(null);
  /* The place See on the map asked for, and what was open and shown then. */
  const [seenOnMap, setSeenOnMap] = useState<{
    at: string;
    slug: string;
  } | null>(null);
  /* Where focus goes once the page has drawn what a tap changed. */
  const pendingFocusId = useRef<string | null>(null);

  useEffect(() => {
    const id = pendingFocusId.current;

    if (id) {
      pendingFocusId.current = null;
      document.getElementById(id)?.focus();
    }
  });
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(
    Boolean(recordTarget && !recordMilestone),
  );
  const [editorIntent, setEditorIntent] =
    useState<StoryMilestoneActionIntent>("complete");
  /* "Record with your team" on a choice: the form opens with the team ticked. */
  const [editorRecordsTeam, setEditorRecordsTeam] = useState(false);
  /* "Record only this one" on a choice: the form opens with the ones before it unticked. */
  const [editorRecordsEarlier, setEditorRecordsEarlier] = useState(true);
  const [editorMilestoneId, setEditorMilestoneId] = useState(
    recordMilestone?.id ?? null,
  );
  const [isEditorOpen, setIsEditorOpen] = useState(Boolean(recordMilestone));
  /*
   * The milestones recorded a moment ago: their stops turn and their markers
   * stamp down, once each, one after another in Story order. Those
   * un-recorded a moment ago pop back to their numbers. Each clears when its
   * animation ends, and all clear when the scope changes, so a remount never
   * replays them.
   */
  const [rowStampOrder, setRowStampOrder] = useState<StampOrder>(noStamps);
  const [fadingMilestoneIds, setFadingMilestoneIds] =
    useState<ReadonlySet<number>>(noFades);
  /* Recorded together: the stops still waiting their turn, in order. */
  const [waitingMilestoneIds, setWaitingMilestoneIds] = useState<number[]>([]);

  /* The cascade: each waiting stop turns, one step after the one before. */
  useEffect(() => {
    if (!waitingMilestoneIds.length) {
      return;
    }

    const timer = window.setTimeout(
      () => setWaitingMilestoneIds((ids) => ids.slice(1)),
      stampStepMs,
    );

    return () => window.clearTimeout(timer);
  }, [waitingMilestoneIds]);
  const recording = useRecordMilestone(playId);
  const placeTicks = useStoryPlaceTicks(playId, (stepIds, passed) =>
    setPassedOverrides((current) => {
      const next = new Map(current);

      for (const stepId of stepIds) {
        next.set(stepId, passed);
      }

      return next;
    }),
  );

  const waitingSet = useMemo(
    () => new Set(waitingMilestoneIds),
    [waitingMilestoneIds],
  );
  const activeScope =
    model.scopes.find((scope) => scope.id === activeScopeId) ??
    defaultScope ??
    null;
  /* The scope's journey on its region's map; null where no map has all of it. */
  const storyMap = useMemo(
    () => (activeScope ? buildStoryMap(activeScope, placeSlugs) : null),
    [activeScope, placeSlugs],
  );
  /* The scope's route, and its steps in the list's order. */
  const route = useMemo(
    () => (activeScope ? buildStoryRoute(activeScope) : []),
    [activeScope],
  );
  const routeSteps = useMemo(() => getStoryRouteSteps(route), [route]);
  const [storedView, setView] = useStoryView(isStoryMapFirst(storyMap));
  /*
   * From 1024px a story whose map opens first has its list beside the map
   * (#702): both at once, so no switch and no stored pick there.
   */
  const besideMap = !usesDetailSheet && isStoryMapFirst(storyMap);
  const view = storyMap ? (besideMap ? "map" : storedView) : "list";
  const openKey = getSelectionKey(selection);
  const rememberListPlace = useStoryListPlace({
    active: besideMap,
    getRowId: getStoryRouteRowId,
    openKey: besideMap ? openKey : null,
  });
  const pointing = useStoryMapPointing({
    active: besideMap,
    isStepOpen: openKey !== null,
    storyMap,
  });
  /* A row of the list opens its step: its place is kept, and focus goes to the way back. */
  const leaveList = (key: string) => {
    if (besideMap) {
      rememberListPlace(key);
      pendingFocusId.current = storyAllStepsId;
    }
  };
  /*
   * A phone opens on the next objective, once, on arrival, unless Record
   * brought you here: it stays put when the objective is on the first
   * screen, and brings it up under the bar with the stop before it when
   * it is further down the route.
   */
  const arrivedAt = useRef<number | null>(
    activeScope?.nextMilestone?.id ?? null,
  );

  useEffect(() => {
    const milestoneId = arrivedAt.current;

    arrivedAt.current = null;

    if (!isPhone || milestoneId === null || recordMilestoneId !== null) {
      return;
    }

    /* A frame on, once the list has rolled up what you've recorded. */
    window.requestAnimationFrame(() => {
      const stop = document.getElementById(getStoryRouteStopId(milestoneId));
      const row = stop?.closest("li");

      if (!row) {
        return;
      }

      /* The stop before it, unless it is rolled up with what you've recorded. */
      const before =
        row.previousElementSibling instanceof HTMLLIElement &&
        !row.previousElementSibling.inert
          ? row.previousElementSibling
          : null;
      /* What the bars cover is the page's scroll padding (app-base.css). */
      const page = getComputedStyle(document.documentElement);
      const target = getStoryArrivalTarget({
        before: before?.getBoundingClientRect() ?? null,
        stop: row.getBoundingClientRect(),
        view: {
          bottom:
            window.innerHeight -
            (Number.parseFloat(page.scrollPaddingBottom) || 0),
          top: Number.parseFloat(page.scrollPaddingTop) || 0,
        },
      });

      if (target) {
        (target === "before" && before ? before : row).scrollIntoView({
          block: "start",
        });
      }
    });
  }, [isPhone, recordMilestoneId]);

  if (!activeScope) {
    return (
      <EmptyState
        headingLevel="h2"
        title="No Story milestones available"
        description="This game's Story tracking data is not available yet."
      />
    );
  }

  const scopeMilestones = getScopeMilestones(activeScope);
  const onMap = view === "map" && storyMap !== null;
  /* A milestone's stop or mark, whichever the open view draws. */
  const getStopId = (milestoneId: number) =>
    onMap ? getStoryMapStopId(milestoneId) : getStoryRouteStopId(milestoneId);
  /*
   * The story's steps, and the one you are on: the one you picked or swiped
   * to, else the next objective, else the last. Below 1024px they stand under
   * the map, and beside it the panel has the ways to the ones before and after.
   */
  const mapSteps = onMap ? getStoryRouteMilestones(activeScope) : [];
  const mapStep =
    mapSteps.find(({ id }) => id === mapStepId) ??
    mapSteps.find(({ id }) => id === activeScope.nextMilestone?.id) ??
    mapSteps.at(-1) ??
    null;
  const toTarget = (
    picked: StorySelection | null,
  ): StoryDetailTarget | null => {
    if (picked?.kind === "place") {
      const all =
        picked.fromMap && storyMap
          ? getStoryPlaceVisits(storyMap, picked.place.id)
          : null;

      return {
        battleIds: all?.battleIds ?? picked.battleIds,
        key: picked.key,
        kind: "place",
        note: picked.note,
        place: picked.place,
        toward: picked.firstPass
          ? (scopeMilestones.find(({ id }) => id === picked.towardId) ?? null)
          : null,
        visits: all?.visits ?? null,
      };
    }

    const milestone = picked
      ? scopeMilestones.find(({ id }) => id === picked.id)
      : null;

    return milestone ? { kind: "milestone", milestone } : null;
  };
  const sheetTarget = toTarget(selection);
  /*
   * Beside the route, the next objective shows until you pick another.
   * Beside the map the list shows until you open a step, which takes its place.
   */
  const shown: StorySelection | null =
    selection ??
    (activeScope.nextMilestone && !besideMap && !usesDetailSheet
      ? { id: activeScope.nextMilestone.id, kind: "milestone" }
      : null);
  const panelTarget = toTarget(shown);
  const getTargetKey = (target: StoryDetailTarget | null) =>
    target?.kind === "place"
      ? target.key
      : target
        ? `stop-${target.milestone.id}`
        : null;
  /* A milestone's own battles; a place's, those on the way at this visit. */
  const getTargetBattles = (target: StoryDetailTarget | null) => {
    if (target?.kind === "place") {
      return target.battleIds.length
        ? target.battleIds.flatMap((battleId) => {
            const battle = battlesById.get(battleId);

            return battle ? [battle] : [];
          })
        : noBattles;
    }

    return target
      ? getOwnStoryBattles(
          battlesByMilestone.get(target.milestone.id) ?? noBattles,
        )
      : noBattles;
  };
  const editorMilestone = findMilestone(editorMilestoneId);
  /* What is marked as open: the sheet's while it is open, else the panel's. */
  const shownTarget = usesDetailSheet
    ? isDetailSheetOpen
      ? sheetTarget
      : null
    : panelTarget;

  const selectMilestone = (milestone: StoryMilestone) => {
    setActiveScopeId(findScope(milestone.id)?.id ?? activeScope.id);
    setSelection({ id: milestone.id, kind: "milestone" });
    setMapStepId(milestone.id);
    /* Beside the route the panel shows it; only below 1024px is it a sheet. */
    setIsDetailSheetOpen(usesDetailSheet);
  };

  const endRecordingReward = () => {
    setWaitingMilestoneIds([]);
    setRowStampOrder(noStamps);
    setFadingMilestoneIds(noFades);
  };

  /* Beside the map: back from the open step to the list, onto its row. */
  const showAllSteps = () => {
    if (openKey) {
      pendingFocusId.current = getStoryRouteRowId(openKey);
    }

    pointing?.showLanded(openKey);
    setSelection(null);
  };

  const selectScope = (scopeId: number) => {
    endRecordingReward();
    setActiveScopeId(scopeId);
    setSelection(null);
    setMapStepId(null);
    setIsDetailSheetOpen(false);
  };

  /* Each view opens on your next objective. */
  const selectView = (next: "list" | "map") => {
    setView(next);
    setSelection(null);
    setMapStepId(null);
    setIsDetailSheetOpen(false);
  };

  /* The member who stands on the map where you are: the first of your team. */
  const partner =
    matchups?.chapters.flatMap((chapter) => chapter.battles)[0]?.members[0]
      ?.member ?? null;
  /* A place's battles on the way at one visit, as its row counts them. */
  const getPlaceBattleCount = (entry: StoryMapPlaceEntry) =>
    getTargetBattles({
      battleIds: entry.battleIds,
      key: entry.key,
      kind: "place",
      note: entry.note,
      place: entry.place,
      toward: entry.firstPass ? entry.toward : null,
    }).length;
  /* A step the list shows: a phone folds the places with nothing to do there. */
  const isStepShown = (step: StoryRouteStep) =>
    !isPhone ||
    showsPlaces ||
    staysWhenPlacesFold(step, activeScope, getPlaceBattleCount);
  /* A step opens as its row does. */
  const openStep = (step: StoryRouteStep) => {
    if (step.kind === "stop") {
      selectMilestone(step.milestone);

      return;
    }

    setSelection(toStepSelection(step));
    setIsDetailSheetOpen(usesDetailSheet);
  };
  /*
   * The ways from the open step to the ones before and after it. Focus
   * stays on the way you pressed, or goes to the other at either end of
   * the story, which has one.
   */
  const walkTo = (step: StoryRouteStep, way: "after" | "before") => {
    const next = getStoryStepWays(routeSteps, step.key, isStepShown);

    pendingFocusId.current = (way === "before" ? next.before : !next.after)
      ? storyStepBeforeId
      : storyStepAfterId;
    openStep(step);
  };
  const { after: stepAfter, before: stepBefore } = isStorySelectionStep(shown)
    ? getStoryStepWays(routeSteps, getSelectionKey(shown), isStepShown)
    : { after: null, before: null };
  /*
   * From a place an older map opened, one way: back to the step you were
   * on, else to the one the panel would stand on.
   */
  const stepBack =
    mapStep && shown?.kind === "place" && shown.fromMap && !shown.back
      ? (routeSteps.find(
          ({ key }) => key === (shown.fromStepKey ?? `stop-${mapStep.id}`),
        ) ?? null)
      : null;
  const wayBefore: StoryStepWay | null = stepBefore
    ? {
        name: getStoryStepName(stepBefore),
        onOpen: () => walkTo(stepBefore, "before"),
      }
    : null;
  const wayAfter: StoryStepWay | null = stepAfter
    ? {
        name: getStoryStepName(stepAfter),
        onOpen: () => walkTo(stepAfter, "after"),
      }
    : null;
  /* A place's tick was tapped: a tick of your own comes off alone; a new one takes the places before it too. */
  const tickPlace = (entry: StoryMapPlaceEntry) => {
    if (entry.stepId !== null) {
      placeTicks.setPassed(
        entry.ticked
          ? [{ name: entry.place.name, stepId: entry.stepId }]
          : getStoryPlacesToPass(route, entry.key),
        !entry.ticked,
      );
    }
  };
  /* An open place step's own mark, with its tick where it has one. */
  const shownStep =
    shown?.kind === "place" && !shown.fromMap
      ? routeSteps.find((step) => step.key === shown.key)
      : null;
  const stepTick =
    shownStep?.kind === "place"
      ? {
          reached: shownStep.reached,
          tick:
            shownStep.stepId === null
              ? null
              : {
                  /* Its milestone recorded holds it passed, with or without a tick. */
                  onToggle: shownStep.toward.isCompleted
                    ? null
                    : () => tickPlace(shownStep),
                  ticked: shownStep.ticked,
                },
        }
      : null;
  const getPlace = (picked: StorySelection) =>
    picked.kind === "place"
      ? picked.place
      : (findMilestone(picked.id)?.place ?? null);
  /*
   * Where what is open leads on the map: the places entered through it, or
   * the drawn place it is inside. Nothing where no map has it.
   */
  const findAccess = (picked: StorySelection | null) => {
    const place = picked ? getPlace(picked) : null;

    return storyMap && place
      ? getStoryMapAccess(storyMap, place.id, picked?.fromId)
      : null;
  };
  /*
   * Opens a place of the open one's Access to list, with the way back to
   * where you were. Focus goes with you, onto that way back.
   */
  const selectAccess = (placeId: number) => {
    const openPlace = shown ? getPlace(shown) : null;
    const next = findAccess(shown)?.inner.find(
      ({ place }) => place.id === placeId,
    );

    if (!shown || !openPlace || !next) {
      return;
    }

    pendingFocusId.current = storyAccessBackId;

    if (next.milestone) {
      setSelection({
        back: shown,
        fromId: openPlace.id,
        id: next.milestone.id,
        kind: "milestone",
      });
      setMapStepId(next.milestone.id);
    } else {
      setSelection({
        ...toPlaceSelection(next.place, next.entry),
        back: shown,
        fromId: openPlace.id,
      });
    }
  };
  /*
   * Back to what the open one was opened from, with focus onto what opened
   * it: its row of the Access to list, else the link under the name.
   */
  const wayBack = shown?.back
    ? {
        name:
          shown.back.kind === "place"
            ? splitPlaceName(shown.back.place.name).name
            : (findMilestone(shown.back.id)?.name ?? ""),
        onSelect: () => {
          const from = shown.back;
          const openPlace = getPlace(shown);

          if (!from) {
            return;
          }

          pendingFocusId.current =
            openPlace &&
            findAccess(from)?.inner.some(
              ({ place }) => place.id === openPlace.id,
            )
              ? getStoryAccessRowId(openPlace.id)
              : storyWhereId;
          setSelection(from);

          if (from.kind === "milestone") {
            setMapStepId(from.id);
          }
        },
      }
    : null;
  /*
   * See on the map, from a step open beside the list or in a sheet: the
   * map takes the list's place with the step's place drawn as the open one.
   * Beside the map the step stays open. Below 1024px its sheet closes, so
   * the map shows.
   */
  const seeOnMap = (picked: StorySelection) => {
    const place = getPlace(picked);
    const slug = place ? storyMap?.slugsByPlaceId.get(place.id)?.[0] : null;

    if (!slug) {
      return;
    }

    const stepId = picked.kind === "milestone" ? picked.id : mapStepId;

    setView("map");
    setSelection(picked);
    setMapStepId(stepId);
    setSeenOnMap({ at: `${getSelectionKey(picked)}/${stepId}`, slug });

    if (usesDetailSheet) {
      setIsDetailSheetOpen(false);
    } else {
      pendingFocusId.current = getStoryMapPlaceId(slug);
    }
  };
  /* Until you open another step or place, or move on along the steps under the map. */
  const seenSlug =
    seenOnMap?.at === `${openKey}/${mapStepId}` ? seenOnMap.slug : null;
  /*
   * Where the open one is, under its name. A step inside a town (its
   * tower, its Gym) links to the town, which opens with the way back to the
   * step. A step the map draws has See on the map while the list stands in
   * the map's place. What was opened from another only says where it is,
   * as its way back is right beside it.
   */
  const shownAccess = findAccess(shown);
  const within = shownAccess?.within ?? null;
  const where =
    !shown || !shownAccess
      ? null
      : shown.back
        ? within
          ? { label: `In ${within.place.name}` }
          : null
        : !isStorySelectionStep(shown)
          ? null
          : within
            ? {
                label: `In ${within.place.name}`,
                onSelect: () => {
                  pendingFocusId.current = storyAccessBackId;
                  setSelection({
                    ...toPlaceSelection(within.place, within.entry),
                    back: shown,
                  });
                },
              }
            : view === "list"
              ? { label: "See on the map", onSelect: () => seeOnMap(shown) }
              : null;
  /* The places entered through the open one, for its Access to list. */
  const access: StoryPlaceAccess | null = shownAccess
    ? {
        places: shownAccess.inner.map(({ milestone, place }) => ({
          id: place.id,
          isMilestone: milestone !== null,
          name: place.name,
          pokemon: getStoryPlacePokemonByForm(
            activeScope.placePokemon.get(place.id) ?? [],
          ).length,
        })),
      }
    : null;
  /* Back onto what opened the sheet: on the map, its step, mark or place. */
  const getSheetReturn = () => {
    if (!onMap || !storyMap || !sheetTarget) {
      return null;
    }

    /* Opened from its town, it goes back to the town. */
    if (sheetTarget.kind === "milestone" && selection?.fromId === undefined) {
      return (
        document.getElementById(getStoryMapStepId(sheetTarget.milestone.id)) ??
        document.getElementById(getStoryMapStopId(sheetTarget.milestone.id))
      );
    }

    const placeId =
      selection?.fromId ??
      (sheetTarget.kind === "place" ? sheetTarget.place.id : null);
    const slug =
      placeId === null ? null : storyMap.slugsByPlaceId.get(placeId)?.[0];

    return slug ? document.getElementById(getStoryMapPlaceId(slug)) : null;
  };
  /* On the list, a place opened from a step goes back onto that step's row. */
  const getListReturn = () => {
    let root = selection;

    while (root?.back) {
      root = root.back;
    }

    const key = getSelectionKey(root);

    return key ? document.getElementById(getStoryRouteRowId(key)) : null;
  };

  const startRecordingReward = (milestoneIds: number[]) => {
    const recordedIds = new Set(milestoneIds);
    const order = createStampOrder(
      model.scopes
        .flatMap(getScopeMilestones)
        .filter((milestone) => recordedIds.has(milestone.id))
        .map((milestone) => milestone.id),
    );

    setRowStampOrder(order);
    setWaitingMilestoneIds([...order.keys()].slice(1));
    setFadingMilestoneIds(noFades);
    /* The steps under the map move on to the next objective. */
    setMapStepId(null);
  };

  /* Shows saved milestones recorded or not, with the reward or the fade. */
  const showRecording = (milestoneIds: number[], recorded: boolean) => {
    setOverriddenAt(new Date().toISOString());
    setOverrides((current) => {
      const next = new Map(current);

      for (const milestoneId of milestoneIds) {
        next.set(milestoneId, recorded);
      }

      return next;
    });

    if (recorded) {
      startRecordingReward(milestoneIds);
    } else {
      startUnrecordingFade(milestoneIds);
    }
  };

  const startUnrecordingFade = (milestoneIds: number[]) => {
    setWaitingMilestoneIds([]);
    setRowStampOrder(noStamps);
    setFadingMilestoneIds(new Set(milestoneIds));
  };

  /*
   * What a milestone's actions do (`getStoryMilestoneChoiceStep`): Record is
   * one tap, and its stop's marker stamps down. A choice milestone, and what
   * a recorded one offers, opens the form.
   */
  const openEditor = (
    milestone: StoryMilestone,
    choice: StoryMilestoneChoice,
  ) => {
    const step = getStoryMilestoneChoiceStep(
      milestone,
      choice,
      findScope(milestone.id) ?? activeScope,
    );

    setIsDetailSheetOpen(false);

    if (step.kind === "instant") {
      /*
       * Beside the route the panel stays on what was recorded, with focus
       * back on its stop, so a second tap never records the next one.
       */
      if (besideMap && selection === null) {
        /* Recorded from its row beside the map: the list stays, with focus on that row. */
        pendingFocusId.current = getStoryRouteStopId(milestone.id);
      } else if (!usesDetailSheet) {
        setSelection({ id: milestone.id, kind: "milestone" });
        /* In the list's place its Record is gone once saved: focus goes to the way back. */
        pendingFocusId.current = besideMap
          ? storyAllStepsId
          : getStopId(milestone.id);
      }

      recording.recordInstant(
        { id: milestone.id, name: milestone.name },
        {
          earlierMilestoneIds: step.earlierMilestoneIds,
          includeTeam: step.includeTeam,
          keepsSnapshot: step.keepsSnapshot,
          onChange: showRecording,
          toastMessage: step.toastMessage,
        },
      );
      return;
    }

    setEditorMilestoneId(milestone.id);
    setEditorIntent(step.intent);
    setEditorRecordsTeam(step.recordsTeam);
    setEditorRecordsEarlier(step.recordsEarlier);
    setIsEditorOpen(true);
  };

  const finishEditing = (message: string | null, milestoneIds: number[]) => {
    setIsEditorOpen(false);

    if (editorIntent === "complete" && editorMilestone) {
      startRecordingReward(milestoneIds);
      toast.success(message ?? `${editorMilestone.name} recorded`);
      return;
    }

    if (editorIntent === "incomplete") {
      startUnrecordingFade(milestoneIds);
    }

    if (message) {
      toast.success(message);
    }
  };

  const storyMapBlock =
    onMap && storyMap ? (
      <div className="grid min-w-0 grid-cols-1 gap-3 [--region-map-height:clamp(14rem,calc(100svh-21rem),32rem)] md:[--region-map-height:clamp(24rem,calc(100svh-35.5rem),60rem)] lg:[--region-map-height:clamp(24rem,calc(100svh-39rem),60rem)]">
        <StoryMap
          here={
            partner ? (
              <PokemonAvatar
                className="size-9"
                decorative
                noTip="covered"
                {...getPlayTeamMemberTip(partner)}
              />
            ) : (
              <IconDisc tone="band">
                <AppIcon icon={appIcons.product.location} />
              </IconDisc>
            )
          }
          onMilestoneSelect={(milestone) => selectMilestone(milestone)}
          onPlacePoint={pointing?.map.onPlacePoint}
          onPlaceSelect={(place, entry) => {
            setSelection({
              ...toPlaceSelection(place, entry),
              /* From place to place on the map, the step you were on is kept. */
              fromStepKey: isStorySelectionStep(shown)
                ? (getSelectionKey(shown) ?? undefined)
                : shown?.kind === "place"
                  ? shown.fromStepKey
                  : undefined,
            });
            setIsDetailSheetOpen(usesDetailSheet);
          }}
          opensSheet={usesDetailSheet}
          pointedSlug={pointing?.map.pointedSlug ?? seenSlug}
          shownSlug={seenSlug}
          scope={activeScope}
          /* Beside the list nothing is ringed until you open a step. */
          selectedMilestoneId={
            shownTarget?.kind === "milestone"
              ? shownTarget.milestone.id
              : shownTarget || besideMap
                ? null
                : (mapStep?.id ?? null)
          }
          selectedPlaceId={
            shownTarget?.kind === "place" ? shownTarget.place.id : null
          }
          stepMilestoneId={usesDetailSheet ? (mapStep?.id ?? null) : null}
          storyMap={storyMap}
        />
        {mapStep && usesDetailSheet ? (
          <StoryMapSteps
            currentId={mapStep.id}
            milestones={mapSteps}
            nextId={activeScope.nextMilestone?.id ?? null}
            onCurrentChange={setMapStepId}
            onOpen={(milestone) => selectMilestone(milestone)}
          />
        ) : null}
      </div>
    ) : null;
  const roadmap = (
    <StoryRoadmap
      fadingMilestoneIds={fadingMilestoneIds}
      compact={besideMap}
      linked={pointing?.list}
      nextAction={
        besideMap
          ? (milestone) => (
              <StoryMilestoneActions
                onRow
                milestone={milestone}
                onAction={(choice) => openEditor(milestone, choice)}
                saving={
                  recording.isPending &&
                  recording.pendingMilestoneId === milestone.id
                }
              />
            )
          : undefined
      }
      getPlaceBattleCount={getPlaceBattleCount}
      onMilestoneSelect={(milestone) => {
        leaveList(`stop-${milestone.id}`);
        selectMilestone(milestone);
      }}
      onMotionEnd={(milestoneId) => {
        setRowStampOrder((order) => withoutMilestone(order, milestoneId));
        setFadingMilestoneIds((ids) => {
          const next = new Set(ids);
          next.delete(milestoneId);
          return next;
        });
      }}
      onPlaceTick={tickPlace}
      onPlaceSelect={(entry) => {
        leaveList(entry.key);
        openStep(entry);
      }}
      opensSheet={usesDetailSheet}
      scope={activeScope}
      opensNextStop={isPhone}
      showPlaces={!isPhone || showsPlaces}
      selectedKey={
        usesDetailSheet
          ? isDetailSheetOpen
            ? getTargetKey(sheetTarget)
            : null
          : getTargetKey(panelTarget)
      }
      stampOrder={rowStampOrder}
      waitingMilestoneIds={waitingSet}
    />
  );
  /* Beside the route or the map from 1024px; below that the sheet has it. */
  const detailPanel = usesDetailSheet ? null : (
    <StoryDetail
      key={getTargetKey(panelTarget) ?? "none"}
      battles={getTargetBattles(panelTarget)}
      chapterName={
        panelTarget?.kind === "milestone"
          ? getChapterName(activeScope, panelTarget.milestone)
          : null
      }
      access={access}
      back={wayBack}
      onAccessSelect={selectAccess}
      layout="panel"
      onAction={openEditor}
      open
      returnsFocus={!isEditorOpen}
      savingMilestoneId={
        recording.isPending ? recording.pendingMilestoneId : null
      }
      scope={activeScope}
      steps={
        besideMap ? (
          <StoryListWay
            after={wayAfter}
            before={wayBefore}
            onBack={showAllSteps}
          />
        ) : (
          <StoryStepWalk
            after={wayAfter}
            before={
              stepBack
                ? {
                    back: true,
                    name: getStoryStepName(stepBack),
                    onOpen: () => {
                      pendingFocusId.current = storyStepBeforeId;
                      openStep(stepBack);
                    },
                  }
                : wayBefore
            }
          />
        )
      }
      tick={stepTick}
      where={where}
      target={panelTarget}
    />
  );

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6">
      <StoryPageHead
        onScopeChange={selectScope}
        onShowsPlacesChange={setShowsPlaces}
        phone={isPhone}
        scope={activeScope}
        scopes={model.scopes}
        showsPlaces={showsPlaces}
        view={
          storyMap && !besideMap ? { onChange: selectView, value: view } : null
        }
      />

      {besideMap ? (
        <ListWithPanel
          list={roadmap}
          listWidth="mapPanel"
          over={panelTarget ? detailPanel : null}
          panel={storyMapBlock}
        />
      ) : (
        <ListWithPanel
          list={storyMapBlock ?? roadmap}
          listWidth={storyMapBlock ? "map" : "route"}
          panel={detailPanel}
        />
      )}

      {/* Only in the sheet layout: widen the window and the panel takes over. */}
      <StoryDetail
        battles={getTargetBattles(sheetTarget)}
        chapterName={
          sheetTarget?.kind === "milestone"
            ? getChapterName(activeScope, sheetTarget.milestone)
            : null
        }
        access={access}
        back={wayBack}
        onAccessSelect={selectAccess}
        layout="sheet"
        onAction={openEditor}
        onOpenChange={setIsDetailSheetOpen}
        returnTo={
          onMap ? getSheetReturn : selection?.back ? getListReturn : undefined
        }
        open={isDetailSheetOpen && usesDetailSheet}
        returnsFocus={!isEditorOpen}
        scope={activeScope}
        target={sheetTarget}
        tick={stepTick}
        walk={
          stepBefore || stepAfter ? (
            <StoryStepWalk after={wayAfter} before={wayBefore} foot />
          ) : undefined
        }
        where={where}
      />

      <StoryMilestoneEditor
        intent={editorIntent}
        milestone={editorMilestone}
        onOpenChange={setIsEditorOpen}
        onSaved={finishEditing}
        open={isEditorOpen}
        playId={playId}
        recordsEarlier={editorRecordsEarlier}
        recordsTeam={editorRecordsTeam}
      />
    </div>
  );
};
