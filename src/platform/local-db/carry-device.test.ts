import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  startCarriedDevice,
  type OlderDeviceStore,
} from "@/platform/local-db/carry-device";
import { runQuery } from "@/platform/local-db/local-db";
import {
  createOlderTestDb,
  createTestDb,
  createTestDevice,
} from "@/platform/local-db/local-db-test-support";
import {
  DeviceProblemError,
  type PrepareStep,
} from "@/platform/local-db/prepare-device";
import {
  hashDeviceSchemaSql,
  readDeviceSchemaSql,
} from "../../../scripts/database/device-schema.mjs";

const schemaSql = readDeviceSchemaSql();
const schema = { hash: hashDeviceSchemaSql(schemaSql), sql: schemaSql };

/*
 * The browser's storage, in memory: a database stays open between visits,
 * so `stop` only counts, and `remove` lets it go.
 */
const createStore = (make: () => Promise<PGlite>, kept?: PGlite) => {
  let db = kept ?? null;

  return {
    exists: vi.fn(async () => db !== null),
    remove: vi.fn(async () => {
      await db?.close();
      db = null;
    }),
    start: vi.fn(async () => {
      db ??= await make();

      return { db, localDb: db, stop: async () => undefined };
    }),
  };
};

/* The browser's locks, which not every Node has: one caller at a time. */
const createLocks = () => {
  let last: Promise<unknown> = Promise.resolve();

  return {
    request: (_name: string, run: () => Promise<unknown>) => {
      const turn = last.then(run);

      last = turn.catch(() => undefined);

      return turn;
    },
  };
};

const readName = async (db: Parameters<typeof runQuery>[0]) => {
  const [row] = await runQuery<{ name: string | null }>(
    db,
    "SELECT display_name AS name FROM public.profiles",
  );

  return row.name;
};

describe("startCarriedDevice", () => {
  let steps: PrepareStep[];
  let current: ReturnType<typeof createStore>;
  let older: ReturnType<typeof createStore> & {
    isInUse: ReturnType<typeof vi.fn<OlderDeviceStore["isInUse"]>>;
    prepare: ReturnType<typeof vi.fn<OlderDeviceStore["prepare"]>>;
  };
  let waitForWrites: ReturnType<typeof vi.fn<() => Promise<void>>>;

  const open = () =>
    startCarriedDevice({
      current,
      older,
      onStep: (step) => steps.push(step),
      waitForWrites,
    });

  const makeOlder = (kept?: PGlite) => ({
    ...createStore(createOlderTestDb, kept),
    isInUse: vi.fn(async () => false),
    prepare: vi.fn(async () => schema),
  });

  beforeEach(async () => {
    vi.stubGlobal("navigator", { locks: createLocks() });
    const device = await createTestDevice(createOlderTestDb);

    await device.exec("UPDATE public.profiles SET display_name = 'Red'");
    steps = [];
    current = createStore(createTestDb);
    older = makeOlder(device);
    waitForWrites = vi.fn(async () => undefined);
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    await current.remove();
    await older.remove();
  });

  it("opens with the older database's data, and keeps that one for now", async () => {
    const { localDb } = await open();

    await expect(readName(localDb)).resolves.toBe("Red");
    expect(steps).toEqual([{ step: "carrying" }]);
    expect(waitForWrites).toHaveBeenCalledOnce();
    await expect(older.exists()).resolves.toBe(true);
  });

  it("lets the older one go on the next visit, without reading it again", async () => {
    const { localDb } = await open();

    await localDb.exec("UPDATE public.profiles SET display_name = 'Blue'");
    older.start.mockClear();

    await expect(readName((await open()).localDb)).resolves.toBe("Blue");
    expect(older.start).not.toHaveBeenCalled();
    await vi.waitFor(async () => expect(await older.exists()).toBe(false));
  });

  it("carries over once when two tabs open together", async () => {
    await Promise.all([open(), open()]);

    expect(waitForWrites).toHaveBeenCalledOnce();
  });

  it("starts over after a visit cut short", async () => {
    /* The new database was made, and nothing was in it yet. */
    await current.start();

    await expect(readName((await open()).localDb)).resolves.toBe("Red");
  });

  it("says so and leaves the data as it was when it can't be written", async () => {
    waitForWrites.mockRejectedValueOnce(new Error("The write failed."));

    await expect(open()).rejects.toMatchObject({ problem: "carry-failed" });
    await expect(current.exists()).resolves.toBe(false);
    await expect(readName((await older.start()).localDb)).resolves.toBe("Red");

    /* Try again. */
    await expect(readName((await open()).localDb)).resolves.toBe("Red");
  });

  it("says so when the older database doesn't open", async () => {
    older.start.mockRejectedValueOnce(new Error("Broken."));

    await expect(open()).rejects.toMatchObject({ problem: "carry-failed" });
    expect(current.start).not.toHaveBeenCalled();
  });

  it("asks for the internet when the older library can't download", async () => {
    vi.stubGlobal("navigator", { locks: createLocks(), onLine: false });
    older.start.mockRejectedValueOnce(new Error("Failed to fetch"));

    await expect(open()).rejects.toMatchObject({ problem: "offline" });
    expect(current.start).not.toHaveBeenCalled();
  });

  it("says when the device has no room for it", async () => {
    waitForWrites.mockRejectedValueOnce(new Error("QuotaExceededError"));

    await expect(open()).rejects.toMatchObject({ problem: "storage-full" });
  });

  it("passes on why the older database couldn't be updated", async () => {
    older.prepare.mockRejectedValueOnce(
      new DeviceProblemError("needs-fresh-start", "Too old."),
    );

    await expect(open()).rejects.toMatchObject({
      problem: "needs-fresh-start",
    });
  });

  it("waits for a tab on the older version to close", async () => {
    older.isInUse.mockResolvedValueOnce(true);

    await expect(open()).rejects.toMatchObject({ problem: "other-tab" });
    expect(older.start).not.toHaveBeenCalled();
  });

  it("starts a device with nothing in the older database as a new one", async () => {
    await older.remove();
    older = makeOlder(await createOlderTestDb());

    const { localDb } = await open();

    await expect(
      runQuery(localDb, "SELECT to_regclass('device.installs') AS installs"),
    ).resolves.toEqual([{ installs: null }]);
  });

  it("never looks for the older library on a device without its data", async () => {
    await older.remove();
    await open();

    expect(older.start).not.toHaveBeenCalled();
  });
});
