import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * Phones (below 768px): a page's one row of controls, pinned under the red
 * title bar as the page scrolls, edge to edge on the band's colour so the
 * list slides under it. One layout everywhere: what you reach for first on
 * the left (a search, a picker, the way back), one button on the right (a
 * Filters icon, a More menu), each control drawn as on a computer and a
 * 44px tap. From 768px
 * the page keeps its own toolbar instead.
 */
export const PhonePinnedBar = ({
  children,
  joined = false,
  label,
  navigation = false,
  pageTop = false,
  search = false,
}: {
  children: ReactNode;
  /*
   * Sits flush under what is above it in a Play (the views' band, or the
   * title bar where a section has one view), closing the 16px step, so
   * tabs and controls read as one band.
   */
  joined?: boolean;
  label: string;
  /* Holds links to the page's own parts (an entry's sections): a landmark. */
  navigation?: boolean;
  /*
   * The first thing on a page outside a Play: flush under the title bar,
   * closing the page's top gap.
   */
  pageTop?: boolean;
  /* Holds a search: a search landmark. Otherwise a group of controls. */
  search?: boolean;
}) => (
  <div
    role={search ? "search" : navigation ? "navigation" : "group"}
    aria-label={label}
    className={cn(
      "bg-band sticky top-[calc(var(--bar-h)+env(safe-area-inset-top))] z-30 -mx-(--page-gutter) grid min-w-0 gap-2 px-(--page-gutter) py-2",
      joined && "-mt-4",
      pageTop && "-mt-(--page-top)",
    )}
  >
    {children}
  </div>
);
