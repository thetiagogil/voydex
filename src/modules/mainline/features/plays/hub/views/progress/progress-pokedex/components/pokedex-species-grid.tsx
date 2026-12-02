import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/* The Pokédex's cards, four across on phones and 128px columns wider. */
export const PokedexSpeciesGrid = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "grid grid-cols-4 gap-1.5 sm:grid-cols-[repeat(auto-fill,minmax(128px,1fr))] sm:gap-3",
      className,
    )}
  >
    {children}
  </div>
);
