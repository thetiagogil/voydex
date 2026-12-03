import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * The Pokédex's cards: four across on phones (three below 360px wide, so a
 * tile keeps its number, mark and name whole) and 128px columns wider.
 */
export const PokedexSpeciesGrid = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "grid grid-cols-3 gap-1.5 min-[360px]:grid-cols-4 sm:grid-cols-[repeat(auto-fill,minmax(128px,1fr))] sm:gap-3",
      className,
    )}
  >
    {children}
  </div>
);
