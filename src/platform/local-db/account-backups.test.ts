import { describe, expect, it, vi } from "vitest";

import {
  backupFilesToRemove,
  createAccountBackups,
  maxBackupBytes,
  splitBackups,
} from "@/platform/local-db/account-backups";
import type { BrowserSupabaseClient } from "@/platform/supabase/browser-client";

vi.mock("@/platform/local-db/backup-file", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/platform/local-db/backup-file")>()),
  writeBackupFile: async () => new Uint8Array(maxBackupBytes + 1),
}));

const folder = "user-1";
const now = Date.parse("2026-11-17T12:00:00Z");
const minutesAgo = (minutes: number) =>
  new Date(now - minutes * 60 * 1000).toISOString();
const row = (name: string, format = 4) => ({
  format,
  object_path: `${folder}/${name}`,
});
const names = (rows: { object_path: string }[]) =>
  rows.map((item) => item.object_path.slice(folder.length + 1));

describe("splitBackups", () => {
  it("keeps the newest three while the data version stays the same", () => {
    const { kept, old, original } = splitBackups([
      row("4-ids252-d"),
      row("3-ids252-c"),
      row("2-ids252-b"),
      row("1-ids252-a"),
    ]);

    expect(names(kept)).toEqual(["4-ids252-d", "3-ids252-c", "2-ids252-b"]);
    expect(names(old)).toEqual(["1-ids252-a"]);
    expect(original).toBeNull();
  });

  it.each([
    ["a new file format", row("1-a", 3), row("0-z", 3)],
    ["ID changes", row("1-ids245-a"), row("0-ids245-z")],
    ["a name that says no version yet", row("1-a"), row("0-z")],
  ])(
    "keeps the original after %s, however many backups come after",
    (_, original, older) => {
      const split = splitBackups([
        row("4-ids252-d"),
        row("3-ids252-c"),
        row("2-ids252-b"),
        original,
        older,
      ]);

      expect(names(split.kept)).toEqual([
        "4-ids252-d",
        "3-ids252-c",
        names([original])[0],
      ]);
      expect(names(split.old)).toEqual(["2-ids252-b", names([older])[0]]);
      expect(split.original).toBe(original);
    },
  );

  it("keeps three right after the update too", () => {
    const { kept, original } = splitBackups([
      row("4-ids252-d"),
      row("3-ids245-c"),
      row("2-ids245-b"),
      row("1-ids245-a"),
    ]);

    expect(names(kept)).toEqual(["4-ids252-d", "3-ids245-c", "2-ids245-b"]);
    expect(names(original ? [original] : [])).toEqual(["3-ids245-c"]);
  });

  it("never takes a backup from a newer version for the original", () => {
    /* A tab still on the older version saved last. */
    const { kept, original } = splitBackups([
      row("4-ids252-d"),
      row("3-ids260-c"),
      row("2-ids260-b"),
      row("1-ids260-a"),
    ]);

    expect(names(kept)).toEqual(["4-ids252-d", "3-ids260-c", "2-ids260-b"]);
    expect(original).toBeNull();
  });
});

describe("backupFilesToRemove", () => {
  it("removes the backups past the newest three", () => {
    const rows = ["d", "c", "b", "a"].map((name) => row(name));
    const files = ["a", "b", "c", "d"].map((name) => ({
      created_at: minutesAgo(5),
      name,
    }));

    expect(backupFilesToRemove(rows, files, { folder, now })).toEqual([
      "user-1/a",
    ]);
  });

  it("removes a file no backup points to once it is an hour old", () => {
    const files = [
      { created_at: minutesAgo(61), name: "stray-old" },
      { created_at: minutesAgo(5), name: "being-recorded" },
      { created_at: null, name: "no-date" },
      { created_at: minutesAgo(120), name: "kept" },
    ];

    expect(backupFilesToRemove([row("kept")], files, { folder, now })).toEqual([
      "user-1/stray-old",
    ]);
  });
});

describe("account backups read", () => {
  it("asks for the list once to list the backups and read the newest", async () => {
    const order = vi.fn();
    const query = { order };
    const rows = [
      {
        device_name: "Mac",
        format: 1,
        id: "newest",
        object_path: `${folder}/1-ids0-a.json.gz`,
        saved_at: "2026-12-01T10:00:00Z",
      },
    ];

    order.mockReturnValueOnce(query).mockResolvedValue({ data: rows });

    const from = vi.fn(() => ({ select: () => query }));
    const download = vi.fn(async () => ({ data: null, error: null }));
    const backups = createAccountBackups(
      {
        from,
        storage: { from: () => ({ download }) },
      } as unknown as BrowserSupabaseClient,
      { userId: folder },
    );
    const [newest] = await backups.list();

    await expect(backups.read(newest.id)).rejects.toThrow("didn't download");
    expect(download).toHaveBeenCalledExactlyOnceWith(rows[0].object_path);
    expect(from).toHaveBeenCalledOnce();
  });
});

describe("account backups upload", () => {
  it("refuses a backup over the bucket's limit before uploading", async () => {
    const upload = vi.fn();
    const supabase = {
      from: vi.fn(),
      rpc: vi.fn(),
      storage: { from: () => ({ upload }) },
    } as unknown as BrowserSupabaseClient;
    const backups = createAccountBackups(supabase, { userId: folder });

    await expect(
      backups.upload({ changes: [], idChanges: [], tables: {} } as never, null),
    ).rejects.toThrow("too big for an account backup");
    expect(upload).not.toHaveBeenCalled();
    expect(supabase.from).not.toHaveBeenCalled();
  });
});
