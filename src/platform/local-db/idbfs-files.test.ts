import type { PGlite } from "@electric-sql/pglite";
import { describe, expect, it, vi } from "vitest";

import { idbfsFiles } from "@/platform/local-db/idbfs-files";

const folder = "/pglite/voydex-pg19";
const folderMode = 0o040777;
const fileMode = 0o100600;
const linkMode = 0o120777;

type Node =
  | { children: Record<string, Node>; time: number }
  | { bytes: number[]; time: number }
  | { target: string; time: number };

/* The database's folder in memory, the way the library's file system answers. */
const tree: Node = {
  children: {
    PG_VERSION: { bytes: [49, 57], time: 10 },
    global: {
      children: { pg_control: { bytes: [1, 2, 3], time: 30 } },
      time: 20,
    },
    pg_wal: { children: {}, time: 40 },
    current: { target: "global/pg_control", time: 50 },
  },
  time: 5,
};

const find = (path: string): Node => {
  let node: Node = tree;

  for (const name of path.slice(folder.length).split("/").filter(Boolean)) {
    if (!("children" in node)) throw new Error(`${path} isn't there.`);

    node = node.children[name]!;
  }

  return node;
};

const FS = {
  isDir: (mode: number) => mode === folderMode,
  isLink: (mode: number) => mode === linkMode,
  lstat: (path: string) => {
    const node = find(path);

    return {
      mode:
        "children" in node
          ? folderMode
          : "target" in node
            ? linkMode
            : fileMode,
      mtime: new Date(node.time),
    };
  },
  readFile: (path: string) => {
    const node = find(path);

    return new Uint8Array("bytes" in node ? node.bytes : []);
  },
  readdir: (path: string) => {
    const node = find(path);

    return [".", "..", ...Object.keys("children" in node ? node.children : {})];
  },
  readlink: (path: string) => {
    const node = find(path);

    return "target" in node ? node.target : "";
  },
};

/* An IndexedDB database that records one change and ends it when told. */
const setUp = ({ refuse = false }: { refuse?: boolean } = {}) => {
  const change = {
    abort: vi.fn(),
    error: null as Error | null,
    onabort: null as (() => void) | null,
    oncomplete: null as (() => void) | null,
  };
  const puts: [string, unknown][] = [];
  const deletes: string[] = [];
  const held: [string, number][] = [["/old", 1]];
  const copies = {
    delete: (path: string) => deletes.push(path),
    index: () => ({
      openKeyCursor: () => {
        const cursor = {
          onerror: null,
          onsuccess: null as (() => void) | null,
          result: null as unknown,
        };
        const next = (at: number) => {
          const entry = held[at];

          cursor.result = entry
            ? {
                continue: () => queueMicrotask(() => next(at + 1)),
                key: new Date(entry[1]),
                primaryKey: entry[0],
              }
            : null;
          cursor.onsuccess?.();
        };

        queueMicrotask(() => next(0));

        return cursor;
      },
    }),
    put: (copy: unknown, path: string) => {
      if (refuse) throw new Error("This file can't be copied.");

      puts.push([path, copy]);
    },
  };
  const db = {
    transaction: () => Object.assign(change, { objectStore: () => copies }),
  };

  const { files, store } = idbfsFiles(
    { FS, IDBFS: { dbs: { [folder]: db } } } as unknown as PGlite["Module"],
    folder,
  );

  return { change, deletes, files, puts, store };
};

describe("idbfsFiles", () => {
  it("lists every file and folder under the database's folder with when it changed", () => {
    const { files } = setUp();

    expect(Object.fromEntries(files.list())).toEqual({
      [`${folder}/PG_VERSION`]: 10,
      [`${folder}/current`]: 50,
      [`${folder}/global`]: 20,
      [`${folder}/global/pg_control`]: 30,
      [`${folder}/pg_wal`]: 40,
    });
  });

  it("reads a file, a folder and a link the way the library reads them back", () => {
    const { files } = setUp();

    expect(files.read(`${folder}/global/pg_control`)).toEqual({
      contents: new Uint8Array([1, 2, 3]),
      mode: fileMode,
      timestamp: new Date(30),
    });
    expect(files.read(`${folder}/pg_wal`)).toEqual({
      mode: folderMode,
      timestamp: new Date(40),
    });
    expect(files.read(`${folder}/current`)).toEqual({
      link: "global/pg_control",
      mode: linkMode,
      timestamp: new Date(50),
    });
  });

  it("lists what IndexedDB holds", async () => {
    const { store } = setUp();

    expect(Object.fromEntries(await store.list())).toEqual({ "/old": 1 });
  });

  it("hands over every changed file and every dropped one before it returns", async () => {
    const { change, deletes, files, puts, store } = setUp();
    const path = `${folder}/PG_VERSION`;
    const written = store.write([path], ["/old"], files.read);

    expect(puts).toEqual([[path, files.read(path)]]);
    expect(deletes).toEqual(["/old"]);

    change.oncomplete?.();
    await expect(written).resolves.toBeUndefined();
  });

  it("fails with IndexedDB's reason when the change isn't kept", async () => {
    const { change, files, store } = setUp();
    const written = store.write([`${folder}/PG_VERSION`], [], files.read);

    change.error = new Error("QuotaExceededError");
    change.onabort?.();

    await expect(written).rejects.toThrow("QuotaExceededError");
  });

  it("drops the whole change when a file can't be handed over", async () => {
    const { change, files, store } = setUp({ refuse: true });

    await expect(
      store.write([`${folder}/PG_VERSION`], [], files.read),
    ).rejects.toThrow("can't be copied");
    expect(change.abort).toHaveBeenCalledTimes(1);
  });
});
