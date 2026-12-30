import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  metaCacheName,
  releaseCacheName,
  releasesKey,
} from "@/platform/offline/offline-rules";
import { reloadNewest } from "@/platform/offline/release-copy";

const steps: string[] = [];
let registration: {
  installing: object | null;
  update: () => Promise<void>;
  waiting: object | null;
};

beforeEach(() => {
  steps.length = 0;
  registration = {
    installing: null,
    update: async () => undefined,
    waiting: null,
  };
  vi.stubGlobal("window", {
    location: { reload: () => steps.push("reload") },
  });
  vi.stubGlobal("navigator", {
    serviceWorker: { getRegistration: async () => registration },
  });
  vi.stubGlobal("caches", {
    delete: async (name: string) => steps.push(`forget ${name}`),
    open: async (name: string) => ({
      match: async (key: string) =>
        name === metaCacheName && key === releasesKey
          ? Response.json({ current: "one", previous: null })
          : undefined,
    }),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("reloading to the newest Voydex", () => {
  it("lets go of the older copy first when a newer release is on its way", async () => {
    registration.update = async () => {
      registration.installing = {};
    };

    await reloadNewest();

    expect(steps).toEqual([`forget ${releaseCacheName("one")}`, "reload"]);
  });

  it("keeps the copy when it is the newest, so the app still opens offline", async () => {
    await reloadNewest();

    expect(steps).toEqual(["reload"]);
  });

  it("keeps the copy when the server doesn't answer", async () => {
    registration.update = () => Promise.reject(new TypeError("Failed"));

    await reloadNewest();

    expect(steps).toEqual(["reload"]);
  });

  it("reloads where nothing is kept for offline", async () => {
    vi.stubGlobal("caches", undefined);
    vi.stubGlobal("navigator", {});

    await reloadNewest();

    expect(steps).toEqual(["reload"]);
  });
});
