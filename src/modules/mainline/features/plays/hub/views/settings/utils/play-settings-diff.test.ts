import { describe, expect, it } from "vitest";

import { diffIdSets } from "./play-settings-diff";

describe("diffIdSets", () => {
  it("lists what was added and removed", () => {
    expect(diffIdSets([1, 2], [2, 3])).toEqual({ added: [3], removed: [1] });
  });
});
