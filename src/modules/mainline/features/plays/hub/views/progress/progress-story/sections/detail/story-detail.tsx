"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { splitPlaceName } from "@/modules/reference/features/maps/utils/place-name";
import { TextLink } from "@/shared/components/actions/text-link";
import { MilestoneMarker } from "@/modules/mainline/features/plays/shared/components/milestone-marker";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconDisc } from "@/shared/components/labels/icon-disc";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";

import type { StoryPlaceVisit } from "../../data/story-map-model";
import type { StoryMatchupBattle } from "../../data/story-matchups-model";
import { getStoryMilestoneHandovers } from "../../data/story-place-pokemon";
import type { StoryMilestone, StoryPlace, StoryScope } from "../../types";
import { useBattleReplay } from "../../client/use-battle-replay";
import type { StoryFight } from "../../data/story-battle-reading";
import {
  BattleReplayActions,
  BattleReplayBody,
  BattleReplaySides,
} from "../battles/story-battle-replay";
import {
  getWatchButtonId,
  StoryBattleReport,
} from "../battles/story-battle-report";
import {
  getStoryRoutePlaceId,
  getStoryRouteStopId,
  StoryPlaceTick,
  type StoryRoutePlaceTick,
} from "../route/story-route-stop";
import type { StoryMilestoneChoice } from "../../utils/story-milestone-choice";
import { StoryMilestoneActions } from "./story-milestone-actions";
import {
  getStoryBattleRowId,
  StoryMilestoneBattles,
} from "./story-milestone-battles";
import { StoryMilestoneDetail } from "./story-milestone-detail";
import {
  StoryAccessBack,
  StoryPlaceDetail,
  storyWhereId,
  type StoryPlaceAccess,
} from "./story-place-detail";
import { StoryPokemonByWay } from "./story-place-pokemon-list";

/* What the detail shows: a milestone, or a place on the way to one. */
export type StoryDetailTarget =
  | { kind: "milestone"; milestone: StoryMilestone }
  | {
      /* The battles fought on the way at this visit. */
      battleIds: number[];
      key: string;
      kind: "place";
      /* What happens there, in a line; null where nothing does. */
      note: string | null;
      place: StoryPlace;
      /* The milestone the route reaches next from the place. */
      toward: StoryMilestone | null;
      /* Every visit of a place the map opened, when the story comes there more than once. */
      visits?: StoryPlaceVisit[] | null;
    };

/*
 * A milestone or place opened from Story's route (#199): beside the route
 * from 1024px (`panel`, following the scroll), in a bottom sheet below it
 * (`sheet`). A milestone's marker and name head it; then where it stands,
 * what it asks, what has to come first and what was recorded with it, and
 * its battles one line each, then the Pokémon handed over at its place
 * (#322) that no choice offers, with Record (or Edit, once recorded) at its
 * foot. A place shows what happens there, the places entered through it,
 * its battles and the Pokémon found there.
 *
 * A step of the story and a place on the map share that layout and read
 * apart by their head (#725). A step (a row of the list, or one the arrows
 * reach) wears its own mark: a milestone's marker, a place's tick, which
 * ticks from here too. It has the ways to the steps before and after,
 * first in the panel (`steps`) or at the sheet's foot (`walk`), and a small
 * link under its name that opens the town it is in, or shows it on the map
 * (`where`). A place the map opened wears the pin and has no arrows. What
 * was opened from another (a place from a step or from the town it is
 * entered through) has the way back in its mark's place (`back`) and says
 * where it is under its name. A battle opens its report in a sheet of its own
 * beside the route, or in the same sheet below 1024px with a way back, so
 * the route behind never changes. Focus follows: onto the
 * report's title when it opens, back onto the battle's row on the way back.
 */
export const StoryDetail = ({
  access,
  back: wayBack = null,
  battles,
  chapterName,
  layout,
  onAccessSelect,
  onAction,
  onOpenChange,
  open,
  returnTo,
  returnsFocus,
  savingMilestoneId = null,
  scope,
  steps,
  target,
  tick = null,
  walk,
  where = null,
}: {
  /* The places entered through the open one. */
  access?: StoryPlaceAccess | null;
  /* The step or place it was opened from, which its way back returns to. */
  back?: { name: string; onSelect: () => void } | null;
  /* The battles at this milestone or place. */
  battles: StoryMatchupBattle[];
  chapterName: string | null;
  layout: "panel" | "sheet";
  /* Opens a place of the Access to list. */
  onAccessSelect?: (placeId: number) => void;
  onAction: (milestone: StoryMilestone, choice: StoryMilestoneChoice) => void;
  /* The sheet's open state; the panel beside the route is always there. */
  onOpenChange?: (open: boolean) => void;
  open: boolean;
  /*
   * Where focus goes when the sheet closes, where that is not its stop on
   * Story's route: the stamp that opened it on Overview.
   */
  returnTo?: () => HTMLElement | null;
  /*
   * False while what it opened (the editor, a confirm) holds focus, so
   * closing the sheet behind it never pulls focus out from under it.
   */
  returnsFocus: boolean;
  /* The milestone whose Record is being saved, if any. */
  savingMilestoneId?: number | null;
  scope: StoryScope;
  /* The ways to the steps before and after, first in the panel. */
  steps?: ReactNode;
  target: StoryDetailTarget | null;
  /* A place step's own mark, and its tick where it has one. */
  tick?: { reached: boolean; tick: StoryRoutePlaceTick | null } | null;
  /* The ways to the steps before and after, at the sheet's foot. */
  walk?: ReactNode;
  /* Where it is, under its name: a link where it opens that place or shows it on the map. */
  where?: { label: string; onSelect?: () => void } | null;
}) => {
  const targetKey =
    target?.kind === "place"
      ? target.key
      : target
        ? `milestone-${target.milestone.id}`
        : null;
  const reportTitleId = `story-battle-report-title-${layout}`;
  const replayTitleId = `story-battle-replay-title-${layout}`;
  const isOpen = open && Boolean(target);
  /* The battle whose report is open; none shows the milestone or place. */
  const [openBattleId, setOpenBattleId] = useState<string | null>(null);
  /* The battle a sheet is playing turn by turn, in the report's place. */
  const [watched, setWatched] = useState<StoryFight | null>(null);
  const replay = useBattleReplay(watched);
  /* Each opening, of whatever it shows, starts on it, not on a report. */
  const [seenKey, setSeenKey] = useState(targetKey);
  const [seenOpen, setSeenOpen] = useState(isOpen);

  if (targetKey !== seenKey || isOpen !== seenOpen) {
    setSeenKey(targetKey);
    setSeenOpen(isOpen);
    setOpenBattleId(null);
    setWatched(null);
  }

  const openBattle =
    battles.find((battle) => battle.id === openBattleId) ?? null;
  /* The battle last opened, so its sheet keeps its report while it closes. */
  const [lastBattle, setLastBattle] = useState(openBattle);

  if (openBattle && openBattle !== lastBattle) {
    setLastBattle(openBattle);
  }
  /* Where focus goes once the detail has swapped its body. */
  const focusTarget = useRef<string | null>(null);

  useEffect(() => {
    const id = focusTarget.current;

    if (id) {
      focusTarget.current = null;
      document.getElementById(id)?.focus();
    }
  });

  if (!target) {
    return null;
  }

  const milestone = target.kind === "milestone" ? target.milestone : null;
  /* What its own beat hands over (a choice's Pokémon are the choice's). */
  const handedOver = milestone?.place
    ? getStoryMilestoneHandovers(
        scope.placePokemon.get(milestone.place.id) ?? [],
        milestone.handoverFormIds,
      )
    : [];
  const placeName =
    target.kind === "place" ? splitPlaceName(target.place.name) : null;
  const name = milestone?.name ?? placeName?.name ?? "";

  const showBattle = (battle: StoryMatchupBattle) => {
    if (layout === "sheet") {
      focusTarget.current = reportTitleId;
    }
    setOpenBattleId(battle.id);
  };

  const watchBattle = (fight: StoryFight) => {
    focusTarget.current = replayTitleId;
    setWatched(fight);
    replay.changeOpen(true);
  };

  const showReport = () => {
    focusTarget.current = openBattle ? getWatchButtonId(openBattle.id) : null;
    setWatched(null);
    replay.changeOpen(false);
  };

  const showTarget = () => {
    focusTarget.current = openBattle
      ? getStoryBattleRowId(openBattle.id)
      : null;
    setOpenBattleId(null);
  };

  /* Beside the route a battle opens in a sheet of its own; in a sheet, in place. */
  const reportInPlace = layout === "sheet" && openBattle;
  const shownBattle = openBattle ?? lastBattle;
  const watching = reportInPlace && watched ? openBattle : null;
  const report = shownBattle ? (
    <>
      {/* Kept while its battle plays, so the way back finds it as it was. */}
      <section aria-labelledby={reportTitleId} hidden={Boolean(watching)}>
        <StoryBattleReport
          battle={shownBattle}
          onWatch={layout === "sheet" ? watchBattle : undefined}
          titleId={reportTitleId}
        />
      </section>
      {watching ? (
        <section aria-labelledby={replayTitleId}>
          <h2 id={replayTitleId} tabIndex={-1} className="sr-only outline-none">
            Against {watching.name}
          </h2>
          <BattleReplayBody
            battle={replay}
            opponentName={watching.name}
            showsChance
          />
        </section>
      ) : null}
    </>
  ) : null;
  const back = reportInPlace ? (
    /* Clear of the corner close, a long name cut short. */
    <div className="flex min-w-0 pr-14">
      <Button
        type="button"
        variant="secondary"
        className="max-w-full min-w-0"
        onClick={watching ? showReport : showTarget}
      >
        <AppIcon icon={appIcons.actions.back} inline="start" />
        <span className="truncate">
          Back to {watching ? watching.name : name}
        </span>
      </Button>
    </div>
  ) : null;
  /* Where it is: the routes it joins, else the place it is inside. */
  const whereabouts = placeName?.routes ? (
    <span className="text-ink-3 copy-meta">In {placeName.routes}</span>
  ) : where?.onSelect ? (
    <TextLink
      id={storyWhereId}
      tone="quiet"
      size="sm"
      arrow="forward"
      standalone={false}
      className="inline-flex items-center gap-1 justify-self-start"
      onClick={where.onSelect}
    >
      {where.label}
    </TextLink>
  ) : where ? (
    <span className="text-ink-3 copy-meta">{where.label}</span>
  ) : null;
  const marker = wayBack ? (
    <StoryAccessBack name={wayBack.name} onSelect={wayBack.onSelect} />
  ) : milestone ? (
    <MilestoneMarker
      ahead="art"
      badge={milestone.badge}
      sequence={milestone.sequence}
      size="lg"
      subject={milestone.subject}
      state={
        milestone.isCompleted
          ? "done"
          : milestone.id === scope.nextMilestone?.id
            ? "next"
            : "todo"
      }
      typeSlug={milestone.typeSlug}
    />
  ) : tick ? (
    <StoryPlaceTick
      at="head"
      name={name}
      reached={tick.reached}
      tick={tick.tick}
    />
  ) : (
    <IconDisc size="xl">
      <AppIcon icon={appIcons.product.location} />
    </IconDisc>
  );
  const body: ReactNode = reportInPlace ? (
    report
  ) : milestone ? (
    <>
      <StoryMilestoneDetail
        chapterName={chapterName}
        isNext={milestone.id === scope.nextMilestone?.id}
        milestone={milestone}
      />
      <StoryMilestoneBattles
        battles={battles}
        inCard={layout === "panel"}
        onSelect={showBattle}
      />
      {handedOver.length ? (
        <SheetSection
          heading={layout === "panel" ? "label" : "title"}
          title="Pokémon handed over here"
        >
          <StoryPokemonByWay groups={handedOver} />
        </SheetSection>
      ) : null}
    </>
  ) : target.kind === "place" ? (
    <StoryPlaceDetail
      access={access}
      onAccessSelect={onAccessSelect}
      battles={battles}
      compact={layout === "panel"}
      note={target.note}
      onBattleSelect={showBattle}
      place={target.place}
      pokemon={scope.placePokemon.get(target.place.id) ?? []}
      visits={target.visits}
    />
  ) : null;
  const actions = (inHead: boolean) =>
    milestone ? (
      <StoryMilestoneActions
        inHead={inHead}
        milestone={milestone}
        onAction={(choice) => onAction(milestone, choice)}
        saving={milestone.id === savingMilestoneId}
      />
    ) : undefined;

  if (layout === "panel") {
    return (
      <Card data-story-panel role="region" aria-label={name} className="gap-0">
        {steps}
        {/* Its actions across from its name, first to hand (#547). */}
        <div className="flex items-center gap-4">
          {marker}
          <div className="grid min-w-0 flex-1">
            <h2 className="title-card text-ink min-w-0">{name}</h2>
            {whereabouts}
          </div>
          {actions(true)}
        </div>
        <div className="mt-5 grid content-start gap-6">{body}</div>
        <OverlaySheet
          open={Boolean(openBattle)}
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setOpenBattleId(null);
            }
          }}
          size="sm"
          title={shownBattle?.name ?? "Battle"}
          /* The report carries the visible title; the sheet is named all the same. */
          titleHidden
          bodyClassName="grid content-start gap-6"
          /* Back to the battle's row in the panel. */
          finalFocus={() =>
            shownBattle
              ? document.getElementById(getStoryBattleRowId(shownBattle.id))
              : null
          }
        >
          {report}
        </OverlaySheet>
      </Card>
    );
  }

  return (
    <OverlaySheet
      open={isOpen}
      onOpenChange={onOpenChange}
      size="sm"
      title={openBattle?.name ?? name}
      /* The report carries the visible title; the sheet is named all the same. */
      titleHidden={Boolean(reportInPlace)}
      bodyClassName="grid content-start gap-6"
      /* A mark and a name, or the way back: short, so it stays beside the close. */
      headPinned
      /* Back to the stop that opened it, when it is still on the page. */
      finalFocus={
        returnsFocus
          ? (returnTo ??
            (() =>
              document.getElementById(
                milestone
                  ? getStoryRouteStopId(milestone.id)
                  : getStoryRoutePlaceId(
                      target.kind === "place" ? target.key : "",
                    ),
              )))
          : false
      }
      head={(title) =>
        back ?? (
          <div className="flex items-center gap-4">
            {marker}
            <div className="grid min-w-0">
              {title}
              {whereabouts}
            </div>
          </div>
        )
      }
      /* Both sides stay put over the battle's flow. */
      toolbar={
        watching && replay.pane === "battle" ? (
          <BattleReplaySides battle={replay} />
        ) : undefined
      }
      /* As tall while a battle plays, whoever is out. */
      tall={Boolean(watching)}
      footer={
        watching ? (
          <BattleReplayActions battle={replay} />
        ) : reportInPlace || !walk ? (
          actions(false)
        ) : (
          /* Record stays over the two ways, which keep the sheet's last row. */
          <div className="grid w-full min-w-0 gap-2">
            {actions(false)}
            {walk}
          </div>
        )
      }
    >
      {body}
    </OverlaySheet>
  );
};
