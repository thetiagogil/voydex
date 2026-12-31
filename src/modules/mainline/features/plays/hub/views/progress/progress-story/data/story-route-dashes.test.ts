import { describe, expect, it } from "vitest";

import { fitRouteDashes, ROUTE_LINE_WIDTH } from "./story-route-dashes";

describe("fitRouteDashes", () => {
  it.each([false, true])(
    "ends each stretch on the space it starts with (dotted: %s)",
    (dotted) => {
      for (let length = 14; length <= 120; length += 0.5) {
        const { count, dashArray, inset } = fitRouteDashes(length, dotted);
        const [dash, gap] = dashArray.split(" ").map(Number);
        const space = inset - ROUTE_LINE_WIDTH / 2;

        /* Whole dashes, with the same space between them and at both ends. */
        expect(gap - ROUTE_LINE_WIDTH).toBeCloseTo(space);
        expect(
          count * (dash + ROUTE_LINE_WIDTH) + (count + 1) * space,
        ).toBeCloseTo(length);
        expect(space).toBeGreaterThan(2.5);
        expect(space).toBeLessThan(9);
      }
    },
  );

  it("keeps one dash between two markers that nearly touch", () => {
    expect(fitRouteDashes(5, false)).toMatchObject({ count: 1, inset: 2 });
  });
});
