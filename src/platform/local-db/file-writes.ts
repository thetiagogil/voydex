/*
 * Writing the device database's files to IndexedDB. The database works on a
 * folder of files in memory, and IndexedDB keeps a copy of each, which is
 * all a reload leaves. That copy has to be the files as they were at one
 * moment: files from two moments (a newer `pg_control` beside an older log
 * file) are a database that never starts again.
 *
 * The library's own write lists the files, waits for IndexedDB to list its
 * own, and only then reads the changed ones, while the database goes on
 * working. A file renamed in between failed the write with the rest of it
 * kept, and a file changed in between was left out. Downloading the games
 * renames log files all the time, so a reload during it lost the device.
 *
 * This write knows what IndexedDB holds without asking, so it lists, reads
 * and hands over the files with no wait in between, as one change that is
 * kept whole or not at all.
 */

/* The files in memory. */
export type FileSource<Entry> = {
  /* Every file and folder by its path, with when it last changed (ms). */
  list: () => Map<string, number>;
  /* A file or folder as IndexedDB keeps it. */
  read: (path: string) => Entry;
};

/* The copies IndexedDB keeps. */
export type FileStore<Entry> = {
  /* Every path it holds, with when that copy's file last changed (ms). */
  list: () => Promise<Map<string, number>>;
  /*
   * Keeps the `changed` files and drops the `gone` ones as one change, whole
   * or not at all. It reads and copies each changed file before it returns,
   * one at a time, so a large write never holds every file twice. Resolves
   * once the change is kept.
   */
  write: (
    changed: string[],
    gone: string[],
    read: (path: string) => Entry,
  ) => Promise<void>;
};

/*
 * Returns the write: everything changed since the last one, as the files
 * are when it is called. Calls run one at a time (`createWriteQueue`).
 */
export const createFileWriter = <Entry>(
  files: FileSource<Entry>,
  store: FileStore<Entry>,
  now: () => number = Date.now,
) => {
  /* What IndexedDB holds; asked once, then kept up with each write. */
  let stored: Map<string, number> | null = null;

  return async () => {
    stored ??= await store.list();

    /* From here to `store.write` nothing waits: the files of one moment. */
    const moment = now();
    const listed = files.list();
    const changed: string[] = [];
    let newest = 0;

    for (const [path, time] of listed) {
      if (stored.get(path) === time) continue;

      changed.push(path);
      newest = Math.max(newest, time);
    }

    const gone = [...stored.keys()].filter((path) => !listed.has(path));

    if (!changed.length && !gone.length) return;

    const written = store.write(changed, gone, files.read);

    /*
     * A file is known by when it last changed, to the millisecond. One
     * changed again within this millisecond would look written, so the
     * millisecond passes before the database goes on.
     */
    if (newest === moment) {
      while (now() === moment) {
        /* Until the clock moves on. */
      }
    }

    await written;
    stored = listed;
  };
};
