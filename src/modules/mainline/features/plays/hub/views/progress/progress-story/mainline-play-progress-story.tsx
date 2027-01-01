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
  StoryMapWalk,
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

/* What is open in the detail: a milestone, or a place on the way to one. */
type StorySelection =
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
      /* Opened from the map, which stands for the place and every visit of it. */
      fromMap?: boolean;
      key: string;
      kind: "place";
      note: string | null;
      place: StoryPlace;
      towardId: number;
    };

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
 * A map still behind the switch keeps the panel beside it, which starts
 * with the steps before and after.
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
  const [storedView, setView] = useStoryView(isStoryMapFirst(storyMap));
  /*
   * From 1024px a story whose map opens first has its list beside the map
   * (#702): both at once, so no switch and no stored pick there.
   */
  const besideMap = !usesDetailSheet && isStoryMapFirst(storyMap);
  const view = storyMap ? (besideMap ? "map" : storedView) : "list";
  const openKey =
    selection?.kind === "place"
      ? selection.key
      : selection
        ? `stop-${selection.id}`
        : null;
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
  const panelTarget =
    sheetTarget ??
    (activeScope.nextMilestone && !besideMap
      ? { kind: "milestone" as const, milestone: activeScope.nextMilestone }
      : null);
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

  const selectMilestone = (milestone: StoryMilestone, fromId?: number) => {
    setActiveScopeId(findScope(milestone.id)?.id ?? activeScope.id);
    setSelection({ fromId, id: milestone.id, kind: "milestone" });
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
  /*
   * A place opened from the map, with the visit to show when the route has
   * one, and the place it was entered through.
   */
  const openMapPlace = (
    place: StoryPlace,
    entry: StoryMapPlaceEntry | null,
    fromId?: number,
  ) => {
    setSelection({
      battleIds: entry?.battleIds ?? [],
      firstPass: entry?.firstPass ?? false,
      fromId,
      fromMap: true,
      key: entry?.key ?? `map-${place.id}`,
      kind: "place",
      note: entry?.note ?? null,
      place,
      towardId: entry?.toward.id ?? 0,
    });
  };
  /*
   * Where a place open on the map leads: the places entered through it, or
   * the one it is entered through. A milestone has only the way back to the
   * town it was opened from.
   */
  const findAccess = (target: StoryDetailTarget | null) => {
    const place =
      target?.kind === "place"
        ? target.place
        : selection?.fromId !== undefined
          ? target?.milestone.place
          : null;

    return onMap && storyMap && place
      ? getStoryMapAccess(storyMap, place.id, selection?.fromId)
      : null;
  };
  /*
   * Opens a place from the open one's Access to list, or goes back to the
   * place it is entered through. Focus goes with you: onto the way back
   * going in, onto the place's row coming back.
   */
  const selectAccess = (target: StoryDetailTarget | null, placeId: number) => {
    const found = findAccess(target);

    const openPlace =
      target?.kind === "place" ? target.place : target?.milestone.place;

    if (!found || !openPlace) {
      return;
    }

    if (found.within?.place.id === placeId) {
      pendingFocusId.current = getStoryAccessRowId(openPlace.id);
      openMapPlace(found.within.place, found.within.entry);

      return;
    }

    const next = found.inner.find(({ place }) => place.id === placeId);

    if (next) {
      pendingFocusId.current = storyAccessBackId;

      if (next.milestone) {
        selectMilestone(next.milestone, openPlace.id);
      } else {
        openMapPlace(next.place, next.entry, openPlace.id);
      }
    }
  };
  const getAccess = (
    target: StoryDetailTarget | null,
  ): StoryPlaceAccess | null => {
    const found = findAccess(target);

    return found
      ? {
          places: found.inner.map(({ milestone, place }) => ({
            id: place.id,
            isMilestone: milestone !== null,
            name: place.name,
            pokemon: getStoryPlacePokemonByForm(
              activeScope.placePokemon.get(place.id) ?? [],
            ).length,
          })),
          within: found.within
            ? { id: found.within.place.id, name: found.within.place.name }
            : null,
        }
      : null;
  };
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
            openMapPlace(place, entry);
            setIsDetailSheetOpen(usesDetailSheet);
          }}
          opensSheet={usesDetailSheet}
          pointedSlug={pointing?.map.pointedSlug}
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
      getPlaceBattleCount={(entry) =>
        getTargetBattles({
          battleIds: entry.battleIds,
          key: entry.key,
          kind: "place",
          note: entry.note,
          place: entry.place,
          toward: entry.firstPass ? entry.toward : null,
        }).length
      }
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
      onPlaceTick={(entry) => {
        if (entry.stepId === null) {
          return;
        }

        /* A tick of your own comes off alone; a new one takes the places before it too. */
        placeTicks.setPassed(
          entry.ticked
            ? [{ name: entry.place.name, stepId: entry.stepId }]
            : getStoryPlacesToPass(buildStoryRoute(activeScope), entry.key),
          !entry.ticked,
        );
      }}
      onPlaceSelect={(entry) => {
        leaveList(entry.key);
        setSelection({
          battleIds: entry.battleIds,
          firstPass: entry.firstPass,
          key: entry.key,
          kind: "place",
          note: entry.note,
          place: entry.place,
          towardId: entry.toward.id,
        });
        setIsDetailSheetOpen(usesDetailSheet);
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
      access={getAccess(panelTarget)}
      onAccessSelect={(placeId) => selectAccess(panelTarget, placeId)}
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
            current={
              panelTarget?.kind === "milestone"
                ? (mapSteps.find(({ id }) => id === panelTarget.milestone.id) ??
                  null)
                : null
            }
            milestones={mapSteps}
            onBack={showAllSteps}
            onOpen={(milestone, focusId) => {
              pendingFocusId.current = focusId;
              selectMilestone(milestone);
            }}
          />
        ) : mapStep ? (
          <StoryMapWalk
            /* From the step the panel shows, which stays on one you just recorded. */
            current={
              (panelTarget?.kind === "milestone"
                ? mapSteps.find(({ id }) => id === panelTarget.milestone.id)
                : undefined) ?? mapStep
            }
            isOpen={panelTarget?.kind !== "place"}
            milestones={mapSteps}
            onOpen={(milestone, focusId) => {
              pendingFocusId.current = focusId;
              selectMilestone(milestone);
            }}
          />
        ) : null
      }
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
        access={getAccess(sheetTarget)}
        onAccessSelect={(placeId) => selectAccess(sheetTarget, placeId)}
        layout="sheet"
        onAction={openEditor}
        onOpenChange={setIsDetailSheetOpen}
        returnTo={onMap ? getSheetReturn : undefined}
        open={isDetailSheetOpen && usesDetailSheet}
        returnsFocus={!isEditorOpen}
        scope={activeScope}
        target={sheetTarget}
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
