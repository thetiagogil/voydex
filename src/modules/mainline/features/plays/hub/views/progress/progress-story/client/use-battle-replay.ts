"use client";

import { useEffect, useMemo, useState } from "react";

import type { createBattleEstimator } from "@/modules/reference/features/battle-estimate/domain/battle-estimator";

import type { StoryFight, StoryFighter } from "../data/story-battle-reading";
import { getReplaySteps, type ReplayStep } from "../data/story-battle-replay";

/* How long a step stays while the battle plays, and each thing past its first. */
const STEP_MS = 1300;
const EVENT_MS = 500;

/* Who is in the battle on show: everyone, or one of yours and one of theirs. */
export type ReplayPick = { their: number; your: number } | null;

type Playback = { index: number; isPlaying: boolean };

const start: Playback = { index: 0, isPlaying: false };

/* The battle as it plays, or all that has happened so far on its own. */
export type ReplayPane = "battle" | "history";

export type BattleReplayView = {
  chance: number;
  /* Who is out on each side, in the order the steps count them. */
  fighters: { theirs: StoryFighter[]; yours: StoryFighter[] };
  score: number;
  steps: ReplayStep[];
};

/*
 * A Story battle played by the estimate and shown one step at a time. It
 * waits on both sides coming out until you start it, and again each time you
 * pick someone else.
 */
export const useBattleReplay = (fight: StoryFight | null) => {
  const [isOpen, setIsOpen] = useState(false);
  const [pick, setPick] = useState<ReplayPick>(null);
  const [playback, setPlayback] = useState(start);
  const [pane, setPane] = useState<ReplayPane>("battle");
  const [engine, setEngine] = useState<{
    create: typeof createBattleEstimator;
  } | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  const replay = useMemo((): BattleReplayView | null => {
    if (!isOpen || !engine || !fight) {
      return null;
    }

    const yours = pick ? [fight.yours[pick.your]] : fight.team;
    const theirs = pick ? [fight.theirs[pick.their]] : fight.theirs;
    const yourSides = yours.map(({ side }) => side);
    const theirSides = theirs.map(({ side }) => side);
    const estimator = engine.create(fight.game);
    const { chance, log, score } = pick
      ? estimator.replayDuel(yourSides[0], theirSides[0])
      : estimator.replayTeam(yourSides, theirSides);

    return {
      chance,
      fighters: { theirs, yours },
      score,
      steps: getReplaySteps(log, yourSides, theirSides),
    };
  }, [engine, fight, isOpen, pick]);

  const lastIndex = replay ? replay.steps.length - 1 : 0;
  const index = Math.min(playback.index, lastIndex);
  const isAtEnd = index >= lastIndex;
  const isPlaying = playback.isPlaying && !isAtEnd;
  const eventCount = replay?.steps[index].events.length ?? 1;

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const timer = setTimeout(
      () => setPlayback({ index: index + 1, isPlaying: true }),
      STEP_MS + EVENT_MS * (eventCount - 1),
    );

    return () => clearTimeout(timer);
  }, [index, isPlaying, eventCount]);

  const load = async () => {
    setHasFailed(false);

    try {
      /* The battle estimate's damage calculator loads with Story alone. */
      const { createBattleEstimator } =
        await import("@/modules/reference/features/battle-estimate/domain/battle-estimator");

      setEngine({ create: createBattleEstimator });
    } catch {
      setHasFailed(true);
    }
  };

  return {
    fight,
    changeOpen: (open: boolean) => {
      setIsOpen(open);

      if (open) {
        setPick(null);
        setPlayback(start);
        setPane("battle");

        if (!engine) void load();
      }
    },
    changePick: (next: ReplayPick) => {
      setPick(next);
      setPlayback(start);
      setPane("battle");
    },
    goTo: (next: number) => {
      setPlayback({ index: next, isPlaying: false });
      setPane("battle");
    },
    hasFailed,
    index,
    isAtEnd,
    isOpen,
    isPlaying,
    lastIndex,
    pick,
    pane,
    /* On to the next step at once, so the press shows; from the end, over again. */
    play: () => {
      setPlayback({ index: isAtEnd ? 0 : index + 1, isPlaying: true });
      setPane("battle");
    },
    pause: () => setPlayback({ index, isPlaying: false }),
    replay,
    showBattle: () => setPane("battle"),
    /* It holds still while you read. */
    showHistory: () => {
      setPlayback({ index, isPlaying: false });
      setPane("history");
    },
  };
};

export type BattleReplayControls = ReturnType<typeof useBattleReplay>;
