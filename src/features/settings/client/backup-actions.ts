"use client";

import { addBackup, type AddedCounts } from "@/platform/local-db/add-backup";
import {
  deleteDeviceData,
  withBackupsPaused,
} from "@/platform/local-db/account-runner";
import {
  BackupFileError,
  readBackupFile,
  type BackupFile,
} from "@/platform/local-db/backup-file";
import {
  makeBackupFile,
  recordBackup,
  restoreBackup,
} from "@/platform/local-db/backups";
import { ensureVersionGroupsData } from "@/platform/local-db/game-downloads";
import { LocalDbError, type LocalDb } from "@/platform/local-db/local-db";
import { notifyLocalSave } from "@/platform/local-db/local-db-context";
import { offerFile } from "@/platform/local-db/offer-file";

/*
 * Settings' Export, Import and Delete your data: save every row of yours as
 * a file, bring one in (in place of this device's data or added to it), and
 * delete them all.
 */

export type BackupResult =
  { message: string; status: "error" } | { status: "success" };

const toMessage = (error: unknown, fallback: string) =>
  error instanceof BackupFileError || error instanceof LocalDbError
    ? error.message
    : fallback;

export const saveBackupFile = async (db: LocalDb): Promise<BackupResult> => {
  try {
    const savedAt = new Date();
    const { bytes, fileName } = await makeBackupFile(db, savedAt);

    offerFile(bytes, fileName);
    await recordBackup(db, "file", savedAt.toISOString());
    notifyLocalSave();

    return { status: "success" };
  } catch (error) {
    return {
      message: toMessage(error, "The backup didn't save. Try again."),
      status: "error",
    };
  }
};

export type OpenedBackup =
  | { backup: BackupFile; status: "ready" }
  | { message: string; status: "error" };

/* Reads a picked file; a file that isn't a usable backup says why. */
export const openBackupFile = async (file: File): Promise<OpenedBackup> => {
  try {
    return {
      backup: await readBackupFile(new Uint8Array(await file.arrayBuffer())),
      status: "ready",
    };
  } catch (error) {
    return {
      message: toMessage(error, "That file couldn't be read. Try again."),
      status: "error",
    };
  }
};

export const restoreBackupFile = async (
  db: LocalDb,
  backup: BackupFile,
): Promise<BackupResult> => {
  try {
    /* No account backup runs while the file goes in; one runs after. */
    await withBackupsPaused(() =>
      restoreBackup(db, backup, { ensureGames: ensureVersionGroupsData }),
    );
    notifyLocalSave();

    return { status: "success" };
  } catch (error) {
    return {
      message: toMessage(
        error,
        "The backup didn't restore, so nothing changed. Try again.",
      ),
      status: "error",
    };
  }
};

export type AddResult =
  | { counts: AddedCounts; status: "success" }
  | { message: string; status: "error" };

/* Adds a file's Plays and Plans to this device's, as copies. */
export const addBackupFile = async (
  db: LocalDb,
  backup: BackupFile,
): Promise<AddResult> => {
  try {
    const counts = await withBackupsPaused(() =>
      addBackup(db, backup, { ensureGames: ensureVersionGroupsData }),
    );

    notifyLocalSave();

    return { counts, status: "success" };
  } catch (error) {
    return {
      message: toMessage(
        error,
        "The file's Plays weren't added, so nothing changed. Try again.",
      ),
      status: "error",
    };
  }
};

/* Deletes everything you saved on this device; without an account only. */
export const deleteYourData = async (): Promise<BackupResult> => {
  try {
    await deleteDeviceData();

    return { status: "success" };
  } catch (error) {
    return {
      message: toMessage(error, "Your data wasn't all deleted. Try again."),
      status: "error",
    };
  }
};
