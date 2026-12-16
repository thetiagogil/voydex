import { describe, expect, it } from "vitest";

import { runSteps, runStepsPaced } from "./steps";

function* countTo(limit: number) {
  let count = 0;

  while (count < limit) {
    count += 1;
    yield;
  }

  return count;
}

describe("steps", () => {
  it("runs every step at once", () => {
    expect(runSteps(countTo(5))).toBe(5);
  });

  it("runs every step with pauses between batches", async () => {
    await expect(runStepsPaced(countTo(5), 0)).resolves.toBe(5);
  });
});
