import { describe, expect, it } from "vitest";

import { createSettle } from "@/features/app-shell/utils/settle";

const keyOf = (found: string[]) => found.join(" ");

describe("createSettle", () => {
  it("answers once what it finds has stayed the same for the wait", () => {
    const settle = createSettle(600, keyOf);

    expect(settle(["views"], 0)).toBeNull();
    expect(settle(["views"], 500)).toBeNull();
    expect(settle(["views"], 600)).toEqual(["views"]);
  });

  it("starts the wait again when more shows up", () => {
    const settle = createSettle(600, keyOf);

    expect(settle(["views"], 0)).toBeNull();
    /* The roster loaded after the bar: its steps are waited for, too. */
    expect(settle(["add", "views"], 500)).toBeNull();
    expect(settle(["add", "views"], 750)).toBeNull();
    expect(settle(["add", "views"], 1100)).toEqual(["add", "views"]);
  });

  it("starts the wait again after nothing was found", () => {
    const settle = createSettle(600, keyOf);

    expect(settle(["views"], 0)).toBeNull();
    expect(settle(null, 300)).toBeNull();
    expect(settle(["views"], 700)).toBeNull();
    expect(settle(["views"], 1300)).toEqual(["views"]);
  });
});
