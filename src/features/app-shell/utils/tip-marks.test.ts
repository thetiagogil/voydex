import { describe, expect, it } from "vitest";

import { getTipMark, getTipSelector } from "./tip-marks";

describe("getTipMark", () => {
  it("leaves a little room round the thing and carries its corner out", () => {
    expect(
      getTipMark({ height: 40, left: 100, top: 50, width: 80 }, 14),
    ).toEqual({ height: 48, radius: 18, width: 88, x: 96, y: 46 });
  });

  it("never goes rounder than a pill", () => {
    expect(
      getTipMark({ height: 36, left: 0, top: 0, width: 36 }, 9999).radius,
    ).toBe(22);
  });

  it("rounds a line of words with no corner of its own", () => {
    expect(
      getTipMark({ height: 18, left: 0, top: 0, width: 60 }, 0).radius,
    ).toBe(8);
  });
});

describe("getTipSelector", () => {
  it("lights everything with a tip under a mouse", () => {
    expect(getTipSelector(true)).toBe("[data-tip]");
  });

  it("lights only what a tap opens where there is no hover", () => {
    expect(getTipSelector(false)).toBe('[data-tip="press"]');
  });
});
