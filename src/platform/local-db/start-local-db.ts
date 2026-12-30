import type { PGliteInterface } from "@electric-sql/pglite";
import { PGliteWorker } from "@electric-sql/pglite/worker";

import type { EngineProgress } from "@/platform/local-db/engine-download";
import { databaseExists, deleteDatabase } from "@/platform/local-db/indexed-db";
import type { LocalDb } from "@/platform/local-db/local-db";
import {
  deleteOlderLocalDb,
  hasOlderLocalDb,
} from "@/platform/local-db/older-local-db";
import { connectWorkerQueries } from "@/platform/local-db/worker-queries";
import {
  restoreQuietLimit,
  startInWorker,
  watchEngineProgress,
} from "@/platform/local-db/worker-start";

/*
 * The IndexedDB database PGlite keeps the device data in, named after its
 * Postgres. Another Postgres can't open the same files, so a PGlite with a
 * newer one gets a name of its own and carries the data over from this one
 * (`carry-device.ts`). `local-db-engine.test.ts` fails when that is due.
 */
const dataDir = "idb://voydex-pg19";
const indexedDbName = "/pglite/voydex-pg19";

export type LocalDbHandle = {
  db: LocalDb & Pick<PGliteInterface, "dumpDataDir">;
  /* The database the app reads and saves through (`connectWorkerQueries`). */
  localDb: LocalDb;
  /* Closes the database and ends its worker, letting go of IndexedDB. */
  stop: () => Promise<void>;
};

export type StartLocalDbOptions = {
  /* How far PGlite's own download is, which a new device waits for. */
  onEngineProgress?: (progress: EngineProgress) => void;
  /*
   * Relaxed durability answers a save before the data reaches IndexedDB, so
   * saves feel instant; the worker writes it right after, and
   * `waitForWrites` waits for that write.
   */
  relaxedDurability?: boolean;
  /* A copy from `dumpDataDir` to start from; the database must not exist. */
  restoreFrom?: Blob;
};

/* Starts the device database in its worker; resolves once it can be queried. */
export const startLocalDb = ({
  onEngineProgress,
  relaxedDurability = false,
  restoreFrom,
}: StartLocalDbOptions = {}): Promise<LocalDbHandle> =>
  startInWorker({
    makeWorker: () =>
      new Worker(new URL("./local-db-worker.ts", import.meta.url), {
        type: "module",
      }),
    quiet: restoreFrom ? restoreQuietLimit : undefined,
    start: async (worker, started) => {
      if (onEngineProgress) watchEngineProgress(worker, onEngineProgress);

      const withWorkerQueries = connectWorkerQueries(worker);
      const db = await started(
        PGliteWorker.create(worker, {
          dataDir,
          loadDataDir: restoreFrom,
          relaxedDurability,
        }),
      );

      await started(db.waitReady);

      return {
        db,
        localDb: withWorkerQueries(db),
        stop: async () => {
          await db.close().catch(() => undefined);
          worker.terminate();
        },
      };
    },
  });

export const hasLocalDb = () => databaseExists(indexedDbName);

/*
 * Whether this device holds no Voydex data at all: a first visit. Asked
 * before the database starts, which makes it. A browser that can't say
 * counts as not new.
 */
export const isDeviceNew = async () => {
  try {
    const [current, older] = await Promise.all([
      hasLocalDb(),
      hasOlderLocalDb(),
    ]);

    return !current && !older;
  } catch {
    return false;
  }
};

/* Deletes this database alone, closed first. */
export const deleteCurrentLocalDb = () => deleteDatabase(indexedDbName);

/*
 * Deletes every Voydex row on this device, an older database's included
 * (first, so it never comes back). The database must be closed first; the
 * caller confirms with the user.
 */
export const deleteLocalDb = async () => {
  await deleteOlderLocalDb();
  await deleteCurrentLocalDb();
};
