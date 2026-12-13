import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

const placements = {
  /* A card with a picture across its top: the end of its last line. */
  foot: "bottom-3.5",
  /* A card that opens with its words: the top corner, the words making room. */
  top: "top-3.5",
} as const;

/*
 * Where the "⋯" sits on a card you open (a Play's, a Plan's): inside the
 * card beside its link, so it lifts with it, 14px in from a right corner.
 * A Play's card opens with its words, so its "⋯" takes the top corner. A
 * Plan's opens with its six Pokémon, so its "⋯" takes the foot.
 */
export const CardMenuSlot = ({
  at,
  children,
}: {
  at: keyof typeof placements;
  children: ReactNode;
}) => (
  <div className={cn("absolute right-3.5", placements[at])}>{children}</div>
);
