import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";

import { afterEach, describe, expect, it, vi } from "vitest";
import type { PGlite } from "@electric-sql/pglite";

import {
  GameDataDownloadError,
  GameDataNeedsReloadError,
  GameDataRefusedError,
  isGameDataBehind,
  updateGameData,
  type DownloadGameDataFile,
  type GameDataVersions,
} from "@/platform/local-db/game-data";
import { LocalDbError, toLocalDbError } from "@/platform/local-db/local-db";
import {
  createLocks,
  createTestDb,
  readKnownRowCount,
} from "@/platform/local-db/local-db-test-support";
import {
  describeGameDataUpdateFailure,
  DeviceProblemError,
  hasGameDataUpdateFailed,
  isStorageFullError,
  prepareDevice,
  type PrepareDeviceSources,
  type PrepareStep,
} from "@/platform/local-db/prepare-device";
import {
  hashDeviceSchemaSql,
  readDeviceSchemaSql,
  readDeviceUpdateFiles,
} from "../../../scripts/database/device-schema.mjs";

const schemaSql = readDeviceSchemaSql();
const schemaHash = hashDeviceSchemaSql(schemaSql);

/* A release whose only file is a base naming generation 8 `name`. */
const buildBase = (name: string) => {
  const json = JSON.stringify({
    format: 2,
    kind: "base",
    slug: "base",
    tables: [
      {
        columns: ["id", "slug", "name", "start_year", "sort_order"],
        copy: `8\tgeneration-8\t${name}\t2019\t8\n`,
        name: "reference.generations",
        rows: 1,
      },
    ],
  });
  const hash = createHash("sha256").update(json).digest("hex");
  const bytes = new Uint8Array(gzipSync(json));
  const versions: GameDataVersions = {
    base: {
      bytes: bytes.byteLength,
      hash,
      name: "base",
      path: `base.${hash.slice(0, 16)}.json.gz`,
      rows: 1,
    },
    builtAt: "2026-11-10T02:00:00.000Z",
    format: 2,
    games: [],
    idChanges: [],
    schemaHash,
  };

  return { bytes, hash, versions };
};

const {
  bytes: baseBytes,
  hash: baseHash,
  versions,
} = buildBase("Generation VIII");

const openDbs: PGlite[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  await Promise.all(openDbs.splice(0).map((db) => db.close()));
});

const newDevice = async () => {
  const db = await createTestDb();

  openDbs.push(db);

  return db;
};

/* The background has downloaded no newer release. */
const nothingNext: PrepareDeviceSources["nextGameData"] = {
  forget: () => Promise.resolve(),
  open: () => Promise.resolve(null),
  refuse: () => Promise.resolve(),
};

/* It has, and this is its file. */
const opens = (bytes: Uint8Array) => () =>
  Promise.resolve<DownloadGameDataFile>(async (_path, onBytes) => {
    onBytes(bytes.byteLength);

    return bytes;
  });

const readGeneration = async (db: PGlite) => {
  const { rows } = await db.query<{ hash: string; name: string }>(
    "SELECT (SELECT name FROM reference.generations) AS name, (SELECT hash FROM device.game_data_files) AS hash",
  );

  return rows[0];
};

const sources = (
  overrides: Partial<PrepareDeviceSources> = {},
): PrepareDeviceSources => ({
  download: async (_path, onBytes) => {
    onBytes(baseBytes.byteLength);

    return baseBytes;
  },
  fetchLatestVersions: () => Promise.resolve(versions),
  fetchSchemaHash: () => Promise.resolve(schemaHash),
  fetchUpdates: () => Promise.resolve([]),
  fetchVersions: () => Promise.resolve(versions),
  nextGameData: nothingNext,
  readSchemaSql: () => Promise.resolve(schemaSql),
  saveCopy: () => Promise.resolve(),
  ...overrides,
});

const setUpDevice = async () => {
  const db = await newDevice();

  await prepareDevice(db, sources());

  return db;
};

const problemOf = (promise: Promise<unknown>) =>
  promise.then(
    () => null,
    (error: unknown) =>
      error instanceof DeviceProblemError ? error.problem : error,
  );

describe("prepareDevice", () => {
  it("sets up a new device with the schema and the base game data", async () => {
    const db = await newDevice();
    const steps: PrepareStep["step"][] = [];

    await expect(
      prepareDevice(db, sources(), (item) => steps.push(item.step)),
    ).resolves.toEqual(versions);

    const { rows } = await db.query(
      "SELECT (SELECT schema_hash FROM device.installs) AS schema_hash, (SELECT array_agg(name) FROM device.game_data_files) AS files",
    );

    expect(rows).toEqual([{ files: ["base"], schema_hash: schemaHash }]);
    expect(steps).toContain("base");
    expect(steps).not.toContain("updating");
  });

  it("opens a set-up device without reading the schema or the base again", async () => {
    const db = await setUpDevice();
    const readSchemaSql = vi.fn();
    const download = vi.fn();

    await prepareDevice(db, sources({ download, readSchemaSql }));
    expect(readSchemaSql).not.toHaveBeenCalled();
    expect(download).not.toHaveBeenCalled();
  });

  it("puts in a new release the background downloaded, before the screens open", async () => {
    const db = await setUpDevice();
    const steps: PrepareStep["step"][] = [];
    const next = buildBase("Generation 8");
    const download = vi.fn();
    const forget = vi.fn(() => Promise.resolve());

    await expect(
      prepareDevice(
        db,
        sources({
          download,
          fetchVersions: () => Promise.resolve(next.versions),
          nextGameData: { ...nothingNext, forget, open: opens(next.bytes) },
        }),
        (item) => steps.push(item.step),
      ),
    ).resolves.toEqual(next.versions);

    expect(await readGeneration(db)).toEqual({
      hash: next.versions.base.hash,
      name: "Generation 8",
    });
    expect(steps).toContain("game-data");
    expect(download).not.toHaveBeenCalled();
    /* Not written yet: a reload now still finds the files. */
    expect(forget).not.toHaveBeenCalled();
  });

  it("opens at once on the release it has while a new one isn't downloaded yet", async () => {
    const db = await setUpDevice();
    const steps: PrepareStep["step"][] = [];
    const next = buildBase("Generation 8");
    const download = vi.fn();
    const log = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    await prepareDevice(
      db,
      sources({
        download,
        fetchVersions: () => Promise.resolve(next.versions),
      }),
      (item) => steps.push(item.step),
    );

    expect(await readGeneration(db)).toEqual({
      hash: baseHash,
      name: "Generation VIII",
    });
    expect(steps).not.toContain("game-data");
    expect(download).not.toHaveBeenCalled();
    /* Nothing failed, so there is nothing to say. */
    expect(log).not.toHaveBeenCalled();
  });

  it("says nothing of new game data when there is none", async () => {
    const db = await setUpDevice();
    const steps: PrepareStep["step"][] = [];
    const open = vi.fn(nothingNext.open);

    await prepareDevice(
      db,
      sources({ nextGameData: { ...nothingNext, open } }),
      (item) => steps.push(item.step),
    );

    expect(steps).toEqual(["checking"]);
    expect(open).not.toHaveBeenCalled();
  });

  it("logs why a new release didn't go in, and the device says it's behind", async () => {
    const db = await setUpDevice();
    const next = buildBase("Generation 8");
    const failure = new Error("The kept file didn't read.");
    const log = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    await prepareDevice(
      db,
      sources({
        fetchVersions: () => Promise.resolve(next.versions),
        nextGameData: { ...nothingNext, open: () => Promise.reject(failure) },
      }),
    );

    expect(log).toHaveBeenCalledWith(
      "The game data update failed. This device keeps the game data it has.",
      failure,
    );
    expect(hasGameDataUpdateFailed()).toBe(true);
    await expect(isGameDataBehind(db, next.versions)).resolves.toBe(true);

    /* Trying again once the file downloads brings the device up to date. */
    await updateGameData(db, {
      download: async (_path, onBytes) => {
        onBytes(next.bytes.byteLength);

        return next.bytes;
      },
      versions: next.versions,
    });

    await expect(isGameDataBehind(db, next.versions)).resolves.toBe(false);
  });

  it("remembers a release the device refused, so it isn't tried at every open", async () => {
    const db = await setUpDevice();
    const next = buildBase("Generation 8");
    const refuse = vi.fn(() => Promise.resolve());

    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    await prepareDevice(
      db,
      sources({
        fetchVersions: () => Promise.resolve(next.versions),
        nextGameData: {
          ...nothingNext,
          open: () => Promise.reject(new GameDataRefusedError(["a Pokémon"])),
          refuse,
        },
      }),
    );

    expect(refuse).toHaveBeenCalledWith(next.versions);
  });

  it("sets up a new device from the server's list when the app's own file is gone", async () => {
    const db = await newDevice();
    const next = buildBase("Generation 8");

    await expect(
      prepareDevice(
        db,
        sources({
          download: (path) =>
            path === next.versions.base.path
              ? Promise.resolve(next.bytes)
              : Promise.reject(new GameDataDownloadError("Gone.")),
          fetchLatestVersions: () => Promise.resolve(next.versions),
        }),
      ),
    ).resolves.toEqual(next.versions);

    expect((await readGeneration(db)).name).toBe("Generation 8");
  });

  it("is never behind on the release it has, or offline", async () => {
    const db = await setUpDevice();

    await expect(isGameDataBehind(db, versions)).resolves.toBe(false);
    await expect(isGameDataBehind(db, null)).resolves.toBe(false);
  });

  it("works offline once the device is set up", async () => {
    const db = await setUpDevice();

    await expect(
      prepareDevice(
        db,
        sources({
          fetchSchemaHash: () => Promise.resolve(null),
          fetchVersions: () => Promise.resolve(null),
        }),
      ),
    ).resolves.toBeNull();
  });

  it("looks at every table before the screens open", async () => {
    const db = await setUpDevice();
    const { rows } = await db.query(
      `SELECT n.nspname || '.' || c.relname AS name FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE c.relkind = 'r' AND c.reltuples < 0
         AND n.nspname IN ('device', 'gameplay', 'planning', 'public', 'reference', 'tracking')`,
    );

    expect(rows).toEqual([]);
    await expect(readKnownRowCount(db, "reference.generations")).resolves.toBe(
      1,
    );
  });

  it("looks at a table it never did, offline too", async () => {
    const db = await setUpDevice();

    await db.exec("CREATE TABLE gameplay.added_later (id int)");
    await prepareDevice(
      db,
      sources({
        fetchSchemaHash: () => Promise.resolve(null),
        fetchVersions: () => Promise.resolve(null),
      }),
    );

    await expect(readKnownRowCount(db, "gameplay.added_later")).resolves.toBe(
      0,
    );
  });

  it("says a new device needs the internet once", async () => {
    const db = await newDevice();

    await expect(
      problemOf(
        prepareDevice(
          db,
          sources({ fetchSchemaHash: () => Promise.resolve(null) }),
        ),
      ),
    ).resolves.toBe("offline");
  });

  it("runs the device updates on a device with an older schema", async () => {
    const db = await setUpDevice();
    const steps: PrepareStep["step"][] = [];

    await db.query("UPDATE device.installs SET schema_hash = 'older'");
    await prepareDevice(
      db,
      sources({
        fetchUpdates: () =>
          Promise.resolve([
            {
              name: "0001-add-tag-colour.sql",
              sql: "ALTER TABLE public.tags ADD COLUMN colour text;",
            },
          ]),
      }),
      (item) => steps.push(item.step),
    );

    const { rows } = await db.query("SELECT schema_hash FROM device.installs");

    expect(rows).toEqual([{ schema_hash: schemaHash }]);
    expect(steps).toContain("updating");
  });

  it("runs a device update once when several tabs open together", async () => {
    const db = await setUpDevice();
    const saveCopy = vi.fn(() => Promise.resolve());

    vi.stubGlobal("navigator", { locks: createLocks() });
    await db.query("UPDATE device.installs SET schema_hash = 'older'");

    const open = () =>
      prepareDevice(
        db,
        sources({
          fetchUpdates: () =>
            Promise.resolve([
              {
                name: "0001-add-tag-colour.sql",
                sql: "ALTER TABLE public.tags ADD COLUMN colour text;",
              },
            ]),
          saveCopy,
        }),
      );

    await expect(Promise.all([open(), open(), open()])).resolves.toEqual([
      versions,
      versions,
      versions,
    ]);
    expect(saveCopy).toHaveBeenCalledTimes(1);
  });

  it("asks for a fresh start when the schema changed with no update", async () => {
    const db = await setUpDevice();

    await db.query("UPDATE device.installs SET schema_hash = 'older'");

    await expect(
      problemOf(
        prepareDevice(
          db,
          sources({
            fetchUpdates: () => Promise.resolve(readDeviceUpdateFiles()),
          }),
        ),
      ),
    ).resolves.toBe("needs-fresh-start");
  });

  it("never asks an older app to start fresh on a device a newer one updated", async () => {
    const db = await setUpDevice();

    await db.query("UPDATE device.installs SET schema_hash = 'newer'");
    await db.query(
      "INSERT INTO device.updates (name) VALUES ('9999-from-a-newer-app.sql')",
    );

    await expect(
      problemOf(
        prepareDevice(
          db,
          sources({
            fetchUpdates: () => Promise.resolve(readDeviceUpdateFiles()),
          }),
        ),
      ),
    ).resolves.toBe("app-outdated");
  });

  it("reports a failed update, with the data left as it was", async () => {
    const db = await setUpDevice();

    await db.query("UPDATE device.installs SET schema_hash = 'older'");

    await expect(
      problemOf(
        prepareDevice(
          db,
          sources({
            fetchUpdates: () =>
              Promise.resolve([
                { name: "0001-broken.sql", sql: "ALTER TABLE nope ADD x int;" },
              ]),
          }),
        ),
      ),
    ).resolves.toBe("update-failed");

    const { rows } = await db.query("SELECT schema_hash FROM device.installs");

    expect(rows).toEqual([{ schema_hash: "older" }]);
  });
});

describe("isStorageFullError", () => {
  it("recognises the browsers' quota errors", () => {
    expect(
      isStorageFullError(new DOMException("x", "QuotaExceededError")),
    ).toBe(true);
    expect(isStorageFullError(new Error("Something else"))).toBe(false);
  });
});

describe("describeGameDataUpdateFailure", () => {
  it("says what to do in a few words", () => {
    expect(
      describeGameDataUpdateFailure(
        new GameDataDownloadError("The game data didn't download."),
      ),
    ).toBe("Check your connection.");
    expect(
      describeGameDataUpdateFailure(new TypeError("Failed to fetch")),
    ).toBe("Check your connection.");
    expect(
      describeGameDataUpdateFailure(
        new DOMException("Signal timed out", "TimeoutError"),
      ),
    ).toBe("Check your connection.");
    expect(
      describeGameDataUpdateFailure(
        new GameDataRefusedError(["reference.pokemon 25"]),
      ),
    ).toBe("This update leaves out something your Plays use.");
    expect(describeGameDataUpdateFailure(new GameDataNeedsReloadError())).toBe(
      "Reload Voydex to get it.",
    );
    expect(
      describeGameDataUpdateFailure(
        new DOMException("Quota exceeded", "QuotaExceededError"),
      ),
    ).toBe("This device is out of room.");
  });

  it("says offline before anything else", () => {
    expect(
      describeGameDataUpdateFailure(new TypeError("Failed to fetch"), {
        online: false,
      }),
    ).toBe("You're offline.");
  });

  it("never repeats Try again, and keeps database detail off the screen", () => {
    for (const error of [
      toLocalDbError(new Error('relation "reference.x" does not exist')),
      new LocalDbError(
        "The game data on this device kept changing in another tab. Try again.",
      ),
      "nope",
    ]) {
      expect(describeGameDataUpdateFailure(error)).toBe(
        "The update didn't finish.",
      );
    }
  });
});
