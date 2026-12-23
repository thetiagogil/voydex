import { afterEach, describe, expect, it, vi } from "vitest";

import { readStoredChoice } from "./use-stored-choice";

const choices = ["comfortable", "compact"] as const;

const storeHolds = (getItem: (key: string) => string | null) =>
  vi.stubGlobal("window", { localStorage: { getItem } });

describe("readStoredChoice", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reads what the device remembers", () => {
    storeHolds((key) => (key === "view" ? "compact" : null));

    expect(readStoredChoice("view", choices)).toBe("compact");
  });

  it("starts on the first choice with nothing stored, or something else", () => {
    storeHolds(() => null);
    expect(readStoredChoice("view", choices)).toBe("comfortable");

    storeHolds(() => "table");
    expect(readStoredChoice("view", choices)).toBe("comfortable");
  });

  it("starts on the first choice where the browser blocks storage", () => {
    storeHolds(() => {
      throw new Error("blocked");
    });

    expect(readStoredChoice("view", choices)).toBe("comfortable");
  });
});
