import { describe, expect, it } from "vitest";

import { cn } from "./cn";

describe("cn", () => {
  it("lets a later full-bleed drop a component's width and side margins", () => {
    expect(cn("w-full mx-auto shrink-0", "full-bleed -mt-2")).toBe(
      "shrink-0 full-bleed -mt-2",
    );
  });

  it("keeps the type scale and a text colour together", () => {
    expect(cn("text-20", "text-ink")).toBe("text-20 text-ink");
  });
});
