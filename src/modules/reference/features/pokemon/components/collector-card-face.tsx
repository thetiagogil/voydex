import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * The root of every collector card, a Pokémon of yours or a game you
 * played: the frame, the container its parts size by, and the group its
 * glint plays in. Each card adds its frame (`card-frame` and the rest).
 */
export const collectorCardClassName =
  "group/collector focus-ring @container/collector relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-lg p-1.5 text-left transition-colors duration-150";

/*
 * A glint that crosses a collector card under the pointer, as light across
 * a real one, while the card turns toward the pointer: the Pokémon card and
 * the played game card share it. The card is `group/collector`, `relative`
 * and clips its overflow.
 */
export const CollectorCardGlint = () => (
  <span
    aria-hidden
    className="pointer-events-none absolute inset-y-0 w-1/4 translate-x-[-150%] -skew-x-12 bg-white/50 blur-md transition-transform duration-500 group-hover/collector:translate-x-[500%] motion-reduce:hidden"
  />
);

type CollectorCardFaceProps = {
  /* The picture: a Pokémon's art or a game's cover, under the top line. */
  art: ReactNode;
  /* The picture's box (`collectorCardSizeClassNames`). */
  artClassName: string;
  /* Off the Pokémon tip where the card already says who it is. */
  artTip?: "shown";
  /* Read last: what the top line's marks say, a mark on the panel's corner. */
  children?: ReactNode;
  /* The line under the name: a Pokémon's types, a game's year and region. */
  foot?: ReactNode;
  /* The foot's height (`collectorCardSizeClassNames`), one per size. */
  footClassName?: string;
  /* The name, centred under the picture. */
  name: ReactNode;
  /* Without the colour: the face and panel keep their room, not their tint. */
  plain?: boolean;
  /*
   * A Pokédex card three across on a phone gives its name the band's room,
   * so the longest name stays whole on one line.
   */
  tight?: boolean;
  /*
   * Along the panel's top: a number or the game's generation at its left
   * end, a count or a level at its right, 7px in from either side.
   */
  topLine?: ReactNode;
};

/*
 * The face of every collector card: a band in the card's colour (a type's,
 * a game's) round one light panel with the pale arc behind its picture,
 * the top line over the picture's box, the name centred under it and the
 * foot under the name, so a Pokémon of yours and a game you played read as
 * one family and stand as tall as each other. Read name first, then the
 * top line, the foot and the rest.
 */
export const CollectorCardFace = ({
  art,
  artClassName,
  artTip,
  children,
  foot,
  footClassName,
  name,
  plain = false,
  tight = false,
  topLine,
}: CollectorCardFaceProps) => (
  <span
    className={cn(
      "flex min-w-0 flex-1 flex-col rounded-[1.125rem] p-1.5",
      !plain && "card-face",
      tight && "@max-[7.5rem]/collector:p-0.5",
    )}
  >
    <span
      className={cn(
        "relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-sm p-0.5",
        !plain && "card-panel",
        tight && "@max-[7.5rem]/collector:px-0",
      )}
    >
      {/* The panel's one flourish: a pale arc behind the picture, from its top corner. */}
      {plain ? null : (
        <span
          aria-hidden
          className="absolute inset-0 mx-auto mb-auto aspect-square w-[112%] translate-x-2/5 -translate-y-2/5 rounded-full border-[10cqw] border-(--t)/10"
        />
      )}
      <span className="relative order-3 mt-2 flex min-w-0 items-baseline justify-center gap-2">
        {name}
      </span>
      {topLine ? (
        /*
         * Drawn over the top of the picture's box (it takes back its own
         * height), so a card with a top line and one without keep one box
         * and one height: the picture stands below it. One line on every
         * card, at every size, centred on the centre of the panel's round
         * corners (14px down), its two ends 7px in. (A Pokédex card three
         * across on a phone has no side padding on its panel, so its line
         * brings all 7px.)
         */
        <span
          data-slot="collector-top-line"
          className={cn(
            "text-ink-tint copy-mark relative z-10 order-1 -mb-6 flex h-6 min-w-0 items-center gap-1.5 px-1.25 pt-0.5 tabular-nums",
            tight && "@max-[7.5rem]/collector:px-1.75",
          )}
        >
          {topLine}
        </span>
      ) : null}
      {foot ? (
        <span
          className={cn(
            "relative order-4 mt-auto box-content flex items-end justify-center pt-1.5",
            footClassName,
          )}
        >
          {foot}
        </span>
      ) : null}
      <span
        data-slot="collector-art"
        data-no-pokemon-tip={artTip}
        className={cn("relative order-2", artClassName)}
      >
        {art}
      </span>
      {children}
    </span>
  </span>
);
