"use client";

import {
  backupFormat,
  createBackup,
  readBackupFile,
  writeBackupFile,
} from "@/platform/local-db/backup-file";
import type { AccountBackups } from "@/platform/local-db/device-account";
import { LocalDbError } from "@/platform/local-db/local-db";
import type { BrowserSupabaseClient } from "@/platform/supabase/browser-client";

/*
 * The account's backups on Supabase: one row per file in `user_backups`,
 * the files in the account's own folder of the private `backups` bucket.
 * The newest (by the server's clock) is the one a device takes when you
 * log in; a new one goes on top of it only through `add_user_backup`, so
 * a device never saves over another's newer backup without knowing. Three
 * are kept (`splitBackups`); the server refuses a file over 5 MB and a sixth
 * backup (database/schema/07_backups), so nobody can fill the hosted project.
 */

export const backupsBucket = "backups";

/* How many backups an account keeps. */
export const keptBackups = 3;

export type BackupRow = { format: number; object_path: string };

/*
 * The data version a backup was saved with: its file format, and how many
 * ID changes its rows had followed, which only the file's name says
 * (`<time>-ids<count>-<uuid>.json.gz`; one from before names said it counts
 * as 0).
 */
const backupPath = (folder: string, savedAt: Date, idChanges: number) =>
  `${folder}/${savedAt.getTime()}-ids${idChanges}-${crypto.randomUUID()}.json.gz`;

const readIdCount = (path: string) =>
  Number(/\/\d+-ids(\d+)-[^/]+$/.exec(path)?.[1] ?? 0);

const isFromOlderVersion = (row: BackupRow, newest: BackupRow) =>
  row.format === newest.format
    ? readIdCount(row.object_path) < readIdCount(newest.object_path)
    : row.format < newest.format;

/*
 * The backups an account keeps, of `rows` newest first: the newest three,
 * or, once the app has moved your data to a newer version, the newest two
 * and the original: the last one saved before that. If the move ever turns
 * out wrong, your data as it was is still there, however many backups came
 * after.
 */
export const splitBackups = <Row extends BackupRow>(rows: Row[]) => {
  const [newest] = rows;
  const original =
    (newest && rows.find((row) => isFromOlderVersion(row, newest))) ?? null;
  const kept = new Set(
    [
      ...(original ? [original] : []),
      ...rows.filter((row) => row !== original),
    ].slice(0, keptBackups),
  );

  return {
    kept: rows.filter((row) => kept.has(row)),
    old: rows.filter((row) => !kept.has(row)),
    original,
  };
};

/* The backups bucket's file size limit. */
export const maxBackupBytes = 5 * 1024 * 1024;

/*
 * A file no backup row points to is an upload that was never recorded. It
 * is cleared once it is older than this, so another device's upload that
 * is still being recorded is left alone.
 */
const strayFileAge = 60 * 60 * 1000;

/* The account's files to delete: the backups it no longer keeps and stray files. */
export const backupFilesToRemove = (
  rows: BackupRow[],
  files: { created_at: string | null; name: string }[],
  { folder, now }: { folder: string; now: number },
) => {
  const recorded = new Set(rows.map((row) => row.object_path));
  const strays = files
    .map((file) => ({
      createdAt: Date.parse(file.created_at ?? ""),
      path: `${folder}/${file.name}`,
    }))
    .filter(
      (file) => !recorded.has(file.path) && now - file.createdAt > strayFileAge,
    )
    .map((file) => file.path);

  return [...splitBackups(rows).old.map((row) => row.object_path), ...strays];
};

/* "iPhone", "Android", "Mac" or "Windows", for the backup list. */
export const describeDevice = (userAgent: string) => {
  if (/iPhone/.test(userAgent)) return "iPhone";
  if (/iPad/.test(userAgent)) return "iPad";
  if (/Android/.test(userAgent)) return "Android";
  if (/Macintosh/.test(userAgent)) return "Mac";
  if (/Windows/.test(userAgent)) return "Windows";

  return null;
};

const failed = (what: string, cause: unknown) =>
  new LocalDbError(`The account backup didn't ${what}. It tries again soon.`, {
    cause,
  });

export const createAccountBackups = (
  supabase: BrowserSupabaseClient,
  { userId }: { userId: string },
): AccountBackups => {
  /* As last listed, so reading one of them doesn't ask for the list again. */
  let listed: Awaited<ReturnType<typeof listNewest>> = [];

  const listNewest = async () => {
    const { data, error } = await supabase
      .from("user_backups")
      .select("id, object_path, format, device_name, saved_at")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });

    if (error) throw failed("load", error);

    return data;
  };

  /*
   * Deletes the backups no longer kept, files first, and stray files. Runs
   * before an upload too, so a cleanup that failed can't leave the account
   * full.
   */
  const prune = async () => {
    const rows = await listNewest();
    const { old } = splitBackups(rows);
    const { data: files } = await supabase.storage
      .from(backupsBucket)
      .list(userId);
    const paths = backupFilesToRemove(rows, files ?? [], {
      folder: userId,
      now: Date.now(),
    });

    if (paths.length) await supabase.storage.from(backupsBucket).remove(paths);
    if (old.length) {
      await supabase
        .from("user_backups")
        .delete()
        .in(
          "id",
          old.map((row) => row.id),
        );
    }
  };

  return {
    list: async () => {
      listed = await listNewest();

      const { kept, original } = splitBackups(listed);

      return kept.map((row) => ({
        id: row.id,
        isOriginal: row === original,
        name: row.device_name,
        savedAt: row.saved_at,
      }));
    },
    read: async (id) => {
      const isWanted = (item: { id: string }) => item.id === id;
      const row = listed.find(isWanted) ?? (await listNewest()).find(isWanted);
      const { data, error } = row
        ? await supabase.storage.from(backupsBucket).download(row.object_path)
        : { data: null, error: new Error("That backup is gone.") };

      if (error || !data) throw failed("download", error);

      const backup = await readBackupFile(
        new Uint8Array(await data.arrayBuffer()),
      );

      return {
        name: row?.device_name ?? null,
        savedAt: backup.savedAt,
        snapshot: {
          changes: backup.changes,
          idChanges: backup.idChanges,
          tables: backup.tables,
        },
      };
    },
    upload: async (snapshot, parentId) => {
      const savedAt = new Date();
      const backup = createBackup(snapshot, savedAt);
      const bytes = await writeBackupFile(backup);

      if (bytes.byteLength > maxBackupBytes) {
        throw new LocalDbError(
          "Your data is too big for an account backup. Export it as a file instead.",
        );
      }

      await prune().catch(() => undefined);

      const objectPath = backupPath(userId, savedAt, snapshot.idChanges);
      const stored = await supabase.storage
        .from(backupsBucket)
        .upload(objectPath, bytes, { contentType: "application/gzip" });

      if (stored.error) throw failed("upload", stored.error);

      const { data: backupId, error } = await supabase.rpc("add_user_backup", {
        p_byte_size: bytes.byteLength,
        p_device_name: describeDevice(navigator.userAgent) ?? undefined,
        p_format: backupFormat,
        p_object_path: objectPath,
        p_parent_id: parentId ?? undefined,
        p_saved_at: backup.savedAt,
      });

      /* Another device saved first, or it failed: the file isn't kept. */
      if (error || !backupId) {
        await supabase.storage.from(backupsBucket).remove([objectPath]);

        if (error) throw failed("upload", error);

        return null;
      }

      await prune().catch(() => undefined);

      return backupId;
    },
  };
};
