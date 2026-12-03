import type { ReactNode } from "react";

import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { cn } from "@/shared/utils/cn";

export type CornerBubbleCorner =
  "bottom" | "inside-top-left" | "inside-top-right" | "top-left" | "top-right";

/*
 * How far in a mark sits: `none` (12px) when the bubble is a sibling of the
 * card (a list item around it), `sticker` (7px) inside a collector card's
 * borderless light panel, where a bare 14px mark shares the centre of the
 * panel's round corner and stands level with the top line's words. The
 * position is measured from inside the border.
 */
export type CornerBubbleBorder = "none" | "sticker";

const insetClassNames: Record<
  CornerBubbleBorder,
  { left: string; right: string; top: string }
> = {
  none: { left: "left-3", right: "right-3", top: "top-3" },
  sticker: {
    left: "left-1.75",
    right: "right-1.75",
    top: "top-1.75",
  },
};

const cornerClassNames: Record<
  Exclude<CornerBubbleCorner, `inside-${string}`>,
  string
> = {
  /* Centred on the bottom edge, half outside: a number tab. */
  bottom: "-bottom-2.5 left-1/2 -translate-x-1/2",
  "top-left": "-top-2 -left-2",
  "top-right": "-top-2 -right-2",
};

const getCornerClassName = (
  corner: CornerBubbleCorner,
  border: CornerBubbleBorder,
) => {
  const inset = insetClassNames[border];

  /*
   * Inside a card, clear of its edge so a list that clips never cuts it.
   * Marks that share a corner sit side by side (a pool tile's "!" before
   * its slot number), or stack with `flex-col`. A collector card puts its
   * marks in its panel's top corners, along its top line (`sticker`, 7px in,
   * level with the line's words).
   */
  switch (corner) {
    case "inside-top-left":
      return `${inset.top} ${inset.left}`;
    case "inside-top-right":
      return `${inset.top} ${inset.right}`;
    default:
      return cornerClassNames[corner];
  }
};

/*
 * Where the small marks on a card sit (an "i" tip, a slot number, a remove
 * ×): on a corner, half outside the card, above it. Its children draw the
 * marks with the `bubble` utility; several share one corner side by side.
 * The card is the positioning context (`relative`).
 */
export const CornerBubble = ({
  border = "none",
  children,
  className,
  corner = "top-right",
}: {
  border?: CornerBubbleBorder;
  children: ReactNode;
  className?: string;
  corner?: CornerBubbleCorner;
}) => (
  <span
    data-corner={corner}
    className={cn(
      "absolute z-20 flex items-center gap-1",
      getCornerClassName(corner, border),
      className,
    )}
  >
    {children}
  </span>
);

/*
 * The marks a Pokémon card carries in its corners. A mark inside a
 * collector card's panel is the bare 14px icon, with no disc behind it
 * (`WarningMark`, `ShinyMark`, `PlayStateMark`, chosen 2026-12-03): the card
 * is already in its type's colour, so a mark stays as quiet as the words on
 * its line, and all three are one family. Along the panel's top line: a
 * warning top-left, the shiny mark or a Pokédex entry's Play state
 * top-right. A pool tile's slot number is the 24px disc in the `bubble`
 * white band (`SlotMark`), beside its "!". `npm run design:check` fails a
 * card that draws its own.
 */

/* The number disc of a slot mark. */
const numberMarkClassName =
  "copy-label bubble grid size-6 place-items-center rounded-full text-white tabular-nums";

/*
 * A slot's number on a corner: the ink disc in a white band. Decorative:
 * the card says its slot in words.
 */
export const SlotMark = ({ children }: { children: ReactNode }) => (
  <span aria-hidden className={cn(numberMarkClassName, "bg-ink")}>
    {children}
  </span>
);

/* A bare mark's box: no bigger than its icon, so the card places the icon. */
const bareMarkClassName = "grid size-3.5 shrink-0 place-items-center";

/*
 * A warning on a card's corner (a rule the Pokémon breaks): the amber
 * triangle. The static twin of the raised tip in `ExplanatoryTip`, for a
 * card that is itself a link or a button; its words are read, not seen.
 */
export const WarningMark = ({ label }: { label: string }) => (
  <span className={cn(bareMarkClassName, "text-warn-ink")}>
    <AppIcon icon={appIcons.status.warning} size="sm" />
    <span className="sr-only">, {label}</span>
  </span>
);

/*
 * A Pokédex entry's Play state: a Poké Ball when caught, an eye when seen.
 * It names itself to assistive tech.
 */
export const PlayStateMark = ({ state }: { state: "caught" | "seen" }) => (
  <span
    role="img"
    aria-label={state === "caught" ? "Caught" : "Seen"}
    className={cn(
      bareMarkClassName,
      state === "caught" ? "text-ball" : "text-ink-2",
    )}
  >
    <AppIcon
      icon={
        state === "caught" ? appIcons.product.caught : appIcons.product.seen
      }
      size="sm"
    />
  </span>
);

/* A shiny Pokémon's mark, in its type's colour; the word is read, not seen. */
export const ShinyMark = () => (
  <span className={cn(bareMarkClassName, "type-ink")}>
    <AppIcon icon={appIcons.product.shiny} size="sm" />
    <span className="sr-only">, Shiny</span>
  </span>
);
