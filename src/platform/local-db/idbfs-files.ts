import type { PGlite } from "@electric-sql/pglite";

import type { FileSource, FileStore } from "@/platform/local-db/file-writes";

/*
 * The device database's files for `createFileWriter`: in memory, where
 * Postgres works on them, and in IndexedDB, where the library (Emscripten's
 * IDBFS) reads them back when the database starts. So each copy is kept the
 * way that reader expects it: under its path in the `FILE_DATA` store, with
 * when it last changed, its mode and what it holds.
 */

type FileCopy = {
  contents?: Uint8Array;
  link?: string;
  mode: number;
  timestamp: Date;
};

const storeName = "FILE_DATA";
/* The store's index of when each file last changed. */
const timeIndex = "timestamp";

/*
 * `folder` is where the library keeps the database, which is also the name
 * of its IndexedDB database ("/pglite/voydex-pg19"). The library has opened
 * that one by the time the database starts.
 */
export const idbfsFiles = (
  { FS, IDBFS }: PGlite["Module"],
  folder: string,
): { files: FileSource<FileCopy>; store: FileStore<FileCopy> } => {
  const open = () => {
    const { dbs } = IDBFS as unknown as { dbs: Record<string, IDBDatabase> };
    const db = dbs[folder];

    if (!db) throw new Error("The device database's storage isn't open.");

    return db;
  };

  return {
    files: {
      list: () => {
        const times = new Map<string, number>();
        const folders = [folder];

        for (let at = folders.pop(); at !== undefined; at = folders.pop()) {
          for (const name of FS.readdir(at)) {
            if (name === "." || name === "..") continue;

            const path = `${at}/${name}`;
            const { mode, mtime } = FS.lstat(path);

            if (FS.isDir(mode)) folders.push(path);

            times.set(path, mtime.getTime());
          }
        }

        return times;
      },
      read: (path) => {
        const { mode, mtime: timestamp } = FS.lstat(path);

        if (FS.isDir(mode)) return { mode, timestamp };
        if (FS.isLink(mode)) {
          return { link: FS.readlink(path), mode, timestamp };
        }

        return { contents: FS.readFile(path), mode, timestamp };
      },
    },
    store: {
      list: () =>
        new Promise((resolve, reject) => {
          const times = new Map<string, number>();
          const cursor = open()
            .transaction([storeName], "readonly")
            .objectStore(storeName)
            .index(timeIndex)
            .openKeyCursor();

          cursor.onerror = () => reject(cursor.error);
          cursor.onsuccess = () => {
            const at = cursor.result;

            if (!at) {
              resolve(times);

              return;
            }

            times.set(String(at.primaryKey), (at.key as Date).getTime());
            at.continue();
          };
        }),
      write: (changed, gone, read) =>
        new Promise((resolve, reject) => {
          /* A request that fails ends the whole change: nothing is kept. */
          const change = open().transaction([storeName], "readwrite");
          const copies = change.objectStore(storeName);

          change.oncomplete = () => resolve();
          change.onabort = () =>
            reject(
              change.error ??
                new Error("The device database's files weren't kept."),
            );

          try {
            for (const path of changed) copies.put(read(path), path);
            for (const path of gone) copies.delete(path);
          } catch (error) {
            reject(error);
            change.abort();
          }
        }),
    },
  };
};
