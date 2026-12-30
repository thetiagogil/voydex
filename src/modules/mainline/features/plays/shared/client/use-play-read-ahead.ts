"use client";

import { useCallback } from "react";

import { useLocalDb } from "@/platform/local-db/local-db-context";

/*
 * Reads a Play's head and Overview the moment a press on it starts, so by
 * the time the press ends and the Play opens its data is in: no loading
 * state for a Play not opened before in this visit. Only a press, never a
 * hover or the keyboard's focus passing over: each read is kept like a page
 * you left, and a pointer crossing the list would push out the tabs'.
 *
 * The reads are the Play Hub's, reached through Mainline's entry for page
 * reads, which the app loaded when it got its tabs ready.
 */
export const usePlayReadAhead = (playId: string | null) => {
  const { db } = useLocalDb();

  return useCallback(() => {
    if (!playId) return;

    void import("@/modules/mainline/public-page-reads").then(
      ({ readPlayAhead }) => readPlayAhead(db, playId),
      /* The Play reads when it opens, as before. */
      () => undefined,
    );
  }, [db, playId]);
};
