import { PGliteWorker } from "@electric-sql/pglite/worker";

import type { LocalDb } from "@/platform/local-db/local-db";
import { connectWorkerQueries } from "@/platform/local-db/worker-queries";

/* The IndexedDB database PGlite keeps the device data in ("/pglite/voydex"). */
const dataDir = "idb://voydex";
const indexedDbName = "/pglite/voydex";

export type LocalDbHandle = {
  db: PGliteWorker;
  /* The database the app reads and saves through (`connectWorkerQueries`). */
  localDb: LocalDb;
  /* Closes the database and ends its worker, letting go of IndexedDB. */
  stop: () => Promise<void>;
};

export type StartLocalDbOptions = {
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
export const startLocalDb = async ({
  relaxedDurability = false,
  restoreFrom,
}: StartLocalDbOptions = {}): Promise<LocalDbHandle> => {
  const worker = new Worker(new URL("./local-db-worker.ts", import.meta.url), {
    type: "module",
  });

  const withWorkerQueries = connectWorkerQueries(worker);

  try {
    const db = await PGliteWorker.create(worker, {
      dataDir,
      loadDataDir: restoreFrom,
      relaxedDurability,
    });

    return {
      db,
      localDb: withWorkerQueries(db),
      stop: async () => {
        await db.close().catch(() => undefined);
        worker.terminate();
      },
    };
  } catch (error) {
    worker.terminate();
    throw error;
  }
};

/*
 * Whether this device holds no Voydex data at all: a first visit. Asked
 * before the database starts, which makes it. A browser that can't say
 * counts as not new.
 */
export const isDeviceNew = async () => {
  try {
    const databases = await indexedDB.databases();

    return !databases.some(({ name }) => name === indexedDbName);
  } catch {
    return false;
  }
};

/*
 * Deletes every Voydex row on this device. The database must be closed
 * first; the caller confirms with the user.
 */
export const deleteLocalDb = () =>
  new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(indexedDbName);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    request.onblocked = () =>
      reject(new Error("Close Voydex in your other tabs first."));
  });
