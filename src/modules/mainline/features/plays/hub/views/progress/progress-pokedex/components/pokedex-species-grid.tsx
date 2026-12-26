import type { ReactNode } from "react";

import { tourTarget } from "@/config/tour";
import { collectorCardPhoneGridClassName } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { cn } from "@/shared/utils/cn";

/*
 * The Pokédex's cards: on phones the Roster's grid (three across from
 * 360px, two below), so the longest name stays whole, and 128px columns
 * wider.
 */
export const PokedexSpeciesGrid = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    {...tourTarget("pokedex-card")}
    className={cn(
      collectorCardPhoneGridClassName,
      "sm:grid-cols-[repeat(auto-fill,minmax(128px,1fr))] sm:gap-3",
      className,
    )}
  >
    {children}
  </div>
);
