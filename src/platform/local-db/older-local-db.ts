import { databaseExists, deleteDatabase } from "@/platform/local-db/indexed-db";
import type { LocalDbHandle } from "@/platform/local-db/start-local-db";
import { connectWorkerQueries } from "@/platform/local-db/worker-queries";
import {
  restoreQuietLimit,
  startInWorker,
} from "@/platform/local-db/worker-start";

/*
 * The device database as the PGlite before this one left it (Postgres 18,
 * PGlite 0.5). A newer Postgres can't open those files, so the app brings
 * that PGlite along, under its own package name, only to read them once
 * (`carry-device.ts`). Its code loads only on a device that needs it.
 */
const olderDataDir = "idb://voydex";
const olderDbName = "/pglite/voydex";

export const hasOlderLocalDb = () => databaseExists(olderDbName);

export const deleteOlderLocalDb = () => deleteDatabase(olderDbName);

/*
 * Whether another tab has the older database open: one left on the version
 * of the app before this one. What it saved from now on would be left
 * behind. PGlite's worker holds a lock named after the database it leads.
 */
export const isOlderLocalDbInUse = async () => {
  const { held = [] } = await navigator.locks.query();

  return held.some(
    ({ name }) =>
      name?.startsWith("pglite-election-lock:") &&
      name.endsWith(`:${olderDataDir}`),
  );
};

/* Starts the older database in its worker; resolves once it can be read. */
export const startOlderLocalDb = async (
  restoreFrom?: Blob,
): Promise<LocalDbHandle> => {
  const { PGliteWorker } = await import("pglite-postgres-18/worker");

  return startInWorker({
    makeWorker: () =>
      new Worker(new URL("./older-local-db-worker.ts", import.meta.url), {
        type: "module",
      }),
    quiet: restoreFrom ? restoreQuietLimit : undefined,
    start: async (worker, started) => {
      const withWorkerQueries = connectWorkerQueries(worker);
      const db = await started(
        PGliteWorker.create(worker, {
          dataDir: olderDataDir,
          loadDataDir: restoreFrom,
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
};
