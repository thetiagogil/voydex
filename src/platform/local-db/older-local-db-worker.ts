import { PGlite } from "pglite-postgres-18";
import { worker } from "pglite-postgres-18/worker";

import { readFsBundle } from "@/platform/local-db/fs-bundle";
import { localDbOptions } from "@/platform/local-db/local-db-options";
import { answerWorkerQueries } from "@/platform/local-db/worker-queries";
import { tellingFailure } from "@/platform/local-db/worker-start";

/* Set by the build (`next.config.ts`): the older PGlite's gzipped bundle. */
declare const __OLDER_PGLITE_BUNDLE__: string;

/* The database, once this worker leads it and it has started. */
let started: (db: PGlite) => void = () => undefined;
const database = new Promise<PGlite>((resolve) => {
  started = resolve;
});

/* Its page's queries in one message each (`worker-queries.ts`). */
answerWorkerQueries(self, database);

/*
 * The older device database, off the main thread, for the one visit that
 * brings its data over (`older-local-db.ts`).
 */
void worker({
  init: (options) =>
    tellingFailure(self, async () => {
      const db = new PGlite({
        ...localDbOptions,
        dataDir: options.dataDir,
        fsBundle: await readFsBundle(__OLDER_PGLITE_BUNDLE__),
        loadDataDir: options.loadDataDir,
      });

      await db.waitReady;
      started(db);

      return db;
    }),
});
