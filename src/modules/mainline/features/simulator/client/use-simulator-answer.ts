"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  simulatorAnswerSteps,
  type SimulatorAnswer,
} from "@/modules/mainline/features/simulator/data/simulator-answer";
import {
  toSimulatorFighters,
  type SimulatorFighters,
  type SimulatorRules,
} from "@/modules/mainline/features/simulator/data/simulator-battle";
import type {
  SimulatorFacts,
  SimulatorSides,
} from "@/modules/mainline/features/simulator/types";
import type { BattleEstimator } from "@/modules/reference/features/battle-estimate/domain/battle-estimator";
import { runStepsPaced, type Steps } from "@/shared/utils/steps";

export type SimulatorAnswerState = {
  /* The last answer worked out and who fought in it; null before the first. */
  answer: (SimulatorAnswer & { fighters: SimulatorFighters }) | null;
  /* The setup as it is now. */
  fighters: SimulatorFighters;
  /* Plays the battle again after a failure (the calculator didn't load). */
  retry: () => void;
  status: "empty" | "failed" | "ready" | "working";
};

/* The same steps, ending early once the setup has moved on. */
function* whileCurrent<Result>(
  steps: Steps<Result>,
  isCurrent: () => boolean,
): Steps<Result | null> {
  for (;;) {
    const step = steps.next();

    if (step.done) return step.value;
    if (!isCurrent()) return null;

    yield;
  }
}

/*
 * The setup's answer, worked out again whenever it changes. The damage
 * calculator loads with the first battle, and one estimator serves the
 * page, so a change only plays the matchups it touched.
 */
export const useSimulatorAnswer = (
  sides: SimulatorSides,
  facts: SimulatorFacts,
  rules: SimulatorRules,
): SimulatorAnswerState => {
  const fighters = useMemo(
    () => toSimulatorFighters(sides, facts, rules),
    [facts, rules, sides],
  );
  const estimatorRef = useRef<{
    estimator: BattleEstimator;
    rules: SimulatorRules;
  } | null>(null);
  const [answer, setAnswer] = useState<SimulatorAnswerState["answer"]>(null);
  const [failedFor, setFailedFor] = useState<SimulatorFighters | null>(null);
  const [attempt, setAttempt] = useState(0);
  const isEmpty = !fighters.yours.length || !fighters.theirs.length;

  useEffect(() => {
    if (isEmpty) return;

    let isCurrent = true;
    const work = async () => {
      const { createBattleEstimator } =
        await import("@/modules/reference/features/battle-estimate/domain/battle-estimator");

      if (estimatorRef.current?.rules !== rules) {
        estimatorRef.current = {
          estimator: createBattleEstimator(rules.game),
          rules,
        };
      }

      const result = await runStepsPaced(
        whileCurrent(
          simulatorAnswerSteps(fighters, estimatorRef.current.estimator),
          () => isCurrent,
        ),
      );

      if (isCurrent && result) setAnswer({ ...result, fighters });
    };

    work().catch(() => {
      if (isCurrent) setFailedFor(fighters);
    });

    return () => {
      isCurrent = false;
    };
  }, [attempt, fighters, isEmpty, rules]);

  return {
    answer: isEmpty ? null : answer,
    fighters,
    retry: () => {
      setFailedFor(null);
      setAttempt((current) => current + 1);
    },
    status: isEmpty
      ? "empty"
      : answer?.fighters === fighters
        ? "ready"
        : failedFor === fighters
          ? "failed"
          : "working",
  };
};
