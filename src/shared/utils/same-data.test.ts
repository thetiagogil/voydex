import { describe, expect, it } from "vitest";

import { isSameData } from "@/shared/utils/same-data";

describe("isSameData", () => {
  it("takes rows read twice as the same", () => {
    const read = () => ({
      plays: [
        { id: "a", name: "Red", tags: ["nuzlocke"], team: null, time: 12.5 },
        { id: "b", name: "Blue", tags: [], team: { size: 6 }, time: 0 },
      ],
      savedAt: new Date("2026-12-30T10:00:00Z"),
      seen: new Set([1, 4]),
      names: new Map([[1, { name: "Bulbasaur" }]]),
      total: undefined,
    });

    expect(isSameData(read(), read())).toBe(true);
    expect(isSameData(null, null)).toBe(true);
    expect(isSameData(Number.NaN, Number.NaN)).toBe(true);
  });

  it("tells any difference, however deep", () => {
    const base = { plays: [{ id: "a", team: { size: 6 } }], total: 1 };

    for (const other of [
      { plays: [{ id: "a", team: { size: 5 } }], total: 1 },
      { plays: [{ id: "a", team: null }], total: 1 },
      { plays: [], total: 1 },
      { plays: [{ id: "a", team: { size: 6 } }] },
      { plays: [{ id: "a", team: { size: 6 } }], total: 1, extra: 0 },
      { plays: [{ id: "a", team: { size: 6 } }], total: undefined },
      null,
    ]) {
      expect(isSameData(base, other)).toBe(false);
    }

    expect(isSameData([1, 2], { 0: 1, 1: 2 })).toBe(false);
    expect(isSameData(new Date(1), new Date(2))).toBe(false);
    expect(isSameData(new Set([1]), new Set([2]))).toBe(false);
    expect(
      isSameData(new Map([[1, { name: "a" }]]), new Map([[1, { name: "b" }]])),
    ).toBe(false);
    expect(isSameData({ a: undefined }, { b: undefined })).toBe(false);
  });

  it("takes anything else as the same only when it is one object", () => {
    class Trainer {
      name = "Ash";
    }
    const trainer = new Trainer();
    const act = () => undefined;

    expect(isSameData(trainer, trainer)).toBe(true);
    expect(isSameData(new Trainer(), new Trainer())).toBe(false);
    expect(isSameData({ act }, { act })).toBe(true);
    expect(isSameData({ act }, { act: () => undefined })).toBe(false);
  });
});
