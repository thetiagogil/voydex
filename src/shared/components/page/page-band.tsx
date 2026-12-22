import { ViewTransition, type ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

type PageBandProps = {
  children: ReactNode;
  className?: string;
  /*
   * The band takes all the room its page has left (Home, whose band is the
   * whole page), instead of only what it holds.
   */
  fill?: boolean;
  /*
   * A large, faint mark at the band's right edge, filling its box, only
   * where it says something: the front page's Poké Ball, a Specialist's
   * type. Other pages' bands carry none.
   */
  mark?: ReactNode;
  /*
   * The page's pinned row follows (`ListFilters`, on a phone), so the band
   * ends square and close above it and the two read as one band.
   */
  pinnedBarBelow?: boolean;
};

/*
 * The band that opens every page: the page's head and, on a list, its
 * toolbar, or a subject's hero, on the band's flat blue, edge to edge under
 * the red top bar. The site's pages open on the same band as the app's.
 * Its bottom corners are round, like everything else: a soft panel hanging
 * from the bar. It is a clear step deeper than the wall and has no dots, so
 * the two read as two layers: the band on top, the dotted wall under it.
 * The band stays neutral so what the page shows (type-coloured cards,
 * covers) brings the colour. What follows the band sits on the wall.
 */
export const PageBand = ({
  children,
  className,
  fill = false,
  mark,
  pinnedBarBelow = false,
}: PageBandProps) => (
  <div
    className={cn(
      "page-band pale-ground full-bleed relative isolate",
      fill && "flex flex-1 flex-col",
    )}
  >
    {/*
     * The band's blue is its own layer, so a page change carries it: the
     * old page's band eases to the new one's height while what it holds
     * melts into the new head.
     */}
    <ViewTransition
      name="page-band"
      default="none"
      enter="band-carry"
      exit="band-carry"
      share="band-carry"
    >
      <span
        className={cn(
          "bg-band pointer-events-none absolute inset-0 -z-1",
          !pinnedBarBelow && "rounded-b-2xl",
        )}
      />
    </ViewTransition>
    {/*
     * The page's mark, if it has one: quiet enough to sit under anything.
     * It is clipped on its own layer, so a handle can sit on the band's edge,
     * and anchored to the top, so it stays put when the band grows.
     */}
    {mark ? (
      <ViewTransition
        name="page-band-mark"
        default="none"
        enter="band-head"
        exit="band-head"
        share="band-head"
      >
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 -z-1 overflow-hidden",
            !pinnedBarBelow && "rounded-b-2xl",
          )}
        >
          <span className="text-calm absolute -top-24 -right-16 flex size-96 -rotate-12 opacity-6 max-sm:-top-16 max-sm:size-64">
            {mark}
          </span>
        </span>
      </ViewTransition>
    ) : null}
    <ViewTransition
      name="page-band-head"
      default="none"
      enter="band-head"
      exit="band-head"
      share="band-head"
    >
      <div
        className={cn(
          "mx-auto w-full max-w-(--page-width) px-(--page-gutter)",
          pinnedBarBelow ? "pb-1" : "pb-6 sm:pb-8",
          fill && "flex-1",
          className,
        )}
      >
        {children}
      </div>
    </ViewTransition>
  </div>
);
