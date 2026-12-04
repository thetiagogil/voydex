import type { ReactNode } from "react";

import { collectorCardPhoneGridClassName } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";

/*
 * The one grid for a Plan page's cards, its targets and what is outside the
 * Plan, so a Pokémon there is one card at one size: Overview's team grid,
 * and on a phone the Roster's.
 */
export const TeamPlanCardGrid = ({
  children,
  compact,
}: {
  children: ReactNode;
  /* On a phone: the Roster's grid. */
  compact: boolean;
}) => (
  <ul
    className={
      compact
        ? collectorCardPhoneGridClassName
        : "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-6"
    }
  >
    {children}
  </ul>
);
