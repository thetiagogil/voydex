import { describe, expect, it } from "vitest";

import {
  getMoveFactSupport,
  getShownMoveFigures,
} from "@/modules/reference/features/moves/domain/move-facts";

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

describe("getShownMoveFigures", () => {
  const thunderbolt = { accuracy: 100, power: 90, pp: 15 };

  it("keeps every figure where the game has them, null for one the move lacks", () => {
    expect(getShownMoveFigures(scarletViolet, thunderbolt)).toEqual(
      thunderbolt,
    );
    expect(
      getShownMoveFigures(scarletViolet, {
        accuracy: null,
        power: null,
        pp: 20,
      }),
    ).toEqual({ accuracy: null, power: null, pp: 20 });
  });

  it("leaves out accuracy and PP in Legends: Z-A", () => {
    const shown = getShownMoveFigures(legendsZa, thunderbolt);

    expect(shown).toEqual({ power: 90 });
    expect(Object.keys(shown)).toEqual(["power"]);
  });
});
