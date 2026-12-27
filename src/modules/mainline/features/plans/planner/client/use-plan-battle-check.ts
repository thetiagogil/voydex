"use client";

import { useEffect, useState } from "react";

import {
  buildPlanBattleCheck,
  readPlanBattleData,
  type PlanBattleCheck,
  type PlanBattleCheckInput,
} from "@/modules/mainline/features/plans/planner/client/plan-battle-check-query";
import { useLocalDataRevision } from "@/platform/local-db/local-db-context";

type LoadedData = Awaited<ReturnType<typeof readPlanBattleData>>;

type CheckState =
  | { data: LoadedData; key: string; status: "loaded" }
  | { key: string; status: "error" };

export type PlanBattleCheckState =
  | { status: "error" | "loading" | "offline" }
  | {
      check: PlanBattleCheck;
      /* Other levels are being read, so what shows is the last pick's. */
      isUpdating: boolean;
      status: "ready";
    };

/*
 * The team's Story battles, read the first time they are asked for
 * (`enabled`) and again once the game's moves come in. Another level only
 * reads the battles anew, from what is already loaded.
 */
export const usePlanBattleCheck = ({
  enabled,
  gap,
  input,
}: {
  enabled: boolean;
  /* How far your levels are from theirs. */
  gap: number;
  input: PlanBattleCheckInput;
}) => {
  const [attempt, setAttempt] = useState(0);
  const contents = JSON.stringify(input);
  const key = `${contents}:${attempt}`;
  const [state, setState] = useState<CheckState | null>(null);
  const [built, setBuilt] = useState<{
    check: PlanBattleCheck | null;
    data: LoadedData;
    gap: number;
  } | null>(null);
  const loaded = state?.key === key ? state : null;
  const data = loaded?.status === "loaded" ? loaded.data : null;
  const revision = useLocalDataRevision(
    loaded?.status === "loaded" && !loaded.data?.movesOnDevice,
  );

  useEffect(() => {
    if (!enabled) return;

    let isCurrent = true;

    void readPlanBattleData(JSON.parse(contents) as PlanBattleCheckInput).then(
      (next) => {
        if (isCurrent) setState({ data: next, key, status: "loaded" });
      },
      () => {
        if (isCurrent) setState({ key, status: "error" });
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [contents, enabled, key, revision]);

  useEffect(() => {
    if (!data) return;

    let isCurrent = true;

    void buildPlanBattleCheck(
      data,
      JSON.parse(contents) as PlanBattleCheckInput,
      gap,
    ).then(
      (check) => {
        if (isCurrent) setBuilt({ check, data, gap });
      },
      () => {
        if (isCurrent) setBuilt({ check: null, data, gap });
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [contents, data, gap]);

  const isBuilt = built?.data === data && built?.gap === gap;
  const getState = (): PlanBattleCheckState => {
    if (loaded?.status === "error" || (isBuilt && data && !built.check)) {
      return { status: "error" };
    }

    if (loaded?.status === "loaded" && !loaded.data) {
      return { status: "offline" };
    }

    return data && built?.data === data && built.check
      ? { check: built.check, isUpdating: !isBuilt, status: "ready" }
      : { status: "loading" };
  };

  return {
    retry: () => setAttempt((current) => current + 1),
    state: getState(),
  };
};
