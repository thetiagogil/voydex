import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/* The Pokédex's cards, three across on phones and 128px columns wider. */
export const PokedexSpeciesGrid = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "grid grid-cols-3 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(128px,1fr))] sm:gap-3",
      className,
    )}
  >
    {children}
  </div>
);
