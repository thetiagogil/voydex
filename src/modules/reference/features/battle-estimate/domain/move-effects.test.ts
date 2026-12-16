import { describe, expect, it } from "vitest";

import { getMoveEffect } from "./move-effects";

describe("getMoveEffect", () => {
  it("reads a move's effect as its generation had it", () => {
    expect(getMoveEffect("bite", 1).secondaries).toEqual([
      { chance: 10, volatile: "flinch" },
    ]);
    expect(getMoveEffect("bite", 4).secondaries).toEqual([
      { chance: 30, volatile: "flinch" },
    ]);
  });

  it("knows draining, recoil and status moves", () => {
    expect(getMoveEffect("giga-drain", 3).drain).toBe(0.5);
    expect(getMoveEffect("double-edge", 3).recoil).toBeCloseTo(0.33);
    expect(getMoveEffect("thunder-wave", 1).status).toBe("par");
  });

  it("gives nothing for a move before its generation or one it doesn't know", () => {
    expect(getMoveEffect("fire-fang", 3)).toEqual({});
    expect(getMoveEffect(null, 9)).toEqual({});
  });
});
