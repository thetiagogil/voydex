import type { ComponentProps, ReactNode } from "react";

import { Link } from "@/shared/components/actions/link";
import { cardTiltClassName, cardTiltHandlers } from "@/shared/utils/card-tilt";

import { cn } from "@/shared/utils/cn";
import { dropTargetRingClassName } from "@/modules/reference/features/pokemon/components/drop-target-ring";

/* A collector card's size: `lg` on a team, `md` in a set, `sm` three across. */
export type CollectorCardSize = "lg" | "md" | "sm";

/*
 * A card's parts by size, shared with the open slot that stands beside it
 * (`PokemonEmptySlot`), so both keep one height. The art's box follows the
 * card's width up to a height of its own, so a card in a wide column never
 * grows past its size. From 9.5rem up a card has room for its full form:
 * the name in the display face and the types in words. A card in a set
 * (`md`, the Collection) and one on a team (`lg`) share one build, so the
 * two read as the same card.
 */
const fullCardClassNames = {
  /*
   * A card three across on a phone (under 7.5rem) says its name at 13px, so
   * a long one ("Barraskewda") stays whole.
   */
  name: "copy-strong @max-[7.5rem]/collector:copy-label @min-[9.5rem]/collector:font-display @min-[9.5rem]/collector:text-17 @min-[9.5rem]/collector:font-semibold",
  typesLine: "h-4.5 @min-[9.5rem]/collector:h-6",
  art: "aspect-square max-h-44",
};

const collectorCardSizeClassNames: Record<
  CollectorCardSize,
  { art: string; name: string; typesLine: string }
> = {
  lg: fullCardClassNames,
  md: fullCardClassNames,
  sm: {
    /* Three across on a phone, its name at 13px as a full card's. */
    name: "copy-strong @max-[7.5rem]/collector:copy-label",
    typesLine: "h-4.5",
    art: "aspect-square max-h-24",
  },
};

/*
 * The root of every collector card, a Pokémon of yours or a game you
 * played: the frame, the container its parts size by, and the group its
 * glint plays in. `frame` is its edge: the type's frame, the picked one,
 * a plain white card, or a dashed missing one. A link with `href`, a
 * button with `onClick`, else an article. `tilt` turns it toward the
 * pointer; `target` rings it as where a dragged Pokémon would land.
 */
const collectorCardFrames = {
  frame: "card-frame",
  missing: "empty-slot p-1",
  picked: "card-frame-picked",
  plain: "plain-card p-1.25",
} as const;

export const CollectorCardRoot = ({
  className,
  frame = "frame",
  href,
  onClick,
  target = false,
  tilt = false,
  ...props
}: Omit<ComponentProps<"button">, "type"> & {
  frame?: keyof typeof collectorCardFrames;
  href?: string;
  target?: boolean;
  tilt?: boolean;
}) => {
  const cardClassName = cn(
    "group/collector focus-ring @container/collector relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-lg p-1.5 text-left transition-colors duration-150",
    tilt && cardTiltClassName,
    collectorCardFrames[frame],
    target && dropTargetRingClassName,
    className,
  );
  const handlers = tilt ? cardTiltHandlers : undefined;

  if (href) {
    return (
      <Link
        href={href}
        className={cardClassName}
        {...handlers}
        {...(props as Omit<ComponentProps<typeof Link>, "href">)}
      />
    );
  }

  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={cardClassName}
      {...handlers}
      {...props}
    />
  ) : (
    <article
      className={cardClassName}
      {...handlers}
      {...(props as ComponentProps<"article">)}
    />
  );
};

/* A collector card's name, at its size's words. */
export const CollectorCardName = ({
  className,
  size,
  ...props
}: ComponentProps<"span"> & { size: CollectorCardSize }) => (
  <span
    {...props}
    className={cn(
      "descender-room leading-tight",
      collectorCardSizeClassNames[size].name,
      className,
    )}
  />
);

/*
 * A card's parts, unseen, so an open slot beside cards stands exactly as
 * tall as they do: its face and panel (their padding adds up to the
 * slot's), art, name and types. A top line adds no height: it sits over
 * the art.
 */
export const CollectorCardGhost = ({
  showTypes,
  size,
}: {
  showTypes: boolean;
  size: CollectorCardSize;
}) => (
  <span aria-hidden className="invisible block p-2">
    <span className={cn("block", collectorCardSizeClassNames[size].art)} />
    <CollectorCardName size={size} className="mt-2 block">
      {"\u00a0"}
    </CollectorCardName>
    {showTypes ? (
      <span
        className={cn(
          "mt-1.5 block",
          collectorCardSizeClassNames[size].typesLine,
        )}
      />
    ) : null}
  </span>
);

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
  /* Off the Pokémon tip where the card already says who it is. */
  artTip?: "shown";
  /* Read last: what the top line's marks say, a mark on the panel's corner. */
  children?: ReactNode;
  /* The line under the name: a Pokémon's types, a game's year and region. */
  foot?: ReactNode;
  /* The name, centred under the picture. */
  name: ReactNode;
  /* The card's size: its picture's box and its foot's height. */
  size: CollectorCardSize;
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
  artTip,
  children,
  foot,
  name,
  plain = false,
  size,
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
            collectorCardSizeClassNames[size].typesLine,
          )}
        >
          {foot}
        </span>
      ) : null}
      <span
        data-slot="collector-art"
        data-no-pokemon-tip={artTip}
        className={cn(
          "relative order-2",
          collectorCardSizeClassNames[size].art,
        )}
      >
        {art}
      </span>
      {children}
    </span>
  </span>
);
