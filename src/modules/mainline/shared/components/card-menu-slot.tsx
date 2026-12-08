import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

const placements = {
  /* A row: halfway down the card's end. */
  middle: "top-1/2 -translate-y-1/2",
  /* A tall card: the top corner, its words making room. */
  top: "top-3.5",
  /* One card that is tall on a phone and a row from 768px. */
  "top-on-phones": "top-3.5 md:top-1/2 md:-translate-y-1/2",
} as const;

/*
 * Where the "⋯" sits on a card you open (a Play's, a Plan's): inside the
 * card beside its link, so it lifts with it, at one place on every card.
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
