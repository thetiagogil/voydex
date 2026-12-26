import { describe, expect, it } from "vitest";

import { getMoveFactSupport } from "@/modules/reference/features/moves/domain/move-facts";

/* Seeded version group ids. */
const redBlue = 1;
const swordShield = 18;
const legendsArceus = 22;
const scarletViolet = 23;
const legendsZa = 26;
const megaDimension = 27;

describe("getMoveFactSupport", () => {
  it.each([redBlue, swordShield, legendsArceus, scarletViolet])(
    "gives a turn-based game (%i) accuracy and PP",
    (versionGroupId) => {
      expect(getMoveFactSupport(versionGroupId)).toEqual({
        accuracy: true,
        pp: true,
      });
    },
  );

  it.each([legendsZa, megaDimension])(
    "gives Legends: Z-A (%i) neither",
    (versionGroupId) => {
      expect(getMoveFactSupport(versionGroupId)).toEqual({
        accuracy: false,
        pp: false,
      });
    },
  );
});
