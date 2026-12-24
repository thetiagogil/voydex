import { afterEach, describe, expect, it, vi } from "vitest";

import { deleteLocalDb, isDeviceNew } from "@/platform/local-db/start-local-db";

/*
 * A browser holding the databases in `names`: opening one that isn't there
 * asks to make it first, as IndexedDB does.
 */
const browserWith = (names: string[]) => {
  const held = new Set(names);
  const deleted: string[] = [];
  const answer = (request: object, handler: string) =>
    queueMicrotask(() =>
      (request as Record<string, (() => void) | null>)[handler]?.(),
    );

  vi.stubGlobal("indexedDB", {
    deleteDatabase: (name: string) => {
      const request = { onsuccess: null };

      held.delete(name);
      deleted.push(name);
      answer(request, "onsuccess");

      return request;
    },
    open: (name: string) => {
      const request = {
        onerror: null,
        onsuccess: null,
        onupgradeneeded: null,
        result: { close: () => undefined },
        transaction: { abort: () => answer(request, "onerror") },
      };

      answer(request, held.has(name) ? "onsuccess" : "onupgradeneeded");

      return request;
    },
  });

  return { deleted, held };
};

afterEach(() => vi.unstubAllGlobals());

describe("isDeviceNew", () => {
  it("is new until Voydex's database is on it", async () => {
    browserWith(["/pglite/another-app"]);
    await expect(isDeviceNew()).resolves.toBe(true);

    browserWith(["/pglite/voydex-pg19"]);
    await expect(isDeviceNew()).resolves.toBe(false);
  });

  it("isn't new with the older database still to bring over", async () => {
    browserWith(["/pglite/voydex"]);
    await expect(isDeviceNew()).resolves.toBe(false);
  });

  it("isn't new when the browser can't say, so nobody is asked twice", async () => {
    vi.stubGlobal("indexedDB", {
      open: () => {
        throw new Error("Refused");
      },
    });
    await expect(isDeviceNew()).resolves.toBe(false);
  });
});

describe("deleteLocalDb", () => {
  it("deletes the older database first, so it never comes back", async () => {
    const { deleted } = browserWith(["/pglite/voydex", "/pglite/voydex-pg19"]);

    await deleteLocalDb();
    expect(deleted).toEqual(["/pglite/voydex", "/pglite/voydex-pg19"]);
  });
});
