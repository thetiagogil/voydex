"use client";

import { startTransition, useEffect, useState } from "react";

import {
  readSharedTeam,
  type SharedTeamRead,
} from "@/modules/mainline/features/plans/shared-team/client/shared-team-reader";

type SharedTeamState = SharedTeamRead | { status: "loading" };

/*
 * The team in a link's code, for a page: loading until the code is known
 * and read. `retry` reads it again after a failed download.
 */
export const useSharedTeam = (code: string | null) => {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{
    code: string | null;
    read: SharedTeamState;
  }>({ code: null, read: { status: "loading" } });

  useEffect(() => {
    if (code === null) return;

    let current = true;

    void readSharedTeam(code).then((read) => {
      if (current) startTransition(() => setState({ code, read }));
    });

    return () => {
      current = false;
    };
  }, [attempt, code]);

  /* A team read for another link is never shown as this one's. */
  const read: SharedTeamState =
    code !== null && state.code === code ? state.read : { status: "loading" };

  return { read, retry: () => setAttempt((count) => count + 1) };
};
