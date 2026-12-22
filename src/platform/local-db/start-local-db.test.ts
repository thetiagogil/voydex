import { afterEach, describe, expect, it, vi } from "vitest";

import { isDeviceNew } from "@/platform/local-db/start-local-db";

const browserWith = (databases: () => Promise<{ name: string }[]>) =>
  vi.stubGlobal("indexedDB", { databases });

describe("isDeviceNew", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is new until Voydex's database is on it", async () => {
    browserWith(async () => [{ name: "/pglite/another-app" }]);
    await expect(isDeviceNew()).resolves.toBe(true);

    browserWith(async () => [{ name: "/pglite/voydex" }]);
    await expect(isDeviceNew()).resolves.toBe(false);
  });

  it("isn't new when the browser can't say, so nobody is asked twice", async () => {
    browserWith(async () => {
      throw new Error("Refused");
    });
    await expect(isDeviceNew()).resolves.toBe(false);

    vi.stubGlobal("indexedDB", {});
    await expect(isDeviceNew()).resolves.toBe(false);
  });
});
