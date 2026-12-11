"use client";

import { type RefObject, useLayoutEffect } from "react";

import { getScrollBehavior } from "@/shared/utils/motion";
import {
  getClearScrollDelta,
  readScrollEdges,
} from "@/shared/utils/scroll-edges";

/*
 * The width of a row's faded edge (`--scroll-fade-size`, set by the
 * `scroll-fade` utility), in pixels. A length reads as pixels; a percentage
 * is of the row's width.
 */
export const readScrollFadeSize = (row: HTMLElement): number => {
  const size = getComputedStyle(row)
    .getPropertyValue("--scroll-fade-size")
    .trim();
  const value = Number.parseFloat(size);

  if (!Number.isFinite(value)) {
    return 0;
  }

  return size.endsWith("%") ? (row.clientWidth * value) / 100 : value;
};

/*
 * Scrolls a sideways row just enough that `item` sits clear of its faded
 * edges: for a focused tab, or the one a page marks as current.
 */
export const scrollIntoRowView = (
  row: HTMLElement,
  item: HTMLElement,
  behavior: ScrollBehavior = getScrollBehavior(),
) => {
  const left = getClearScrollDelta(
    row.getBoundingClientRect(),
    item.getBoundingClientRect(),
    readScrollFadeSize(row),
  );

  if (left !== 0) {
    row.scrollBy({ behavior, left });
  }
};

/*
 * Marks which ends of a sideways row have more to show
 * (`data-fade-start`, `data-fade-end`), which the `scroll-fade` utility
 * fades. It reads again as the row scrolls, resizes, or its items change or
 * load. The fade shows at once on the first paint and only animates after
 * it (`data-fade-ready`), so nothing moves on load. A keyboard focus inside
 * the row scrolls the focused item clear of the fades, unless the row moves
 * its own focus (`keepFocusClear: false`). A click doesn't: the item would
 * slide from under the pointer between press and release. Returns the
 * stop.
 */
export const watchScrollFade = (
  row: HTMLElement,
  { keepFocusClear = true }: { keepFocusClear?: boolean } = {},
) => {
  let focusFrame = 0;
  let readyFrame = 0;

  const read = () => {
    const edges = readScrollEdges(row);

    row.toggleAttribute("data-fade-start", edges.canScrollStart);
    row.toggleAttribute("data-fade-end", edges.canScrollEnd);
  };

  /* The row's own width and each item's, as fonts and images arrive. */
  const resizeObserver = new ResizeObserver(read);
  const observeItems = () => {
    resizeObserver.disconnect();
    resizeObserver.observe(row);

    for (const item of Array.from(row.children)) {
      resizeObserver.observe(item);
    }
  };
  const mutationObserver = new MutationObserver(() => {
    observeItems();
    read();
  });

  const onFocusIn = (event: FocusEvent) => {
    const item = event.target;

    if (
      !(item instanceof HTMLElement) ||
      item === row ||
      !item.matches(":focus-visible")
    ) {
      return;
    }

    /* After the browser's own scroll to the focus. */
    cancelAnimationFrame(focusFrame);
    focusFrame = requestAnimationFrame(() => scrollIntoRowView(row, item));
  };

  observeItems();
  mutationObserver.observe(row, { childList: true });
  row.addEventListener("scroll", read, { passive: true });
  row.addEventListener("load", read, true);

  if (keepFocusClear) {
    row.addEventListener("focusin", onFocusIn);
  }

  read();
  /* After the first reading is painted. */
  readyFrame = requestAnimationFrame(() => {
    readyFrame = requestAnimationFrame(() =>
      row.setAttribute("data-fade-ready", ""),
    );
  });

  return () => {
    cancelAnimationFrame(focusFrame);
    cancelAnimationFrame(readyFrame);
    resizeObserver.disconnect();
    mutationObserver.disconnect();
    row.removeEventListener("scroll", read);
    row.removeEventListener("load", read, true);
    row.removeEventListener("focusin", onFocusIn);
    row.removeAttribute("data-fade-start");
    row.removeAttribute("data-fade-end");
    row.removeAttribute("data-fade-ready");
  };
};

/*
 * Fades the ends of a row that scrolls sideways, each only while there is
 * more that way (see `watchScrollFade`). The row wears `scroll-fade`.
 */
export const useScrollFade = (
  ref: RefObject<HTMLElement | null>,
  {
    enabled = true,
    keepFocusClear = true,
  }: { enabled?: boolean; keepFocusClear?: boolean } = {},
) => {
  /* Before the paint, so a row that opens (a sheet's) shows its fade at once. */
  useLayoutEffect(() => {
    const row = ref.current;

    if (!enabled || !row) {
      return;
    }

    return watchScrollFade(row, { keepFocusClear });
  }, [enabled, keepFocusClear, ref]);
};
