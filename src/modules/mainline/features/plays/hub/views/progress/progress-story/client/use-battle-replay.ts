"use client";

import { useEffect, useMemo, useRef, useState } from "react";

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

/* The luck of a battle: a new one each time, so no two play out the same. */
const drawSeed = () => Math.floor(Math.random() * 2 ** 32);

/* The foot's buttons the keyboard can be handed on to. */
export type ReplayButton = "back" | "main" | "next" | "start" | "turn";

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
 * pick someone else or watch again. Each of those is a new battle with its own
 * luck, while the win chance stays the estimate's.
 */
export const useBattleReplay = (fight: StoryFight | null) => {
  const [isOpen, setIsOpen] = useState(false);
  /* Once opened it keeps its battle, so what holds it still shows it while it closes. */
  const [hasOpened, setHasOpened] = useState(false);
  const [pick, setPick] = useState<ReplayPick>(null);
  const [seed, setSeed] = useState(0);
  const [playback, setPlayback] = useState(start);
  const [pane, setPane] = useState<ReplayPane>("battle");
  const [engine, setEngine] = useState<{
    create: typeof createBattleEstimator;
  } | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  /* The button the keyboard goes to once the one pressed has gone. */
  const focusTarget = useRef<ReplayButton | null>(null);

  /* One for the battle on show, so it keeps the fights it has worked out. */
  const estimator = useMemo(
    () => (hasOpened && engine && fight ? engine.create(fight.game) : null),
    [engine, fight, hasOpened],
  );
  const matchup = useMemo(() => {
    if (!estimator || !fight) {
      return null;
    }

    const yours = pick ? [fight.yours[pick.your]] : fight.team;
    const theirs = pick ? [fight.theirs[pick.their]] : fight.theirs;
    const yourSides = yours.map(({ side }) => side);
    const theirSides = theirs.map(({ side }) => side);

    return {
      /* The whole battle's chance is the one Story already worked out. */
      chance: pick ? estimator.duel(yourSides[0], theirSides[0]) : fight.chance,
      fighters: { theirs, yours },
      play: (luck: number) => {
        const { log, score } = pick
          ? estimator.replayDuel(yourSides[0], theirSides[0], luck)
          : estimator.replayTeam(yourSides, theirSides, luck, {
              theirsPick: fight.theirsPick,
            });

        return { score, steps: getReplaySteps(log, yourSides, theirSides) };
      },
    };
  }, [estimator, fight, pick]);
  const replay = useMemo(
    (): BattleReplayView | null =>
      matchup && {
        chance: matchup.chance,
        fighters: matchup.fighters,
        ...matchup.play(seed),
      },
    [matchup, seed],
  );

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

  /* Another battle, waiting to be started. */
  const startOver = () => {
    setSeed(drawSeed());
    setPlayback(start);
    setPane("battle");
  };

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
        setHasOpened(true);
        setPick(null);
        startOver();

        if (!engine) void load();
      } else {
        /* It stops where it is, and doesn't play on out of sight. */
        setPlayback({ index, isPlaying: false });
      }
    },
    changePick: (next: ReplayPick) => {
      setPick(next);
      startOver();
    },
    goTo: (next: number) => {
      setPlayback({ index: next, isPlaying: false });
      setPane("battle");
    },
    /*
     * A press that takes its own button away names the one that follows from
     * it, and the foot hands the keyboard on once it has drawn that one.
     */
    handOn: (button: ReplayButton | null) => {
      focusTarget.current = button;
    },
    hasFailed,
    index,
    isAtEnd,
    isOpen,
    isPlaying,
    lastIndex,
    pick,
    pane,
    /* On to the next step at once, so the press shows. */
    play: () => {
      setPlayback({ index: index + 1, isPlaying: true });
      setPane("battle");
    },
    pause: () => setPlayback({ index, isPlaying: false }),
    replay,
    showBattle: () => setPane("battle"),
    takeHandOn: () => {
      const button = focusTarget.current;

      focusTarget.current = null;

      return button;
    },
    /* It holds still while you read. */
    showHistory: () => {
      setPlayback({ index, isPlaying: false });
      setPane("history");
    },
    watchAgain: startOver,
  };
};

export type BattleReplayControls = ReturnType<typeof useBattleReplay>;
