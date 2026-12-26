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
  it.each([redBlue, swordShield, scarletViolet])(
    "gives a main series game (%i) every fact",
    (versionGroupId) => {
      expect(getMoveFactSupport(versionGroupId)).toEqual({
        accuracy: true,
        effect: true,
        pp: true,
      });
    },
  );

  it("keeps Legends: Arceus's figures without the main series' words", () => {
    expect(getMoveFactSupport(legendsArceus)).toEqual({
      accuracy: true,
      effect: false,
      pp: true,
    });
  });

  it.each([legendsZa, megaDimension])(
    "gives Legends: Z-A (%i) no accuracy, PP or main series words",
    (versionGroupId) => {
      expect(getMoveFactSupport(versionGroupId)).toEqual({
        accuracy: false,
        effect: false,
        pp: false,
      });
    },
  );
});
