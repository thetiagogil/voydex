import {
  ensureDeviceSchema,
  readInstalledSchemaHash,
} from "@/platform/local-db/device-schema";
import {
  runDeviceUpdates,
  type DeviceUpdate,
} from "@/platform/local-db/device-updates";
import type { EngineProgress } from "@/platform/local-db/engine-download";
import {
  GameDataDownloadError,
  GameDataNeedsReloadError,
  GameDataRefusedError,
  installGameBase,
  isGameDataOutdated,
  readInstalledGameData,
  updateGameData,
  type DownloadGameDataFile,
  type GameDataProgress,
  type GameDataVersions,
} from "@/platform/local-db/game-data";
import { LocalDbError, type LocalDb } from "@/platform/local-db/local-db";
import { ensureTableStats } from "@/platform/local-db/table-stats";

/*
 * Gets a started device database ready for the screens: the app's schema
 * (installed on a new device, carried over by device updates on an older
 * one) and the base game data file. Kept apart from the browser's worker
 * and storage so it can be tested on its own.
 */

export type PrepareStep =
  /* PGlite's own files download: all a new device waits long for. */
  | { progress: EngineProgress; step: "engine" }
  | { step: "checking" }
  | { step: "updating" }
  /* The data moves to a newer database library (`carry-device.ts`). */
  | { step: "carrying" }
  | { progress: GameDataProgress; step: "base" }
  | { progress: GameDataProgress; step: "game-data" };

/* Why the device database can't be used as it is; each has its own screen. */
export type DeviceProblem =
  /* Offline on a device that has never been set up. */
  | "offline"
  /* The schema changed with no device update (before launch only). */
  | "needs-fresh-start"
  /* A newer version of the app updated this device; this one must reload. */
  | "app-outdated"
  /* A device update failed; the data was left, or put back, as it was. */
  | "update-failed"
  /* The data didn't move to the newer database library; it is as it was. */
  | "carry-failed"
  /* An older version of the app has the data open in another tab. */
  | "other-tab"
  /* The browser has no room left for the data. */
  | "storage-full";

export class DeviceProblemError extends LocalDbError {
  readonly problem: DeviceProblem;

  constructor(problem: DeviceProblem, message: string, cause?: unknown) {
    super(message, { cause });
    this.name = "DeviceProblemError";
    this.problem = problem;
  }
}

/* What bringing a device to the app's schema needs. */
export type PrepareSchemaSources = {
  /* The app's schema hash; null when it can't be fetched (offline). */
  fetchSchemaHash: () => Promise<string | null>;
  fetchUpdates: () => Promise<DeviceUpdate[]>;
  readSchemaSql: () => Promise<string>;
  /* Keeps a copy of the whole database before a device update. */
  saveCopy: () => Promise<void>;
};

export type PrepareDeviceSources = PrepareSchemaSources & {
  download?: DownloadGameDataFile;
  /* The game data list the server has now; null offline. */
  fetchLatestVersions: () => Promise<GameDataVersions | null>;
  /* The game data list the app came with; null when it can't be read. */
  fetchVersions: () => Promise<GameDataVersions | null>;
  /* A newer game data release the background downloaded (`next-game-data`). */
  nextGameData: {
    forget: () => Promise<void>;
    open: (
      db: LocalDb,
      versions: GameDataVersions,
    ) => Promise<DownloadGameDataFile | null>;
    refuse: (versions: GameDataVersions) => Promise<void>;
  };
};

/* Quota errors differ by browser; this catches the ones they share. */
export const isStorageFullError = (error: unknown) => {
  const text = [
    error instanceof Error ? error.name : "",
    error instanceof Error ? error.message : String(error),
    error instanceof Error && error.cause instanceof Error
      ? `${error.cause.name} ${error.cause.message}`
      : "",
  ].join(" ");

  return /QuotaExceeded|quota|No space left|ENOSPC/i.test(text);
};

let updateFailed = false;

/*
 * Whether an update failed this visit. A device can also be behind because
 * the new release is still downloading, which is nothing to say.
 */
export const hasGameDataUpdateFailed = () => updateFailed;

/*
 * A game data update that didn't go in leaves the device on the release it
 * has; the reason goes to the console, for whoever looks into it. A
 * warning, not an error: the app carries on, and says so on screen.
 */
export const logGameDataUpdateFailure = (error: unknown) => {
  updateFailed = true;
  console.warn(
    "The game data update failed. This device keeps the game data it has.",
    error,
  );
};

/* A fetch that never reached the server: offline, dropped or timed out. */
const isConnectionError = (error: unknown) =>
  error instanceof GameDataDownloadError ||
  error instanceof TypeError ||
  (error instanceof DOMException &&
    ["AbortError", "NetworkError", "TimeoutError"].includes(error.name));

/*
 * Why a game data update didn't go in, in a few words for a toast whose
 * title already says the game data is out of date and whose button already
 * says Try again: what to do, never a database or network detail (those go
 * to the console).
 */
export const describeGameDataUpdateFailure = (
  error: unknown,
  { online = true }: { online?: boolean } = {},
) => {
  if (!online) return "You're offline.";
  if (isStorageFullError(error)) return "This device is out of room.";

  if (error instanceof GameDataRefusedError) {
    return "This update leaves out something your Plays use.";
  }

  if (error instanceof GameDataNeedsReloadError)
    return "Reload Voydex to get it.";
  if (isConnectionError(error)) return "Check your connection.";

  return "The update didn't finish.";
};

/*
 * The app's schema on this device: installed on a new device, carried over
 * by device updates on an older one. Offline, a device that was set up keeps
 * working with what it has.
 */
export const prepareSchema = async (
  db: LocalDb,
  sources: PrepareSchemaSources,
  onStep: (step: PrepareStep) => void,
) => {
  const [appHash, installedHash] = await Promise.all([
    sources.fetchSchemaHash(),
    readInstalledSchemaHash(db),
  ]);

  if (appHash === null) {
    if (installedHash) return;

    throw new DeviceProblemError(
      "offline",
      "Voydex needs the internet once to set up on this device.",
    );
  }

  if (installedHash && installedHash !== appHash) onStep({ step: "updating" });

  const schema = await ensureDeviceSchema(db, {
    hash: appHash,
    readSql: sources.readSchemaSql,
  });

  if (schema.status !== "outdated") return;

  const result = await runDeviceUpdates(db, {
    saveCopy: sources.saveCopy,
    schemaHash: appHash,
    updates: await sources.fetchUpdates(),
  }).catch((error: unknown) => {
    throw new DeviceProblemError(
      "update-failed",
      "Voydex couldn't update the data on this device. Nothing was lost.",
      error,
    );
  });

  if (result.status === "app-outdated") {
    throw new DeviceProblemError(
      "app-outdated",
      "A newer version of Voydex updated the data on this device.",
    );
  }

  if (result.status === "no-update") {
    throw new DeviceProblemError(
      "needs-fresh-start",
      "This version of Voydex can't read the data on this device.",
    );
  }
};

/*
 * The base game data on a new device. The app opens from the release on the
 * device, whose file may be gone from the server since a newer one came out:
 * then the server's own list says which file to take. Returns the list used.
 */
const installBase = async (
  db: LocalDb,
  versions: GameDataVersions,
  sources: PrepareDeviceSources,
  onStep: (step: PrepareStep) => void,
) => {
  const install = (list: GameDataVersions) =>
    installGameBase(db, {
      download: sources.download,
      onProgress: (progress) => onStep({ progress, step: "base" }),
      versions: list,
    });

  try {
    await install(versions);

    return versions;
  } catch (error) {
    if (!(error instanceof GameDataDownloadError)) throw error;

    const latest = await sources.fetchLatestVersions();

    if (!latest || latest.base.hash === versions.base.hash) throw error;

    await install(latest);

    return latest;
  }
};

/*
 * Puts in a newer game data release the background already downloaded; with
 * nothing downloaded it leaves the device as it is, and the background
 * fetches the release for the next open. On the same release, the device
 * only follows ID changes it hasn't had. A release that can't go in leaves
 * the screens on the one the device has, and they say so
 * (`OldGameDataNotice`).
 */
const updateFromNext = async (
  db: LocalDb,
  versions: GameDataVersions,
  outdated: boolean,
  { nextGameData }: PrepareDeviceSources,
  onStep: (step: PrepareStep) => void,
) => {
  try {
    const download = outdated ? await nextGameData.open(db, versions) : null;

    if (outdated && !download) return;

    await updateGameData(db, {
      download: download ?? undefined,
      onProgress: (progress) => onStep({ progress, step: "game-data" }),
      versions,
    });

    /*
     * The files stay until the background sees the update written
     * (`game-downloads`): a reload before then loses it, and the next open
     * puts it in again from them.
     */
  } catch (error) {
    if (isStorageFullError(error)) {
      await nextGameData.forget().catch(() => undefined);
      throw error;
    }

    if (error instanceof GameDataRefusedError) {
      await nextGameData.refuse(versions).catch(() => undefined);
    }

    logGameDataUpdateFailure(error);
  }
};

/*
 * The schema, then the game data: returns the game data list (null when
 * there was none to read).
 */
const prepareSchemaAndGameData = async (
  db: LocalDb,
  sources: PrepareDeviceSources,
  onStep: (step: PrepareStep) => void,
): Promise<GameDataVersions | null> => {
  try {
    await prepareSchema(db, sources, onStep);

    const versions = await sources.fetchVersions();
    const installed = await readInstalledGameData(db);

    if (!versions) {
      if (installed.has("base")) return null;

      throw new DeviceProblemError(
        "offline",
        "Voydex needs the internet once to set up on this device.",
      );
    }

    if (!installed.has("base")) {
      return await installBase(db, versions, sources, onStep);
    }

    await updateFromNext(
      db,
      versions,
      isGameDataOutdated(installed, versions),
      sources,
      onStep,
    );

    return versions;
  } catch (error) {
    if (error instanceof DeviceProblemError) throw error;

    if (isStorageFullError(error)) {
      throw new DeviceProblemError(
        "storage-full",
        "This device is out of room for Voydex's data.",
        error,
      );
    }

    throw error;
  }
};

/*
 * One tab at a time: tabs share one database, and two opened at once would
 * both find the same update, or an empty device, and run it twice. The
 * second looks once the first is done and finds nothing left to do. A
 * browser without locks goes straight on.
 */
const inTurn = <Result>(run: () => Promise<Result>): Promise<Result> =>
  typeof navigator !== "undefined" && navigator.locks
    ? navigator.locks.request("voydex-prepare-device", run)
    : run();

/*
 * Returns the game data list (null when there was none), for New Play to
 * download games with. A table the device never looked at (a device from
 * before it did, a device update that added one) is looked at before the
 * pages read, so they don't take the slow way (`table-stats`).
 */
export const prepareDevice = async (
  db: LocalDb,
  sources: PrepareDeviceSources,
  onStep: (step: PrepareStep) => void = () => undefined,
): Promise<GameDataVersions | null> => {
  onStep({ step: "checking" });

  const versions = await inTurn(() =>
    prepareSchemaAndGameData(db, sources, onStep),
  );

  await ensureTableStats(db);

  return versions;
};
