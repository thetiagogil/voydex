import { IdbFs, PGlite } from "@electric-sql/pglite";
import { worker } from "@electric-sql/pglite/worker";

import {
  answerWriteRequests,
  createWriteQueue,
  spaceWrites,
} from "@/platform/local-db/durable-writes";
import {
  countEngineDownload,
  downloadEngineProgram,
  type EngineSizes,
} from "@/platform/local-db/engine-download";
import { createFileWriter } from "@/platform/local-db/file-writes";
import { readFsBundle } from "@/platform/local-db/fs-bundle";
import { idbfsFiles } from "@/platform/local-db/idbfs-files";
import { localDbOptions } from "@/platform/local-db/local-db-options";
import { answerWorkerQueries } from "@/platform/local-db/worker-queries";
import {
  tellEngineProgress,
  tellingFailure,
} from "@/platform/local-db/worker-start";

/* Set by the build (`next.config.ts`): PGlite's gzipped bundle. */
declare const __PGLITE_BUNDLE__: string;
/* And the sizes of what a new device downloads to run PGlite, as JSON. */
declare const __PGLITE_ENGINE__: string;

/*
 * Every query asks PGlite to write its changes to IndexedDB; counting the
 * asks tells the write queue whether anything changed since a write began.
 */
let queries = 0;

class CountedPGlite extends PGlite {
  override syncToFs() {
    queries += 1;

    return super.syncToFs();
  }
}

const idbPrefix = "idb://";
/* The folder the library keeps a database in; also its IndexedDB name. */
const filesRoot = "/pglite";
/* The least time between two writes nobody waits for (`spaceWrites`). */
const quietWriteGapMs = 100;

/*
 * IndexedDB storage whose writes go through one queue, so a page can wait
 * for everything saved so far to be written (`waitForWrites`), relaxed
 * durability or not. Each write keeps the files of one moment
 * (`file-writes.ts`); the library's own could keep a mix.
 */
class QueuedIdbFs extends IdbFs {
  #write: (() => Promise<void>) | null = null;

  readonly writeAll = createWriteQueue(
    () => this.#writeFiles(),
    () => queries,
  );

  #writeFiles() {
    if (!this.#write) {
      if (!this.pg) throw new Error("The device database hasn't started.");

      const { files, store } = idbfsFiles(
        this.pg.Module,
        `${filesRoot}/${this.dataDir}`,
      );

      this.#write = createFileWriter(files, store);
    }

    return this.#write();
  }

  readonly #writeQuietly = spaceWrites(this.writeAll, quietWriteGapMs);

  /* Relaxed, nothing waits for the write: the query was already answered. */
  override syncToFs(relaxedDurability = false) {
    return relaxedDurability ? this.#writeQuietly() : this.writeAll();
  }
}

/* The database, once this worker leads it and it has started. */
let started: (db: PGlite) => void = () => undefined;
const database = new Promise<PGlite>((resolve) => {
  started = resolve;
});

/* Its tab's queries in one message each (`worker-queries`). */
answerWorkerQueries(self, database);

/*
 * Runs the device database off the main thread. One tab leads and owns the
 * database; other tabs send their queries to it, so two tabs never write the
 * same IndexedDB files.
 */
void worker({
  init: (options) =>
    tellingFailure(self, async () => {
      if (!options.dataDir?.startsWith(idbPrefix)) {
        throw new Error("The device database lives in IndexedDB (idb://).");
      }

      const fs = new QueuedIdbFs(options.dataDir.slice(idbPrefix.length));
      /* PGlite's two downloads, side by side and counted for the start bar. */
      const count = countEngineDownload(
        JSON.parse(__PGLITE_ENGINE__) as EngineSizes,
        tellEngineProgress(self),
      );
      const [fsBundle, pgliteWasmModule] = await Promise.all([
        readFsBundle(__PGLITE_BUNDLE__, count.onBundleBytes),
        downloadEngineProgram(
          new URL("@electric-sql/pglite/pglite.wasm", import.meta.url),
          count.onWasmBytes,
        ),
      ]);
      /* `PGlite.create` would make a plain PGlite, so wait for it here. */
      const db = new CountedPGlite({
        ...localDbOptions,
        fs,
        fsBundle,
        pgliteWasmModule,
        /* A saved copy to start from, when restoring one. */
        loadDataDir: options.loadDataDir,
        relaxedDurability: options.relaxedDurability,
      });

      await db.waitReady;

      answerWriteRequests(fs.writeAll);
      started(db);

      return db;
    }),
});
