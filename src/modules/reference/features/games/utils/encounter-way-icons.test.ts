import { describe, expect, it } from "vitest";

import { appIcons } from "@/shared/components/app-icon";

import { getEncounterWayIcon } from "./encounter-way-icons";

describe("getEncounterWayIcon", () => {
  it("gives every rod the rod, and what a person hands you the gift", () => {
    for (const slug of ["old-rod", "good-rod", "super-rod", "fishing-rod"]) {
      expect(getEncounterWayIcon(slug)).toBe(appIcons.encounterWays.fishing);
    }
    expect(getEncounterWayIcon("starter")).toBe(appIcons.encounterWays.gift);
    expect(getEncounterWayIcon("tall-grass")).toBe(
      appIcons.encounterWays.grass,
    );
  });

  it("falls back to the sparkles for a one-off or a way it doesn't know", () => {
    expect(getEncounterWayIcon("special")).toBe(appIcons.encounterWays.special);
    expect(getEncounterWayIcon("raid")).toBe(appIcons.encounterWays.special);
    expect(getEncounterWayIcon("something-new")).toBe(
      appIcons.encounterWays.special,
    );
  });
});
