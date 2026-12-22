import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  GameDataDownloadError,
  GameDataRefusedError,
  type GameDataVersions,
} from "@/platform/local-db/game-data";
import type { LocalDb } from "@/platform/local-db/local-db";
import {
  forgetNextGameData,
  keepNextGameData,
  openNextGameData,
  refuseNextGameData,
} from "@/platform/local-db/next-game-data";

const state = vi.hoisted(() => ({ installed: [] as unknown[] }));

vi.mock("@/platform/local-db/local-db", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/platform/local-db/local-db")>()),
  runQuery: vi.fn(async () => state.installed),
}));

const db = {} as LocalDb;
const origin = "https://voydex.test";

/* The browser's Cache Storage, as far as this uses it. */
const fakeCaches = () => {
  const stores = new Map<string, Map<string, ArrayBuffer>>();

  return {
    delete: async (name: string) => stores.delete(name),
    open: async (name: string) => {
      const store = stores.get(name) ?? new Map<string, ArrayBuffer>();
      const keyOf = (input: Request | string) =>
        new URL(typeof input === "string" ? input : input.url, origin).href;

      stores.set(name, store);

      return {
        delete: async (input: Request | string) => store.delete(keyOf(input)),
        keys: async () => [...store.keys()].map((url) => new Request(url)),
        match: async (input: Request | string) => {
          const body = store.get(keyOf(input));

          return body && new Response(body);
        },
        put: async (input: Request | string, response: Response) => {
          store.set(keyOf(input), await response.arrayBuffer());
        },
      };
    },
    stores,
  };
};

const files = new Map<string, Uint8Array>();

const buildFile = (name: string, release: string) => {
  const json = JSON.stringify({
    format: 2,
    kind: name === "base" ? "base" : "game",
    slug: name,
    tables: [
      { columns: ["id"], copy: release, name: "reference.games", rows: 1 },
    ],
  });
  const hash = createHash("sha256").update(json).digest("hex");
  const path = `${name}.${hash.slice(0, 16)}.json.gz`;

  files.set(path, new Uint8Array(gzipSync(json)));

  return { bytes: 1, hash, name, path, rows: 1 };
};

const buildRelease = (release: string): GameDataVersions => ({
  base: buildFile("base", release),
  builtAt: "2026-12-22T00:00:00.000Z",
  format: 2,
  games: [
    {
      data: buildFile("sv", release),
      learnsets: buildFile("sv-learnsets", release),
      slug: "sv",
      versionGroupIds: [1],
    },
  ],
  idChanges: [],
  schemaHash: "0".repeat(64),
});

const first = buildRelease("1");
const second = buildRelease("2");
const third = buildRelease("3");

const download = vi.fn(async (path: string) => {
  const bytes = files.get(path);

  if (!bytes) throw new GameDataDownloadError("Gone.");

  return bytes;
});

let storage: ReturnType<typeof fakeCaches>;

beforeEach(() => {
  storage = fakeCaches();
  vi.stubGlobal("caches", storage);
  /* The base and the game, without its learnsets. */
  state.installed = [first.base, first.games[0].data];
  download.mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("a newer game data release", () => {
  it("is kept whole, only for the files the device has, then read with no download", async () => {
    await expect(keepNextGameData(db, second, { download })).resolves.toBe(
      "kept",
    );
    expect(download.mock.calls.map(([path]) => path)).toEqual([
      second.base.path,
      second.games[0].data.path,
    ]);

    download.mockClear();

    const read = await openNextGameData(db, second);

    await expect(read?.(second.base.path, () => undefined)).resolves.toEqual(
      new Uint8Array(files.get(second.base.path) ?? []),
    );
    expect(download).not.toHaveBeenCalled();
  });

  it("doesn't open until every file is kept, and picks up where it stopped", async () => {
    let asked = 0;

    await expect(
      keepNextGameData(db, second, { download, shouldStop: () => asked++ > 0 }),
    ).resolves.toBe("stopped");
    await expect(openNextGameData(db, second)).resolves.toBeNull();

    download.mockClear();
    await keepNextGameData(db, second, { download });
    expect(download.mock.calls.map(([path]) => path)).toEqual([
      second.games[0].data.path,
    ]);
    await expect(openNextGameData(db, second)).resolves.not.toBeNull();
  });

  it("never keeps a file that isn't the one the list names", async () => {
    await expect(
      keepNextGameData(db, second, {
        download: async () => files.get(first.base.path) ?? new Uint8Array(),
      }),
    ).rejects.toThrow(GameDataDownloadError);
    await expect(openNextGameData(db, second)).resolves.toBeNull();
  });

  it("lets go of a release a newer one replaced before it went in", async () => {
    await keepNextGameData(db, second, { download });
    await keepNextGameData(db, third, { download });

    await expect(openNextGameData(db, second)).resolves.toBeNull();
    await expect(openNextGameData(db, third)).resolves.not.toBeNull();
  });

  it("isn't there on a device that is up to date, or once forgotten", async () => {
    await expect(openNextGameData(db, first)).resolves.toBeNull();

    await keepNextGameData(db, second, { download });
    await forgetNextGameData();
    await expect(openNextGameData(db, second)).resolves.toBeNull();
  });

  it("isn't downloaded again once refused, but a release after it is", async () => {
    await keepNextGameData(db, second, { download });
    await refuseNextGameData(second);
    download.mockClear();

    await expect(openNextGameData(db, second)).rejects.toThrow(
      GameDataRefusedError,
    );
    await expect(keepNextGameData(db, second, { download })).resolves.toBe(
      "refused",
    );
    expect(download).not.toHaveBeenCalled();

    await expect(keepNextGameData(db, third, { download })).resolves.toBe(
      "kept",
    );
  });
});
