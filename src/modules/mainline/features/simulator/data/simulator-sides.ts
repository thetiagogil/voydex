import type { SimulatorSideKey } from "@/modules/mainline/features/simulator/types";

/* What the page calls each side, a team of one included. */
export const sideTitles: Record<SimulatorSideKey, string> = {
  theirs: "Their team",
  yours: "Your team",
};

/*
 * A side's colour wherever the two meet, as the first two games: yours
 * blue, theirs red. Its cards, its small pictures and its end of the bar.
 */
export const sideColours: Record<SimulatorSideKey, string> = {
  theirs: "var(--side-theirs)",
  yours: "var(--side-yours)",
};
