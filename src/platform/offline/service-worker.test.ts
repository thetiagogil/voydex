import { createHash } from "node:crypto";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  imagesCacheName,
  metaCacheName,
  releaseCacheName,
  releasesKey,
  visitedCacheName,
  visitedLimit,
  type OfflineRelease,
} from "@/platform/offline/offline-rules";

/*
 * Runs the real service worker against an in-memory Cache Storage and a
 * fake network, the way a browser would: install, activate, then requests
 * online and offline.
 */

const origin = "https://voydex.test";
const imagesOrigin = "https://images.test";

type Stored = {
  body: ArrayBuffer;
  headers: [string, string][];
  status: number;
};

const keyOf = (input: RequestInfo | URL) =>
  typeof input === "string"
    ? input
    : input instanceof URL
      ? input.href
      : input.url;

class MemoryCache {
  entries = new Map<string, Stored>();

  async match(input: RequestInfo | URL) {
    const key = keyOf(input);
    const stored = this.entries.get(key);

    if (!stored) return undefined;

    /* Like a browser's, a kept response carries the address it was filed under. */
    return Object.defineProperty(
      new Response(stored.body, {
        headers: stored.headers,
        status: stored.status,
      }),
      "url",
      { value: key },
    );
  }

  async put(input: RequestInfo | URL, response: Response) {
    this.entries.set(keyOf(input), {
      body: await response.arrayBuffer(),
      headers: [...response.headers],
      status: response.status,
    });
  }

  async delete(input: RequestInfo | URL) {
    return this.entries.delete(keyOf(input));
  }

  async keys() {
    return [...this.entries.keys()].map((url) => new Request(url));
  }
}

class MemoryCaches {
  stores = new Map<string, MemoryCache>();

  async open(name: string) {
    let cache = this.stores.get(name);

    if (!cache) {
      cache = new MemoryCache();
      this.stores.set(name, cache);
    }

    return cache;
  }

  async keys() {
    return [...this.stores.keys()];
  }

  async delete(name: string) {
    return this.stores.delete(name);
  }

  async match(input: RequestInfo | URL) {
    for (const cache of this.stores.values()) {
      const found = await cache.match(input);

      if (found) return found;
    }

    return undefined;
  }

  /* What a cache holds, as text, for checks. */
  async text(name: string, path: string) {
    const found = await this.stores.get(name)?.match(`${origin}${path}`);

    return found ? found.text() : undefined;
  }
}

type Listener = (event: unknown) => void;

let caches: MemoryCaches;
let listeners: Record<string, Listener>;
let network: Map<string, string>;
/* Addresses the server redirects, to the address it ends at. */
let redirects: Map<string, string>;
let online: boolean;
let fetchCalls: string[];
/* The images site's pictures, by path, and the mode each was asked in. */
let images: Map<string, string>;
let imageModes: (RequestMode | undefined)[];
let worker: {
  clients: { claim: ReturnType<typeof vi.fn> };
  skipWaiting: ReturnType<typeof vi.fn>;
};

const fakeFetch = vi.fn(
  async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(keyOf(input), origin);

    fetchCalls.push(url.pathname + url.search);

    if (!online) throw new TypeError("Failed to fetch");

    if (url.origin === imagesOrigin) {
      imageModes.push(init?.mode);
      const picture = images.get(url.pathname);

      return picture === undefined
        ? new Response("not found", { status: 404 })
        : new Response(picture, { status: 200 });
    }

    const target = redirects.get(url.pathname);
    const path = target ? new URL(target, origin).pathname : url.pathname;
    const body = network.get(path.replace(/(.)\/$/, "$1"));
    const response =
      body === undefined
        ? new Response("not found", { status: 404 })
        : new Response(body, { status: 200 });

    return target
      ? Object.defineProperties(response, {
          redirected: { value: true },
          url: { value: new URL(target, origin).href },
        })
      : response;
  },
);

/* Starts a worker for a release, as the browser would after a deploy. */
const loadWorker = async (release: OfflineRelease) => {
  listeners = {};
  vi.stubGlobal("__VOYDEX_RELEASE__", release);
  vi.resetModules();
  await import("@/platform/offline/service-worker");
};

const runLifecycle = async (type: "install" | "activate") => {
  let done: Promise<unknown> = Promise.resolve();

  listeners[type]?.({
    waitUntil: (promise: Promise<unknown>) => (done = promise),
  });

  return done;
};

const install = async (release: OfflineRelease) => {
  await loadWorker(release);
  await runLifecycle("install");
  await runLifecycle("activate");
};

/* Sends a request through the worker; null when it leaves it alone. */
const request = async (
  path: string,
  init: {
    cache?: RequestCache;
    headers?: Record<string, string>;
    mode?: RequestMode;
    site?: string;
  } = {},
) => {
  /* A page request's mode can't be set on a Request made outside a browser. */
  const fake = {
    cache: init.cache ?? "default",
    headers: new Headers(init.headers),
    method: "GET",
    mode: init.mode ?? "cors",
    url: `${init.site ?? origin}${path}`,
  } as Request;
  let answer: Promise<Response> | null = null;

  listeners.fetch?.({
    request: fake,
    respondWith: (response: Promise<Response>) => (answer = response),
  });

  return answer as Promise<Response> | null;
};

/* A release built from what the server holds now, as the build would. */
const release = (
  id: string,
  files: string[] = ["/", "/app", "/offline", "/_next/static/a.js"],
): OfflineRelease => ({
  files,
  hashLength: 32,
  hashes: Object.fromEntries(
    files
      .filter((file) => !file.startsWith("/_next/static/"))
      .map((file) => [
        file,
        createHash("sha256")
          .update(network.get(file) ?? "")
          .digest("hex")
          .slice(0, 32),
      ]),
  ),
  id,
  imagesOrigin,
  offlinePage: "/offline",
});

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  caches = new MemoryCaches();
  network = new Map([
    ["/", "front door v1"],
    ["/app", "home v1"],
    ["/offline", "offline page v1"],
    ["/_next/static/a.js", "script a"],
    ["/_next/static/b.js", "script b"],
    ["/app/codex/pokemon/pikachu", "pikachu page"],
    ["/codex-data/pokemon/pikachu.json.gz", "pikachu data"],
    ["/game-data/versions.json", "versions"],
  ]);
  online = true;
  redirects = new Map();
  fetchCalls = [];
  images = new Map([["/pokemon/home/md/pikachu.webp", "pikachu picture"]]);
  imageModes = [];
  worker = {
    clients: { claim: vi.fn(async () => undefined) },
    skipWaiting: vi.fn(async () => undefined),
  };

  vi.stubGlobal("caches", caches);
  vi.stubGlobal("fetch", fakeFetch);
  vi.stubGlobal("self", {
    ...worker,
    addEventListener: (type: string, listener: Listener) => {
      listeners[type] = listener;
    },
    location: { origin },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  fakeFetch.mockClear();
});

describe("install", () => {
  it("keeps every file of the release, then takes over at once", async () => {
    await loadWorker(release("r1"));
    await runLifecycle("install");

    expect(await caches.text(releaseCacheName("r1"), "/app")).toBe("home v1");
    expect(
      await caches.text(releaseCacheName("r1"), "/_next/static/a.js"),
    ).toBe("script a");
    expect(worker.skipWaiting).toHaveBeenCalledOnce();
  });

  it("never takes over with a partial copy", async () => {
    const r1 = release("r1");

    network.delete("/app");
    await loadWorker(r1);

    await expect(runLifecycle("install")).rejects.toThrow("/app");
    expect(worker.skipWaiting).not.toHaveBeenCalled();
  });

  it("reuses a build file an older release kept instead of downloading it", async () => {
    await install(release("r1"));
    fetchCalls = [];

    await loadWorker(release("r2"));
    await runLifecycle("install");

    expect(fetchCalls).not.toContain("/_next/static/a.js");
    expect(fetchCalls).toContain("/app");
    expect(
      await caches.text(releaseCacheName("r2"), "/_next/static/a.js"),
    ).toBe("script a");
  });

  it("never keeps a page from a deploy that landed while it installed", async () => {
    const r1 = release("r1");

    network.set("/app", "home v2");
    await loadWorker(r1);

    await expect(runLifecycle("install")).rejects.toThrow("/app");
    expect(worker.skipWaiting).not.toHaveBeenCalled();
  });

  it("never keeps a file the server answered from another address", async () => {
    redirects.set("/app", "/");
    await loadWorker(release("r1"));

    await expect(runLifecycle("install")).rejects.toThrow("/app");
  });

  it("keeps a page the server answered from its address with a slash", async () => {
    redirects.set("/app", "/app/");
    await loadWorker(release("r1"));
    await runLifecycle("install");

    expect(await caches.text(releaseCacheName("r1"), "/app")).toBe("home v1");
  });

  it("never takes over when its copy was deleted while it filled", async () => {
    const download = fakeFetch.getMockImplementation()!;

    await loadWorker(release("r1"));
    /* An older release activating late deletes caches it doesn't know. */
    fakeFetch.mockImplementationOnce(async (input) => {
      await caches.delete(releaseCacheName("r1"));

      return download(input);
    });

    await expect(runLifecycle("install")).rejects.toThrow("incomplete");
    expect(worker.skipWaiting).not.toHaveBeenCalled();
  });

  it("picks up where a dropped install stopped", async () => {
    const r1 = release("r1");

    network.delete("/offline");
    await loadWorker(r1);
    await expect(runLifecycle("install")).rejects.toThrow();

    network.set("/offline", "offline page v1");
    fetchCalls = [];
    await runLifecycle("install");

    expect(fetchCalls).toEqual(["/offline"]);
  });
});

describe("activate", () => {
  it("keeps the release before, deletes older ones and takes open tabs", async () => {
    await install(release("r1"));
    await install(release("r2"));
    await install(release("r3"));

    expect([...caches.stores.keys()].sort()).toEqual(
      [metaCacheName, releaseCacheName("r2"), releaseCacheName("r3")].sort(),
    );
    expect(
      await (
        await caches.open(metaCacheName)
      )
        .match(releasesKey)
        .then((r) => r?.json()),
    ).toEqual({ current: "r3", previous: "r2" });
    expect(worker.clients.claim).toHaveBeenCalled();
  });

  it("deletes a release that never finished installing", async () => {
    await install(release("r1"));
    network.delete("/offline");
    await loadWorker(release("broken"));
    await expect(runLifecycle("install")).rejects.toThrow();

    network.set("/offline", "offline page v3");
    await install(release("r3"));

    expect(caches.stores.has(releaseCacheName("broken"))).toBe(false);
    expect(caches.stores.has(releaseCacheName("r1"))).toBe(true);
  });
});

describe("pages", () => {
  it("open from the device while online, without asking the network", async () => {
    await install(release("r1"));
    network.set("/app", "home v2");
    fetchCalls = [];

    const answer = await request("/app", { mode: "navigate" });

    expect(await answer?.text()).toBe("home v1");
    expect(fetchCalls).toEqual([]);
  });

  it("show a deploy once its release has installed", async () => {
    await install(release("r1"));
    network.set("/app", "home v2");
    await install(release("r2"));

    const answer = await request("/app", { mode: "navigate" });

    expect(await answer?.text()).toBe("home v2");
  });

  it("come from the network when the release's copy was deleted", async () => {
    await install(release("r1"));
    await caches.delete(releaseCacheName("r1"));

    const answer = await request("/app", { mode: "navigate" });

    expect(await answer?.text()).toBe("home v1");
    expect(fetchCalls).toContain("/app");
  });

  it("outside the release come from the network once, then from the kept copy", async () => {
    await install(release("r1"));
    await (
      await request("/app/codex/pokemon/pikachu", { mode: "navigate" })
    )?.text();
    await flush();
    network.set("/app/codex/pokemon/pikachu", "pikachu page v2");
    fetchCalls.length = 0;

    const answer = await request("/app/codex/pokemon/pikachu", {
      mode: "navigate",
    });
    /* A reload asks the same way, and opens from the copy too. */
    const reloaded = await request("/app/codex/pokemon/pikachu", {
      cache: "no-cache",
      mode: "navigate",
    });

    expect(await answer?.text()).toBe("pikachu page");
    expect(await reloaded?.text()).toBe("pikachu page");
    expect(fetchCalls).toEqual([]);
  });

  it("outside the release come from the network again once a new release took over", async () => {
    await install(release("r1"));
    await (
      await request("/app/codex/pokemon/pikachu", { mode: "navigate" })
    )?.text();
    await flush();

    network.set("/app/codex/pokemon/pikachu", "pikachu page v2");
    await install(release("r2"));

    const answer = await request("/app/codex/pokemon/pikachu", {
      mode: "navigate",
    });

    expect(await answer?.text()).toBe("pikachu page v2");
  });

  it("never overwrite the release's copy with a newer build's page", async () => {
    await install(release("r1"));
    network.set("/app", "home v2");

    await (await request("/app", { mode: "navigate" }))?.text();
    await flush();

    expect(await caches.text(releaseCacheName("r1"), "/app")).toBe("home v1");
  });

  it("come from the release's copy offline, whatever the query", async () => {
    await install(release("r1"));
    online = false;

    const answer = await request("/app?new=1", { mode: "navigate" });

    expect(await answer?.text()).toBe("home v1");
  });

  it("answer offline as the address asked for, query included", async () => {
    await install(release("r1"));
    online = false;

    const answer = await request("/app?id=abc", { mode: "navigate" });

    /* An answer with no address of its own takes the request's. */
    expect(answer?.url).toBe("");
  });

  it("show the offline page for a page never opened", async () => {
    await install(release("r1"));
    online = false;

    const answer = await request("/app/codex/pokemon/pikachu", {
      mode: "navigate",
    });

    expect(await answer?.text()).toBe("offline page v1");
  });

  it("keep a Codex entry once opened, for offline", async () => {
    await install(release("r1"));

    await (
      await request("/app/codex/pokemon/pikachu", { mode: "navigate" })
    )?.text();
    await flush();
    online = false;

    const answer = await request("/app/codex/pokemon/pikachu", {
      mode: "navigate",
    });

    expect(await answer?.text()).toBe("pikachu page");
  });

  it("never keep a prefetch, which would push out the pages opened", async () => {
    await install(release("r1"));

    await (
      await request("/app/codex/pokemon/pikachu.txt", {
        headers: { "Next-Router-Prefetch": "1" },
      })
    )?.text();
    await (
      await request("/app/codex/pokemon/pikachu/__next._tree.txt", {
        headers: { "Next-Router-Segment-Prefetch": "/_tree" },
      })
    )?.text();
    await flush();

    expect(caches.stores.get(visitedCacheName("r1"))?.entries.size ?? 0).toBe(
      0,
    );
  });

  it("still open offline after a deploy, from the release before", async () => {
    await install(release("r1"));
    await (
      await request("/app/codex/pokemon/pikachu", { mode: "navigate" })
    )?.text();
    await flush();

    network.set("/app", "home v2");
    await install(release("r2"));
    online = false;

    const answer = await request("/app/codex/pokemon/pikachu", {
      mode: "navigate",
    });

    expect(await answer?.text()).toBe("pikachu page");
  });

  it("keep at most the limit of opened pages, dropping the oldest", async () => {
    await install(release("r1"));

    for (let index = 0; index <= visitedLimit; index += 1) {
      network.set(`/app/codex/pokemon/p${index}`, `page ${index}`);
      await (
        await request(`/app/codex/pokemon/p${index}`, { mode: "navigate" })
      )?.text();
      await flush();
    }

    const visited = caches.stores.get(visitedCacheName("r1"));

    expect(visited?.entries.size).toBe(visitedLimit);
    expect(visited?.entries.has(`${origin}/app/codex/pokemon/p0`)).toBe(false);
    expect(
      visited?.entries.has(`${origin}/app/codex/pokemon/p${visitedLimit}`),
    ).toBe(true);
  });
});

describe("files", () => {
  it("answers a build file from the kept copy, with no download", async () => {
    await install(release("r1"));
    fetchCalls = [];

    const answer = await request("/_next/static/a.js");

    expect(await answer?.text()).toBe("script a");
    expect(fetchCalls).toEqual([]);
  });

  it("answers a script worker as its own address, so it keeps its setup", async () => {
    await install(release("r1"));

    const answer = await request("/_next/static/a.js?params=%7B%7D");

    expect(answer?.url).toBe("");
    expect(await answer?.text()).toBe("script a");
  });

  it("serves a tab on the previous release the scripts the new one dropped", async () => {
    await install(release("r1", ["/", "/offline", "/_next/static/a.js"]));
    network.delete("/_next/static/a.js");
    await install(release("r2", ["/", "/offline", "/_next/static/b.js"]));
    online = false;

    const answer = await request("/_next/static/a.js");

    expect(await answer?.text()).toBe("script a");
  });

  it("keeps an opened Codex file for offline", async () => {
    await install(release("r1"));

    await (await request("/codex-data/pokemon/pikachu.json.gz"))?.text();
    await flush();
    online = false;

    const answer = await request("/codex-data/pokemon/pikachu.json.gz");

    expect(await answer?.text()).toBe("pikachu data");
  });

  it("answers an opened Codex file from its kept copy, with no download", async () => {
    await install(release("r1"));

    await (await request("/codex-data/pokemon/pikachu.json.gz"))?.text();
    await flush();
    network.set("/codex-data/pokemon/pikachu.json.gz", "pikachu data v2");
    fetchCalls.length = 0;

    const answer = await request("/codex-data/pokemon/pikachu.json.gz");

    expect(await answer?.text()).toBe("pikachu data");
    expect(fetchCalls).toEqual([]);

    /* Asked for fresh, the server's own copy. */
    const fresh = await request("/codex-data/pokemon/pikachu.json.gz", {
      cache: "no-cache",
    });

    expect(await fresh?.text()).toBe("pikachu data v2");
  });

  it("fails offline for a file it never kept, like the network would", async () => {
    await install(release("r1"));
    online = false;

    await expect(request("/codex-data/pokemon/mew.json.gz")).rejects.toThrow();
  });

  it("answers the release's own game data list, and leaves the newest to the network", async () => {
    await install(release("r1", ["/", "/offline", "/game-data/versions.json"]));
    network.set("/game-data/versions.json", "versions 2");
    fetchCalls = [];

    const own = await request("/game-data/versions.json");

    expect(await own?.text()).toBe("versions");
    expect(fetchCalls).toEqual([]);
    expect(
      await request("/game-data/versions.json", { cache: "no-cache" }),
    ).toBeNull();
    expect(await request("/sw.js")).toBeNull();
  });

  it("gives a release the device schema it was built for", async () => {
    const files = ["/", "/offline", "/local-db/schema-hash.txt"];

    network.set("/local-db/schema-hash.txt", "schema 1");
    await install(release("r1", files));
    network.set("/local-db/schema-hash.txt", "schema 2");
    await install(release("r2", files));
    network.set("/local-db/schema-hash.txt", "schema 3");

    const answer = await request("/local-db/schema-hash.txt");

    expect(await answer?.text()).toBe("schema 2");
  });
});

describe("pictures from the images site", () => {
  const pikachu = "/pokemon/home/md/pikachu.webp";

  it("keeps a picture the first time it shows, asked with CORS, and shows it offline", async () => {
    await install(release("r1"));

    const first = await request(pikachu, {
      mode: "no-cors",
      site: imagesOrigin,
    });

    await expect(first?.text()).resolves.toBe("pikachu picture");
    expect(imageModes).toEqual(["cors"]);
    await flush();

    online = false;

    const offline = await request(pikachu, {
      mode: "no-cors",
      site: imagesOrigin,
    });

    await expect(offline?.text()).resolves.toBe("pikachu picture");
  });

  it("keeps pictures when a new release takes over", async () => {
    await install(release("r1"));
    await (
      await request(pikachu, { mode: "no-cors", site: imagesOrigin })
    )?.text();
    await flush();
    await install(release("r2"));

    expect(await caches.keys()).toContain(imagesCacheName);
    expect(
      (await caches.open(imagesCacheName)).entries.has(
        `${imagesOrigin}${pikachu}`,
      ),
    ).toBe(true);
  });

  it("leaves the images site's other files alone", async () => {
    await install(release("r1"));

    expect(
      await request("/offline-images.json", { site: imagesOrigin }),
    ).toBeNull();
  });
});
