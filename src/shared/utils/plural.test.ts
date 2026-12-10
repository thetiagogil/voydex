import { describe, expect, it } from "vitest";

import { plural } from "./plural";

describe("plural", () => {
  it("takes the one form for one and the many form otherwise", () => {
    expect(plural(1, "Play", "Plays")).toBe("1 Play");
    expect(plural(0, "Play", "Plays")).toBe("0 Plays");
    expect(plural(3, "moment", "moments")).toBe("3 moments");
  });
});
