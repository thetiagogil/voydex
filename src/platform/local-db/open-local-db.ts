import { makeBackupFile } from "@/platform/local-db/backups";
import { startCarriedDevice } from "@/platform/local-db/carry-device";
import { saveDeviceCopy } from "@/platform/local-db/device-copy";
import { readDeviceSchema } from "@/platform/local-db/device-schema";
import { parseDeviceUpdates } from "@/platform/local-db/device-updates";
import { waitForWrites } from "@/platform/local-db/durable-writes";
import {
  downloadGameDataFile,
  fetchGameDataVersions,
  readReleaseGameDataVersions,
  type GameDataVersions,
} from "@/platform/local-db/game-data";
import { readMaybeGzippedText } from "@/platform/local-db/gzip";
import type { LocalDb } from "@/platform/local-db/local-db";
import { startNewDeviceDownloads } from "@/platform/local-db/new-device-downloads";
import { createLocalQueryClient } from "@/platform/local-db/local-query-client";
import {
  forgetNextGameData,
  openNextGameData,
  refuseNextGameData,
} from "@/platform/local-db/next-game-data";
import {
  deleteOlderLocalDb,
  hasOlderLocalDb,
  isOlderLocalDbInUse,
  startOlderLocalDb,
} from "@/platform/local-db/older-local-db";
import {
  DeviceProblemError,
  prepareDevice,
  prepareSchema,
  type PrepareStep,
} from "@/platform/local-db/prepare-device";
import {
  deleteCurrentLocalDb,
  deleteLocalDb,
  hasLocalDb,
  isDeviceNew,
  startLocalDb,
  type LocalDbHandle,
} from "@/platform/local-db/start-local-db";
import { requestPersistentStorage } from "@/platform/local-db/storage";

/*
 * The device database for this visit: started once, in its worker, with
 * relaxed durability (saves answer at once and reach IndexedDB right after;
 * the iPhone test showed normal saves take a second), and made ready by
 * `prepareDevice`. Every screen shares it.
 */

export type OpenedLocalDb = {
  db: LocalDb;
  /* The game data list this visit knows; null when there was none to read. */
  versions: GameDataVersions | null;
};

const schemaUrl = "/local-db/schema.sql.gz";
const schemaHashUrl = "/local-db/schema-hash.txt";
const updatesUrl = "/local-db/updates.json";

/* How long the small files opening asks for may take, their body included. */
const fetchLimitMs = 30_000;

const fetchOk = async (url: string) => {
  const response = await fetch(url, {
    cache: "no-cache",
    signal: AbortSignal.timeout(fetchLimitMs),
  });

  if (!response.ok) throw new Error(`${url} answered ${response.status}.`);

  return response;
};

/* The device database, and the older library's, where the browser keeps them. */
const current = {
  exists: hasLocalDb,
  remove: deleteCurrentLocalDb,
  start: (restoreFrom?: Blob) =>
    startLocalDb({
      onEngineProgress: (progress) => tellStep({ progress, step: "engine" }),
      relaxedDurability: true,
      restoreFrom,
    }),
};
const older = {
  exists: hasOlderLocalDb,
  isInUse: isOlderLocalDbInUse,
  remove: deleteOlderLocalDb,
  start: startOlderLocalDb,
};

/* The longest a phone may take to write a whole database at once. */
const carriedWriteLimitMs = 180_000;

/* A database the failed update left unreadable comes back from its copy. */
const restoreIfDamaged = async (
  handle: LocalDbHandle,
  store: typeof current | typeof older,
  copy: Blob,
) => {
  const readable = await handle.db
    .query("SELECT schema_hash FROM device.installs")
    .then(
      () => true,
      () => false,
    );

  if (readable) return handle;

  await handle.stop();
  await store.remove();

  return store.start(copy);
};

/*
 * Runs `prepare` on a started database, with a way to keep a copy of it
 * before a device update. When it fails, the database is put back if the
 * update damaged it, and stopped.
 */
const withCopy = async <Result>(
  started: LocalDbHandle,
  store: typeof current | typeof older,
  prepare: (saveCopy: () => Promise<void>) => Promise<Result>,
) => {
  let copy: Blob | null = null;

  try {
    return await prepare(async () => {
      copy = await started.db.dumpDataDir("gzip");
      await saveDeviceCopy(copy);
    });
  } catch (error) {
    const restored =
      error instanceof DeviceProblemError &&
      error.problem === "update-failed" &&
      copy
        ? await restoreIfDamaged(started, store, copy).catch(() => started)
        : started;

    await restored.stop();
    throw error;
  }
};

let handle: LocalDbHandle | null = null;
let opening: Promise<OpenedLocalDb> | null = null;
/* What this visit has opened, once it has. */
let openedNow: OpenedLocalDb | null = null;
/* The step opening is on, and who follows it. */
let currentStep: PrepareStep | null = null;
const stepListeners = new Set<(step: PrepareStep) => void>();

const tellStep = (step: PrepareStep) => {
  currentStep = step;

  for (const listener of stepListeners) listener(step);
};

const open = async (
  onStep: (step: PrepareStep) => void,
): Promise<OpenedLocalDb> => {
  void requestPersistentStorage().catch(() => false);
  /*
   * Read while the database starts. Both belong to the release on the
   * device, so only a first visit asks the network for them.
   */
  const schemaHash = fetchOk(schemaHashUrl).then(
    async (response) => (await response.text()).trim(),
    () => null,
  );
  const versions = readReleaseGameDataVersions().catch(() => null);
  /* A new device's schema and base game data, beside the database's files. */
  const early = startNewDeviceDownloads({
    download: downloadGameDataFile,
    fetchSchema: async () =>
      new Uint8Array(await (await fetchOk(schemaUrl)).arrayBuffer()),
    isNew: isDeviceNew(),
    versions,
  });
  const schemaSources = {
    fetchSchemaHash: () => schemaHash,
    fetchUpdates: async () =>
      parseDeviceUpdates(await (await fetchOk(updatesUrl)).json()),
    readSchemaSql: async () => readMaybeGzippedText(await early.fetchSchema()),
  };

  const started = await startCarriedDevice({
    current,
    older: {
      ...older,
      prepare: (olderHandle) =>
        withCopy(olderHandle, older, async (saveCopy) => {
          await prepareSchema(
            olderHandle.localDb,
            { ...schemaSources, saveCopy },
            onStep,
          );

          const hash = await schemaHash;

          if (hash === null) {
            throw new DeviceProblemError(
              "offline",
              "Voydex needs the internet to update the data on this device.",
            );
          }

          return readDeviceSchema({
            hash,
            readSql: schemaSources.readSchemaSql,
          });
        }),
    },
    onStep,
    waitForWrites: () => waitForWrites(carriedWriteLimitMs),
  });

  handle = started;

  try {
    const prepared = await withCopy(started, current, (saveCopy) =>
      prepareDevice(
        started.localDb,
        {
          ...schemaSources,
          download: early.download,
          fetchLatestVersions: () => fetchGameDataVersions().catch(() => null),
          fetchVersions: () => versions,
          nextGameData: {
            forget: forgetNextGameData,
            open: openNextGameData,
            refuse: refuseNextGameData,
          },
          saveCopy,
        },
        onStep,
      ),
    );

    return { db: started.localDb, versions: prepared };
  } catch (error) {
    handle = null;
    throw error;
  }
};

/*
 * Opens the device database once per visit; a failed open can be retried.
 * `onStep` hears how it goes, also when something else started it (the Log
 * in page).
 */
export const openLocalDb = (onStep?: (step: PrepareStep) => void) => {
  if (onStep && !openedNow) {
    stepListeners.add(onStep);

    if (currentStep) onStep(currentStep);
  }

  opening ??= open(tellStep)
    .then(
      (opened) => {
        openedNow = opened;

        return opened;
      },
      (error: unknown) => {
        opening = null;
        throw error;
      },
    )
    .finally(() => {
      currentStep = null;
      stepListeners.clear();
    });

  return opening;
};

/*
 * The database when this visit has already opened it, without waiting: a
 * gate that mounts again (you left the app for the front page and came
 * back) shows the app at once instead of its start screen. Null until then.
 */
export const readOpenedLocalDb = () => openedNow;

/*
 * Asks for the game data version list again, for a visit that may have
 * started before a release: what it downloads then comes from the list the
 * server has now. Null offline.
 */
export const refreshGameDataVersions = async () => {
  const opened = await openLocalDb();
  const versions = await fetchGameDataVersions().catch(() => null);

  if (versions) opened.versions = versions;

  return versions;
};

/*
 * Your data as a backup file, straight from the older database, for when it
 * couldn't be carried over.
 */
export const makeOlderBackupFile = async () => {
  const started = await startOlderLocalDb();

  try {
    return await makeBackupFile(started.localDb);
  } finally {
    await started.stop();
  }
};

/*
 * Deletes everything Voydex keeps on this device and opens a new, empty
 * database. Only for a device the app can't read any more; the caller
 * confirms with the user first.
 */
export const startFreshLocalDb = async (
  onStep?: (step: PrepareStep) => void,
) => {
  await opening?.catch(() => undefined);
  await handle?.stop();
  handle = null;
  opening = null;
  openedNow = null;
  await deleteLocalDb();

  return openLocalDb(onStep);
};

let queryClient: {
  client: ReturnType<typeof createLocalQueryClient>;
  db: LocalDb;
} | null = null;

/*
 * The opened device database behind the query interface the readers and
 * commands take, for the device's own queries and actions. Screens run
 * under the device gate, so it is already open when they ask.
 */
export const getLocalQueryClient = async () => {
  const { db } = await openLocalDb();

  if (queryClient?.db !== db) {
    queryClient = { client: createLocalQueryClient(db), db };
  }

  return queryClient.client;
};
