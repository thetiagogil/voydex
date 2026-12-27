"use client";

import { useEffect, useState } from "react";

import {
  loadPlanMemberOptionsAction,
  type PlanMemberOptions,
} from "@/modules/mainline/features/plans/planner/client/plan-member-options-action";
import { useLocalDataRevision } from "@/platform/local-db/local-db-context";

type OptionsState =
  | { key: string; options: PlanMemberOptions; status: "success" }
  | { key: string; message: string; status: "error" };

export type PlanMemberOptionsState =
  | { status: "loading" }
  | { message: string; status: "error" }
  | { options: PlanMemberOptions; status: "ready" };

/*
 * A planned Pokémon's held items, moves and battle forms in the Plan's
 * version group, loaded while its sheet is open (`enabled`), and again once
 * the game's moves come in if they weren't on the device.
 */
export const usePlanMemberOptions = ({
  enabled,
  formId,
  speciesId,
  versionGroupSlug,
}: {
  enabled: boolean;
  formId: number;
  speciesId: number;
  versionGroupSlug: string;
}): PlanMemberOptionsState => {
  const key = `${formId}:${versionGroupSlug}`;
  const [state, setState] = useState<OptionsState | null>(null);
  const movesRevision = useLocalDataRevision(
    state?.status === "success" && !state.options.movesOnDevice,
  );

  useEffect(() => {
    if (!enabled) return;

    let isCurrent = true;

    void loadPlanMemberOptionsAction({
      formId,
      speciesId,
      versionGroupSlug,
    }).then((result) => {
      if (isCurrent) setState({ ...result, key });
    });

    return () => {
      isCurrent = false;
    };
  }, [enabled, formId, key, movesRevision, speciesId, versionGroupSlug]);

  if (!state || state.key !== key) return { status: "loading" };

  return state.status === "error"
    ? { message: state.message, status: "error" }
    : { options: state.options, status: "ready" };
};
