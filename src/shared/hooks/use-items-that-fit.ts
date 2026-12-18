"use client";

import { useLayoutEffect, useState } from "react";

export type ItemsThatFit = {
  /* How many items, from the first, show. */
  count: number;
  /* The space between them, so the last ends on the room's bottom line. */
  gap: number;
};

/* The narrowest and widest the space between two items may be. */
export type GapRange = { max: number; min: number };

/*
 * How many items, from the first, fit whole in `room` with at least
 * `gaps.min` between them (at least one when there are any), and the gap
 * that makes the last end on the room's bottom line without any item
 * growing. The gap stays within `gaps`: where reaching the line would take
 * a wider one, the rest stays under the last item.
 */
export const fitItems = (
  heights: readonly number[],
  room: number,
  gaps: GapRange,
): ItemsThatFit => {
  let used = 0;
  let count = 0;

  for (const height of heights) {
    const next = used + (count ? gaps.min : 0) + height;

    /* Half a pixel of give for rounding. */
    if (next > room + 0.5) break;

    used = next;
    count += 1;
  }

  if (count < 2) {
    return { count: Math.min(1, heights.length), gap: gaps.min };
  }

  const itemsHeight = used - gaps.min * (count - 1);
  const gap = Math.min(
    gaps.max,
    Math.max(gaps.min, (room - itemsHeight) / (count - 1)),
  );

  return { count, gap };
};

/*
 * A list that shows only the items that fit the height something else
 * gives it (a column beside a taller card), so it ends on that card's line
 * instead of setting the row's height itself. While `isOn(list)` holds,
 * the list's parent is its room: the list stands in it without adding to
 * its height (the screen positions it), measured inside the room's padding, `count` items show, `gap` apart
 * (see `fitItems`). Off, the state is null and the list lays out as
 * usual. Pass a stable
 * `isOn` and `gaps` (defined outside the component). Items past the count stay
 * rendered, so they can be measured again when the room changes: the
 * screen hides them. Returns the state and the callback to pass as the
 * list's `ref`.
 */
export const useItemsThatFit = <TList extends HTMLElement>(
  isOn: (list: TList) => boolean,
  gaps: GapRange,
) => {
  /* A callback ref: the list can mount after the hook. */
  const [list, setList] = useState<TList | null>(null);
  const [fit, setFit] = useState<ItemsThatFit | null>(null);

  useLayoutEffect(() => {
    const room = list?.parentElement;

    if (!list || !room) {
      return;
    }

    const update = () => {
      if (!isOn(list)) {
        setFit(null);
        return;
      }

      const heights = Array.from(
        list.children,
        (item) => (item as HTMLElement).offsetHeight,
      );
      /* The room's own height, inside any padding it clips beyond. */
      const style = getComputedStyle(room);
      const height =
        room.clientHeight -
        parseFloat(style.paddingTop) -
        parseFloat(style.paddingBottom);
      const next = fitItems(heights, height, gaps);

      setFit((current) =>
        current?.count === next.count && Math.abs(current.gap - next.gap) < 0.5
          ? current
          : next,
      );
    };

    const observer = new ResizeObserver(update);

    observer.observe(room);
    observer.observe(list);
    /* The row the room stands in: a card beside it growing changes it. */
    if (room.parentElement?.parentElement) {
      observer.observe(room.parentElement.parentElement);
    }
    update();

    return () => observer.disconnect();
  }, [gaps, isOn, list]);

  return [fit, setList] as const;
};
