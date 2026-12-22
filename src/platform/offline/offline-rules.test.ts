import { describe, expect, it } from "vitest";

import {
  cacheKeyFor,
  cachesToDelete,
  imagesCacheName,
  isPrefetch,
  keptAddressFor,
  metaCacheName,
  nextGameDataCacheName,
  nextReleases,
  releaseCacheName,
  ruleFor,
  visitedCacheName,
  type OfflineRequest,
} from "@/platform/offline/offline-rules";

const origin = "https://voydex.test";

const request = (
  path: string,
  overrides: Partial<OfflineRequest> = {},
): OfflineRequest => ({
  isPrefetch: false,
  method: "GET",
  mode: "cors",
  url: path.startsWith("http") ? path : `${origin}${path}`,
  ...overrides,
});

describe("ruleFor", () => {
  it("answers pages as pages, whatever their query", () => {
    expect(ruleFor(request("/app", { mode: "navigate" }), origin)).toBe("page");
    expect(
      ruleFor(request("/app/plays/play?id=abc", { mode: "navigate" }), origin),
    ).toBe("page");
  });

  it("answers build files from the kept copy first", () => {
    expect(ruleFor(request("/_next/static/chunks/app.js"), origin)).toBe(
      "script",
    );
    expect(
      ruleFor(request("/_next/static/media/pglite.abc.wasm"), origin),
    ).toBe("script");
    expect(
      ruleFor(
        request("/local-db/engine/pglite-0123456789abcdef.data.gz"),
        origin,
      ),
    ).toBe("script");
  });

  it("answers page data, icons and Codex files as files", () => {
    expect(ruleFor(request("/app.txt?_rsc=1x"), origin)).toBe("file");
    expect(
      ruleFor(request("/codex-data/pokemon/pikachu.json.gz"), origin),
    ).toBe("file");
    expect(ruleFor(request("/manifest.webmanifest"), origin)).toBe("file");
  });

  it("answers the device schema as a file, so a release keeps its own", () => {
    expect(ruleFor(request("/local-db/schema-hash.txt"), origin)).toBe("file");
    expect(ruleFor(request("/local-db/updates.json"), origin)).toBe("file");
  });

  it("answers the release's game data list, but asks the server for the newest", () => {
    const list = request("/game-data/versions.json");

    expect(ruleFor(list, origin)).toBe("file");
    expect(ruleFor({ ...list, cache: "no-cache" }, origin)).toBe("pass");
  });

  it("leaves game data to its own update rules", () => {
    expect(
      ruleFor(request("/game-data/base.0123456789abcdef.json.gz"), origin),
    ).toBe("pass");
  });

  it("answers the pictures a page shows from the images site, and nothing else of it", () => {
    const images = "https://assets.test";

    expect(
      ruleFor(
        request(`${images}/pokemon/home/md/pikachu.webp`, { mode: "no-cors" }),
        origin,
        images,
      ),
    ).toBe("image");
    /* The background download's own requests keep their own copies. */
    expect(
      ruleFor(
        request(`${images}/pokemon/home/md/pikachu.webp`),
        origin,
        images,
      ),
    ).toBe("pass");
    expect(
      ruleFor(request(`${images}/offline-images.json`), origin, images),
    ).toBe("pass");
  });

  it("leaves the worker, other sites and anything but reads alone", () => {
    expect(ruleFor(request("/sw.js"), origin)).toBe("pass");
    expect(
      ruleFor(request("https://assets.test/pokemon/pikachu.webp"), origin),
    ).toBe("pass");
    expect(
      ruleFor(request("https://project.supabase.co/auth/v1/token"), origin),
    ).toBe("pass");
    expect(
      ruleFor(request("/app", { method: "POST", mode: "navigate" }), origin),
    ).toBe("pass");
  });
});

describe("isPrefetch", () => {
  it("knows Next.js's and the browser's prefetches from a page opened", () => {
    expect(isPrefetch(new Headers({ "Next-Router-Prefetch": "1" }))).toBe(true);
    expect(
      isPrefetch(new Headers({ "Next-Router-Segment-Prefetch": "/_tree" })),
    ).toBe(true);
    expect(isPrefetch(new Headers({ "Sec-Purpose": "prefetch" }))).toBe(true);
    expect(isPrefetch(new Headers({ RSC: "1" }))).toBe(false);
    expect(isPrefetch(new Headers())).toBe(false);
  });
});

describe("cacheKeyFor", () => {
  it("files a page under its path, whatever its query", () => {
    expect(cacheKeyFor(`${origin}/app/plays/play?id=abc`)).toBe(
      `${origin}/app/plays/play`,
    );
    expect(cacheKeyFor(`${origin}/app/codex/`)).toBe(`${origin}/app/codex`);
    expect(cacheKeyFor(`${origin}/`)).toBe(`${origin}/`);
  });

  it("files a page's data file without Next.js's cache buster", () => {
    expect(cacheKeyFor(`${origin}/app/plays.txt?_rsc=1x2y`)).toBe(
      `${origin}/app/plays.txt`,
    );
  });
});

describe("keptAddressFor", () => {
  it("leaves out Cloudflare's settings file, which it never serves", () => {
    expect(keptAddressFor("_headers")).toBeNull();
  });

  it("keeps PGlite's gzipped bundle, not the 6 MB one the device never reads", () => {
    expect(
      keptAddressFor("_next/static/media/pglite.2y_764f3ek9gd.data"),
    ).toBeNull();
    expect(
      keptAddressFor("local-db/engine/pglite-0123456789abcdef.data.gz"),
    ).toBe("/local-db/engine/pglite-0123456789abcdef.data.gz");
  });

  it("keeps every app page under the address that serves it", () => {
    expect(keptAddressFor("index.html")).toBe("/");
    expect(keptAddressFor("app.html")).toBe("/app");
    expect(keptAddressFor("app/plays/play.html")).toBe("/app/plays/play");
    expect(keptAddressFor("offline.html")).toBe("/offline");
    expect(keptAddressFor("app/codex/pokemon.html")).toBe("/app/codex/pokemon");
    expect(keptAddressFor("app/codex/games.html")).toBe("/app/codex/games");
  });

  it("keeps the data files Next.js reads to move between kept pages", () => {
    expect(keptAddressFor("index.txt")).toBe("/index.txt");
    expect(keptAddressFor("app/plays.txt")).toBe("/app/plays.txt");
    expect(keptAddressFor("app/__next._tree.txt")).toBe(
      "/app/__next._tree.txt",
    );
    expect(keptAddressFor("app/codex/pokemon.txt")).toBe(
      "/app/codex/pokemon.txt",
    );
    expect(keptAddressFor("app/codex/pokemon/__next._tree.txt")).toBe(
      "/app/codex/pokemon/__next._tree.txt",
    );
  });

  it("keeps the shared pre-built files Home, New Play and the Codex lists read", () => {
    expect(keptAddressFor("codex-data/game-catalogue.json.gz")).toBe(
      "/codex-data/game-catalogue.json.gz",
    );
    expect(keptAddressFor("codex-data/pokemon.json.gz")).toBe(
      "/codex-data/pokemon.json.gz",
    );
    expect(keptAddressFor("codex-data/pokemon-menu/swsh.json.gz")).toBe(
      "/codex-data/pokemon-menu/swsh.json.gz",
    );
  });

  it("keeps the build's files and the app's own small files", () => {
    expect(keptAddressFor("_next/static/chunks/app.js")).toBe(
      "/_next/static/chunks/app.js",
    );
    expect(keptAddressFor("_next/static/media/pglite.abc.wasm")).toBe(
      "/_next/static/media/pglite.abc.wasm",
    );
    expect(keptAddressFor("manifest.webmanifest")).toBe(
      "/manifest.webmanifest",
    );
    expect(keptAddressFor("icon.png")).toBe("/icon.png");
  });

  it("leaves out each Codex entry, kept only once opened", () => {
    expect(keptAddressFor("app/codex/pokemon/pikachu.html")).toBeNull();
    expect(keptAddressFor("app/codex/games/swsh.html")).toBeNull();
    expect(keptAddressFor("app/codex/games/swsh/galar.html")).toBeNull();
    expect(keptAddressFor("app/codex/pokemon/pikachu.txt")).toBeNull();
    expect(
      keptAddressFor("app/codex/pokemon/pikachu/__next._tree.txt"),
    ).toBeNull();
    expect(keptAddressFor("codex-data/pokemon/pikachu.json.gz")).toBeNull();
    expect(keptAddressFor("codex-data/games/swsh.json.gz")).toBeNull();
    expect(keptAddressFor("codex-data/games/swsh/galar.json.gz")).toBeNull();
  });

  it("keeps the device schema the release's code was built for", () => {
    expect(keptAddressFor("local-db/schema.sql.gz")).toBe(
      "/local-db/schema.sql.gz",
    );
    expect(keptAddressFor("local-db/schema-hash.txt")).toBe(
      "/local-db/schema-hash.txt",
    );
    expect(keptAddressFor("local-db/updates.json")).toBe(
      "/local-db/updates.json",
    );
  });

  it("keeps the list of the game data the release came with", () => {
    expect(keptAddressFor("game-data/versions.json")).toBe(
      "/game-data/versions.json",
    );
  });

  it("leaves out game data files and the worker", () => {
    expect(
      keptAddressFor("game-data/base.0123456789abcdef.json.gz"),
    ).toBeNull();
    expect(keptAddressFor("sw.js")).toBeNull();
  });
});

describe("releases", () => {
  it("keeps the release before a new one, for tabs still open on it", () => {
    expect(nextReleases({ current: null, previous: null }, "b")).toEqual({
      current: "b",
      previous: null,
    });
    expect(nextReleases({ current: "a", previous: null }, "b")).toEqual({
      current: "b",
      previous: "a",
    });
    expect(nextReleases({ current: "b", previous: "a" }, "c")).toEqual({
      current: "c",
      previous: "b",
    });
  });

  it("keeps the previous release when the same one takes over again", () => {
    expect(nextReleases({ current: "b", previous: "a" }, "b")).toEqual({
      current: "b",
      previous: "a",
    });
  });

  it("deletes older releases and failed installs, never the pictures, the next game data or other sites' caches", () => {
    const names = [
      nextGameDataCacheName,
      imagesCacheName,
      releaseCacheName("a"),
      visitedCacheName("a"),
      releaseCacheName("b"),
      visitedCacheName("b"),
      releaseCacheName("c"),
      releaseCacheName("failed"),
      metaCacheName,
      "someone-else",
    ];

    expect(cachesToDelete(names, { current: "c", previous: "b" })).toEqual([
      releaseCacheName("a"),
      visitedCacheName("a"),
      releaseCacheName("failed"),
    ]);
  });
});
