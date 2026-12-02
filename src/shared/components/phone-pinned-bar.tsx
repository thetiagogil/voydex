"use client";

import { useEffect, useRef, type ReactNode } from "react";

/*
 * Phones (below 768px): what a long list is searched and filtered by,
 * pinned under the red title bar as the list scrolls, edge to edge on the
 * band's colour so the list slides under it (the Pokédex's search and
 * Filters, an area of collectibles and its Hide collected). From 768px the
 * page keeps its own toolbar instead.
 */
export const PhonePinnedBar = ({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) => (
  <div
    role="search"
    aria-label={label}
    className="bg-band sticky top-[calc(var(--bar-h)+env(safe-area-inset-top))] z-30 -mx-(--page-gutter) grid min-w-0 gap-2 px-(--page-gutter) py-2"
  >
    {children}
  </div>
);

/*
 * A row of chips that runs past the screen's edges and scrolls sideways, so
 * the row stays one line however many it holds (in the pinned bar, or at the
 * top of a phone's page). It opens with its first picked chip in view.
 */
export const PhoneChipRow = ({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) => {
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    const picked = row?.querySelector<HTMLElement>('[aria-pressed="true"]');

    if (!row || !picked) {
      return;
    }

    const rowBox = row.getBoundingClientRect();
    const pickedBox = picked.getBoundingClientRect();

    if (pickedBox.right > rowBox.right) {
      row.scrollLeft += pickedBox.right - rowBox.right + rowBox.width / 4;
    }
  }, []);

  return (
    <div
      ref={rowRef}
      role="group"
      aria-label={label}
      className="no-scrollbar -mx-(--page-gutter) -my-1.5 flex min-w-0 items-center gap-2 overflow-x-auto px-(--page-gutter) py-1.5"
    >
      {children}
    </div>
  );
};
