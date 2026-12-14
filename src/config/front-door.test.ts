import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  readHasPlays,
  readSignedIn,
  rememberHasPlays,
  rememberSignedIn,
} from "@/config/front-door";

describe("front door notes", () => {
  beforeEach(() => {
    const store = new Map<string, string>();

    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        removeItem: (key: string) => store.delete(key),
        setItem: (key: string, value: string) => store.set(key, value),
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("says Start a Play until the device holds a Play", () => {
    expect(readHasPlays()).toBe(false);

    rememberHasPlays(true);
    expect(readHasPlays()).toBe(true);

    /* The last Play deleted: there is one to start again. */
    rememberHasPlays(false);
    expect(readHasPlays()).toBe(false);
  });

  it("notes whether this browser is logged in", () => {
    expect(readSignedIn()).toBe(false);

    rememberSignedIn(true);
    expect(readSignedIn()).toBe(true);

    rememberSignedIn(false);
    expect(readSignedIn()).toBe(false);
  });

  it("reads as a new device when storage is refused", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("refused");
        },
        removeItem: () => {
          throw new Error("refused");
        },
        setItem: () => {
          throw new Error("refused");
        },
      },
    });

    expect(() => rememberHasPlays(true)).not.toThrow();
    expect(readHasPlays()).toBe(false);
    expect(readSignedIn()).toBe(false);
  });
});
