import { describe, expect, it } from "vitest";

import type { PrepareStep } from "@/platform/local-db/prepare-device";
import {
  getDeviceFraction,
  getStartupPercent,
  getStartupShares,
  getStartupSteps,
} from "@/platform/local-db/startup-steps";

describe("getStartupShares", () => {
  it("gives every step a share, and all of them make the whole bar", () => {
    for (const withAccount of [false, true]) {
      for (const isNew of [false, true]) {
        const shares = getStartupShares(withAccount, isNew);

        expect(shares).toHaveLength(getStartupSteps(withAccount).length);
        expect(shares.reduce((sum, share) => sum + share, 0)).toBe(100);
      }
    }
  });

  it("gives a new device's opening most of the bar, since its download is the wait", () => {
    expect(getStartupShares(false, true)[0]).toBeGreaterThan(80);
    expect(getStartupShares(true, true)[0]).toBeGreaterThan(50);
    expect(getStartupShares(true, false)[0]).toBeLessThan(20);
  });
});

describe("getDeviceFraction", () => {
  /* A new device opening, in the order its steps come. */
  const newDevice: PrepareStep[] = [
    { progress: { done: 0, total: 5_500_000 }, step: "engine" },
    { progress: { done: 2_750_000, total: 5_500_000 }, step: "engine" },
    { progress: { done: 5_500_000, total: 5_500_000 }, step: "engine" },
    { step: "checking" },
    { progress: { done: 0, step: "downloading", total: 400 }, step: "base" },
    { progress: { done: 400, step: "downloading", total: 400 }, step: "base" },
    { progress: { done: 0, step: "installing", total: 900 }, step: "base" },
    { progress: { done: 450, step: "installing", total: 900 }, step: "base" },
    { progress: { done: 900, step: "installing", total: 900 }, step: "base" },
  ];

  it("starts at nothing and never goes back as a new device opens", () => {
    const fractions = [null, ...newDevice].map((step) =>
      getDeviceFraction(step, true),
    );

    expect(fractions[0]).toBe(0);
    expect(fractions.at(-1)).toBe(1);
    expect(fractions).toEqual([...fractions].sort((a, b) => a - b));
  });

  it("follows the database's own download for most of a new device's opening", () => {
    expect(getDeviceFraction(newDevice[1]!, true)).toBeCloseTo(0.425);
    expect(getDeviceFraction(newDevice[2]!, true)).toBeCloseTo(0.85);
  });

  it("leaves most of the step to newer game data on a device that has the database", () => {
    const half: PrepareStep = {
      progress: { done: 50, step: "downloading", total: 100 },
      step: "game-data",
    };

    expect(getDeviceFraction(newDevice[2]!, false)).toBeCloseTo(0.1);
    expect(getDeviceFraction(half, false)).toBeCloseTo(0.325);
  });
});

describe("getStartupPercent", () => {
  const shares = [55, 3, 22, 12, 8];

  it("counts the steps behind and the part done of the one at hand", () => {
    expect(getStartupPercent({ current: 0, fraction: 0, shares })).toBe(0);
    expect(getStartupPercent({ current: 0, fraction: 0.5, shares })).toBe(27);
    expect(getStartupPercent({ current: 2, fraction: 0.5, shares })).toBe(69);
    expect(getStartupPercent({ current: 4, fraction: 1, shares })).toBe(100);
  });

  it("stays within the bar whatever a step says", () => {
    expect(getStartupPercent({ current: 0, fraction: -1, shares })).toBe(0);
    expect(getStartupPercent({ current: 4, fraction: 3, shares })).toBe(100);
  });
});
