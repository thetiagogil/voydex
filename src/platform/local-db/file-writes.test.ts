import { describe, expect, it } from "vitest";

import { createFileWriter } from "@/platform/local-db/file-writes";

/*
 * A database's files in memory and a store standing in for IndexedDB: it
 * copies what it is handed at once and keeps it when the test lets it.
 */
const setUp = () => {
  const clock = { time: 100 };
  const files = new Map<string, { text: string; time: number }>();
  const kept = new Map<string, { text: string; time: number }>();
  const writes: { fail: () => void; keep: () => void }[] = [];
  let listing: Promise<void> = Promise.resolve();

  const save = (path: string, text: string) => {
    clock.time += 1;
    files.set(path, { text, time: clock.time });
  };

  const write = createFileWriter(
    {
      list: () =>
        new Map([...files].map(([path, file]) => [path, file.time] as const)),
      read: (path) => ({ ...files.get(path)! }),
    },
    {
      list: async () => {
        await listing;

        return new Map(
          [...kept].map(([path, file]) => [path, file.time] as const),
        );
      },
      write: (changed, gone, read) =>
        new Promise<void>((resolve, reject) => {
          const copies = changed.map((path) => [path, read(path)] as const);

          writes.push({
            fail: () => reject(new Error("The browser is out of room.")),
            keep: () => {
              for (const [path, file] of copies) kept.set(path, file);
              for (const path of gone) kept.delete(path);
              resolve();
            },
          });
        }),
    },
    /* Every reading is later than the last: no two things share a time. */
    () => (clock.time += 1),
  );

  return {
    files,
    /* What the store holds, as path and text. */
    held: () =>
      Object.fromEntries([...kept].map(([path, file]) => [path, file.text])),
    /* Holds the store's own list back until the returned function is called. */
    holdListing: () => {
      let release!: () => void;

      listing = new Promise<void>((resolve) => {
        release = resolve;
      });

      return release;
    },
    save,
    write,
    /* Runs a write and keeps it. */
    writeNow: async () => {
      const done = write();

      await tick();
      writes.at(-1)?.keep();
      await done;
    },
    writes,
  };
};

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("createFileWriter", () => {
  it("keeps the files of one moment when the database works on while the store answers", async () => {
    const { files, held, holdListing, save, write, writes } = setUp();

    save("pg_control", "checkpoint in log 1");
    save("log-1", "log 1");

    const release = holdListing();
    const done = write();

    /* While the store lists what it holds: a new checkpoint, a renamed log. */
    await tick();
    files.delete("log-1");
    save("log-2", "log 2");
    save("pg_control", "checkpoint in log 2");
    release();
    await tick();

    writes[0]!.keep();
    await done;

    expect(held()).toEqual({
      "log-2": "log 2",
      pg_control: "checkpoint in log 2",
    });
  });

  it("keeps what it was handed when a file changes before the store is done", async () => {
    const { held, save, write, writeNow, writes } = setUp();

    save("pg_control", "checkpoint in log 1");
    save("log-1", "log 1");

    const done = write();

    await tick();
    save("pg_control", "checkpoint in log 2");
    writes[0]!.keep();
    await done;

    expect(held()).toEqual({
      "log-1": "log 1",
      pg_control: "checkpoint in log 1",
    });

    await writeNow();

    expect(held()).toMatchObject({ pg_control: "checkpoint in log 2" });
  });

  it("writes only what changed and drops what is gone", async () => {
    const { files, held, save, write, writeNow, writes } = setUp();

    save("data", "rows");
    save("log-1", "log 1");
    await writeNow();

    files.delete("log-1");
    save("log-2", "log 2");

    const done = write();

    await tick();
    writes[1]!.keep();
    await done;

    expect(held()).toEqual({ data: "rows", "log-2": "log 2" });
    expect(writes).toHaveLength(2);

    /* Nothing changed since: the store isn't asked again. */
    await write();
    expect(writes).toHaveLength(2);
  });

  it("writes it all again after a write the store didn't keep", async () => {
    const { held, save, write, writeNow, writes } = setUp();

    save("data", "rows");

    const failed = write();

    await tick();
    writes[0]!.fail();
    await expect(failed).rejects.toThrow("out of room");
    expect(held()).toEqual({});

    await writeNow();

    expect(held()).toEqual({ data: "rows" });
  });

  it("lets the millisecond pass, so a file changed again right after is written", async () => {
    const files = new Map([["log-1", 100]]);
    const kept = new Map<string, number>();
    const clock = { asked: 0, time: 100 };
    const write = createFileWriter(
      { list: () => new Map(files), read: (path) => files.get(path)! },
      {
        list: async () => new Map<string, number>(),
        write: async (changed, _gone, read) => {
          for (const path of changed) kept.set(path, read(path));
        },
      },
      () => {
        /* A clock that moves on while it is watched. */
        clock.asked += 1;
        if (clock.asked % 3 === 0) clock.time += 1;

        return clock.time;
      },
    );

    /* Saved in the very millisecond of the write. */
    await write();
    expect(clock.time).toBe(101);

    /* So the next save gets a later time, and is written. */
    files.set("log-1", clock.time);
    await write();

    expect(kept.get("log-1")).toBe(101);
  });
});
