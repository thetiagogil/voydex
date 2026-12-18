import { describe, expect, it } from "vitest";

import { fitItems } from "./use-items-that-fit";

const gaps = { max: 28, min: 8 };

describe("fitItems", () => {
  it("shows the items that fit whole and widens the gaps so the last ends on the line", () => {
    /* 3 × 88 = 264 in a 316 room: 52 over two gaps. */
    expect(fitItems([88, 88, 88, 88, 88], 316, gaps)).toEqual({
      count: 3,
      gap: 26,
    });
  });

  it("narrows the gaps to fit one more item, down to the smallest gap", () => {
    /* 3 × 88 + 2 × 8 = 280: three fit at 8px apart, level. */
    expect(fitItems([88, 88, 88, 88], 280, gaps)).toEqual({
      count: 3,
      gap: 8,
    });
  });

  it("never widens a gap past the widest, leaving the rest under the last item", () => {
    expect(fitItems([114, 114, 114], 328, gaps)).toEqual({
      count: 2,
      gap: 28,
    });
  });

  it("shows one item even when it is taller than the room", () => {
    expect(fitItems([120, 88], 100, gaps)).toEqual({ count: 1, gap: 8 });
  });

  it("shows nothing for no items", () => {
    expect(fitItems([], 300, gaps)).toEqual({ count: 0, gap: 8 });
  });
});
