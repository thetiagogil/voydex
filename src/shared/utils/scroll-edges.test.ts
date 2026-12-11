import { describe, expect, it } from "vitest";

import { getClearScrollDelta, readScrollEdges } from "./scroll-edges";

describe("readScrollEdges", () => {
  it("offers neither way when the content fits", () => {
    expect(
      readScrollEdges({ clientWidth: 800, scrollLeft: 0, scrollWidth: 800 }),
    ).toEqual({ canScrollEnd: false, canScrollStart: false });
  });

  it("offers only forward at the start", () => {
    expect(
      readScrollEdges({ clientWidth: 400, scrollLeft: 0, scrollWidth: 1200 }),
    ).toEqual({ canScrollEnd: true, canScrollStart: false });
  });

  it("offers both ways in the middle", () => {
    expect(
      readScrollEdges({ clientWidth: 400, scrollLeft: 300, scrollWidth: 1200 }),
    ).toEqual({ canScrollEnd: true, canScrollStart: true });
  });

  it("offers only back at the end, allowing a fractional position", () => {
    expect(
      readScrollEdges({
        clientWidth: 400,
        scrollLeft: 799.5,
        scrollWidth: 1200,
      }),
    ).toEqual({ canScrollEnd: false, canScrollStart: true });
  });
});

describe("getClearScrollDelta", () => {
  const row = { left: 0, right: 300 };

  it("leaves an item that is already clear of both fades", () => {
    expect(getClearScrollDelta(row, { left: 40, right: 120 }, 24)).toBe(0);
  });

  it("goes back far enough to clear the start fade", () => {
    expect(getClearScrollDelta(row, { left: -50, right: 30 }, 24)).toBe(-74);
  });

  it("treats an item under the start fade as hidden", () => {
    expect(getClearScrollDelta(row, { left: 10, right: 90 }, 24)).toBe(-14);
  });

  it("goes forward far enough to clear the end fade", () => {
    expect(getClearScrollDelta(row, { left: 250, right: 330 }, 24)).toBe(54);
  });

  it("treats an item under the end fade as hidden", () => {
    expect(getClearScrollDelta(row, { left: 200, right: 290 }, 24)).toBe(14);
  });

  it("lines up the start of an item wider than the room", () => {
    expect(getClearScrollDelta(row, { left: 100, right: 400 }, 24)).toBe(76);
  });

  it("keeps a plain gutter when there is no fade", () => {
    expect(getClearScrollDelta(row, { left: 290, right: 310 }, 0)).toBe(10);
  });
});
