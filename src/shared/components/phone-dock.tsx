import type { ReactNode } from "react";

/*
 * Phones (below 768px): a page's one thing for the thumb, pinned on a
 * white strip just above the bottom bar, such as Story's Record or the
 * Pokédex's Caught or Seen. One per page. While it shows, the app's frame
 * keeps room for it under the page and lifts toasts above it (`data-phone-dock`).
 * From 768px it is gone and the page shows the same control in its place.
 */
export const PhoneDock = ({
  children,
  label,
}: {
  children: ReactNode;
  /* What the strip holds, for a screen reader's list of regions. */
  label: string;
}) => (
  <div
    role="region"
    aria-label={label}
    data-phone-dock
    className="border-line bg-surface fixed inset-x-0 bottom-[calc(var(--tab-bar-h)+env(safe-area-inset-bottom))] z-30 border-t md:hidden"
  >
    <div className="page-column flex min-h-16 min-w-0 items-center gap-3 py-2">
      {children}
    </div>
  </div>
);
