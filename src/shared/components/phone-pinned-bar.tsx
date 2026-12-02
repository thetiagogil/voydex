import type { ReactNode } from "react";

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
