"use client";

import { useCallback, useLayoutEffect, useRef } from "react";

/* The list's column and what stands over it, in `ListWithPanel`. */
const listSelector = '[data-slot="list-with-panel-list"]';
const overSelector = '[data-slot="list-with-panel-over"]';

/* Space kept round a stuck panel, as `sticky-panel` and `useStickyPanel` keep it. */
const edgeGap = 12;

const getDockOffset = () =>
  Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(
      "--play-dock-offset",
    ),
  ) || 0;

/*
 * Keeps your place in Story's list while a step stands where the list was,
 * beside the map (#702). The list keeps its room under the step, so the page
 * stays where it is and the map never moves. Two things move it:
 *
 * - A step taller than the screen opens from its top: the page comes back to
 *   where the list starts, which is where the map sticks.
 * - "All steps" finds the list where you left it when you come back from the
 *   step you opened in it, and brings the row of any other step (one opened
 *   from the map, or reached with the arrows) to the middle of the screen.
 *
 * `openKey` is the open step's key, null while the list shows. `remember`
 * is called as a row of the list opens its step.
 */
export const useStoryListPlace = ({
  active,
  getRowId,
  openKey,
}: {
  /* Only beside the map: elsewhere a step opens beside the list or in a sheet. */
  active: boolean;
  /* The id of a step's row in the list. */
  getRowId: (key: string) => string;
  openKey: string | null;
}) => {
  const left = useRef<{ key: string; top: number } | null>(null);
  const lastKey = useRef<string | null>(null);

  useLayoutEffect(() => {
    const closedKey = lastKey.current;

    lastKey.current = openKey;

    if (!active) {
      left.current = null;

      return;
    }

    if (openKey !== null) {
      const list = document.querySelector<HTMLElement>(listSelector);
      const over = document.querySelector<HTMLElement>(overSelector);

      if (!list || !over) {
        return;
      }

      const dock = getDockOffset();
      const room = window.innerHeight - dock - edgeGap * 2;
      const listTop = list.getBoundingClientRect().top - dock - edgeGap;

      /* Taller than the screen and the list's start is above it: from its top. */
      if (over.offsetHeight > room && listTop < 0) {
        window.scrollBy({ behavior: "instant", top: listTop });
      }

      return;
    }

    if (closedKey === null) {
      return;
    }

    const from = left.current;

    left.current = null;

    if (from?.key === closedKey) {
      window.scrollTo({ behavior: "instant", top: from.top });

      return;
    }

    const row = document.getElementById(getRowId(closedKey));

    if (row && !row.closest("[inert]")) {
      const box = row.getBoundingClientRect();

      if (
        box.top < getDockOffset() + edgeGap ||
        box.bottom > window.innerHeight - edgeGap
      ) {
        row.scrollIntoView({ behavior: "instant", block: "center" });
      }
    } else if (from) {
      window.scrollTo({ behavior: "instant", top: from.top });
    }
    // Only a step opening, changing or closing moves the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, openKey]);

  /* A row of the list opens its step: where the page stands is kept for the way back. */
  return useCallback((key: string) => {
    left.current = { key, top: window.scrollY };
  }, []);
};
