import { describe, expect, it } from "vitest";

import { opensOnFirstPage } from "./first-page";

describe("opensOnFirstPage", () => {
  it("waits for Home and Plays only when the app opens on one of them", () => {
    expect(["/app", "/app/", "/app/plays"].map(opensOnFirstPage)).toEqual([
      true,
      true,
      true,
    ]);
    expect(
      ["/app/plays/play/progress/story", "/app/planner"].map(opensOnFirstPage),
    ).toEqual([false, false]);
  });
});
