"use client";

import { waitForWrites } from "@/platform/local-db/durable-writes";
import { useSyncExternalStore } from "react";

import {
  downloadGameDataFile,
  downloadGameDataFileWithin,
  fetchGameDataVersions,
  findGameData,
  GameDataDownloadError,
  hasGameFile,
  installGame,
  installGames,
  installGameLearnsets,
  isGameDataBehind,
  readInstalledGameData,
  updateGameData,
  type DownloadGameDataFile,
  type GameDataProgress,
  type GameDataVersions,
} from "@/platform/local-db/game-data";
import {
  backgroundDownloadKey,
  readBackgroundDownloads,
  runBackgroundDownloads,
  type BackgroundDownload,
} from "@/platform/local-db/game-data-background";
import { subscribeLocalSaves } from "@/platform/local-db/local-db-context";
import type { EnsureGames } from "@/platform/local-db/device-id-changes";
import {
  LocalDbError,
  runQuery,
  type LocalDb,
} from "@/platform/local-db/local-db";
import {
  openLocalDb,
  refreshGameDataVersions,
} from "@/platform/local-db/open-local-db";
import {
  forgetNextGameData,
  keepNextGameData,
} from "@/platform/local-db/next-game-data";
import { movePageReadRevision } from "@/platform/local-db/page-reads";
import { refreshTableStats } from "@/platform/local-db/table-stats";
import {
  hasGameDataUpdateFailed,
  isStorageFullError,
  logGameDataUpdateFailure,
} from "@/platform/local-db/prepare-device";
import {
  downloadImages,
  readImageList,
  readImageProgress,
  type ImageList,
} from "@/platform/offline/offline-images";
import {
  isEverythingKept,
  type Count,
  readOfflineProgress,
  setOfflineProgress,
} from "@/platform/offline/offline-progress";

/*
 * A game's data on the device, downloaded the first time something needs
 * it: a Play's first start, the Team Planner opening on a game. Each game
 * file is named after its game's version group ("swsh") and holds its
 * expansions. While one downloads, `useGameDownload` says how far it is,
 * so whichever screen waits can show a bar. The games the device should
 * have before anyone waits, which is every game, download in the
 * background (`watchBackgroundDownloads`), always giving way to these.
 */

export type GameDownload = { name: string; progress: GameDataProgress };

let current: GameDownload | null = null;
/* Downloads someone waits for, running now. */
let waitedFor = 0;
const listeners = new Set<() => void>();

const notify = () => {
  for (const listener of listeners) listener();
};

const setCurrent = (next: GameDownload | null) => {
  current = next;
  notify();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

/*
 * Version groups a screen opened this visit (New Play, the Team Planner):
 * the background finishes their learnsets too, like a Play's.
 */
const openedThisVisit = new Set<number>();

/* The download running now, or null. */
export const useGameDownload = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );

/* Each game's learnsets as they come in; settled either way, never thrown. */
const learnsetsOnTheWay = new Map<string, Promise<unknown>>();

/*
 * Only the move pickers need learnsets, so they follow the game without
 * holding up the screen; a failure retries later. The background counts
 * them as waited for, so it doesn't fetch the same file beside them.
 */
const installLearnsetsLater = (
  db: LocalDb,
  slug: string,
  versions: GameDataVersions,
) => {
  waitedFor += 1;
  learnsetsOnTheWay.set(
    slug,
    installGameLearnsets(db, slug, { versions })
      .catch(() => undefined)
      .finally(() => {
        waitedFor -= 1;
        notify();
      }),
  );
};

/*
 * Asks for every file at once, so the next game's is there by the time the
 * one before it is in: one by one, a slow connection waits for each answer.
 */
const downloadTogether = (paths: string[]): DownloadGameDataFile => {
  const onTheWay = new Map(
    paths.map((path) => {
      const file = downloadGameDataFile(path, () => undefined);

      /* A failure counts once its game's turn comes. */
      file.catch(() => undefined);

      return [path, file];
    }),
  );

  return async (path, onBytes) => {
    const file = onTheWay.get(path);

    if (!file) return downloadGameDataFile(path, onBytes);

    /* Trying again asks anew. */
    onTheWay.delete(path);

    const bytes = await file;

    onBytes(bytes.byteLength);

    return bytes;
  };
};

/* The list's file for a game, or why there is none. */
const findGameFile = (versions: GameDataVersions, root: RootGame) => {
  const file = findGameData(versions, root.id);

  if (!file) throw new LocalDbError("Voydex has no data for this game yet.");

  return file;
};

const offlineGameMessage =
  "You're offline. Connect once to download this game.";

/*
 * Puts in the games the device lacks, all in one go; returns the ones whose
 * learnsets may still be missing. `onReady` hears of each game as its file
 * is here: putting them in is one last step for all.
 */
const installWantedGames = async (
  db: LocalDb,
  wanted: { root: RootGame; versionGroupId: number }[],
  installed: Map<string, string>,
  onReady?: (versionGroupId: number) => void,
): Promise<string[]> => {
  const onDevice = wanted.every(({ root }) => installed.has(root.slug));
  /* This visit may have started before a release: ask for the list again. */
  const versions = await refreshGameDataVersions();

  if (!versions) {
    if (onDevice) return [];

    throw new LocalDbError(offlineGameMessage);
  }

  const games = wanted.map((game) => ({
    ...game,
    file: findGameFile(versions, game.root),
  }));
  const slugs = [...new Set(games.map(({ file }) => file.slug))];
  const fetchFile = downloadTogether([
    ...new Set(
      games
        .map(({ file }) => file.data)
        .filter((entry) => installed.get(entry.name) !== entry.hash)
        .map((entry) => entry.path),
    ),
  ]);
  let name = games[0].root.name;

  try {
    await installGames(db, slugs, {
      download: async (path, onBytes) => {
        const here = games.filter(({ file }) => file.data.path === path);

        if (here.length) name = here[0].root.name;

        const bytes = await fetchFile(path, onBytes);

        for (const { versionGroupId } of here) onReady?.(versionGroupId);

        return bytes;
      },
      onProgress: (progress) => setCurrent({ name, progress }),
      versions,
    });

    return slugs;
  } catch (error) {
    /* As in `ensureVersionGroup`: games already here keep their release. */
    if (onDevice && !isStorageFullError(error)) {
      logGameDataUpdateFailure(error);

      return [];
    }

    throw error;
  } finally {
    setCurrent(null);
  }
};

/*
 * Makes sure several version groups' games are on the device, for a backup
 * whose Plays need them all. The missing ones go in together, then the
 * device looks at its tables and the screens hear of it once: doing it all
 * for each of 22 games made logging in take 19 s. Their learnsets come with
 * the background downloads, once the backup is in; on data saver, which has
 * none, they follow at once. `onReady` hears of each game on the way.
 */
export const ensureVersionGroupsData: EnsureGames = async (
  versionGroupIds,
  onReady,
) => {
  const { db, versions: known } = await openLocalDb();
  const installed = await readInstalledGameData(db);
  const slugs = new Set<string>();
  const wanted: { root: RootGame; versionGroupId: number }[] = [];

  waitedFor += 1;

  try {
    for (const versionGroupId of versionGroupIds) {
      openedThisVisit.add(versionGroupId);

      const root = await readRootGame(db, versionGroupId);
      const current = findCurrentGameData(known, installed, root);

      if (current) {
        slugs.add(current.slug);
        onReady?.(versionGroupId);
      } else {
        wanted.push({ root, versionGroupId });
      }
    }

    if (wanted.length) {
      try {
        for (const slug of await installWantedGames(
          db,
          wanted,
          installed,
          onReady,
        )) {
          slugs.add(slug);
        }
      } finally {
        /* Even a failed try may have put the shared file in. */
        await refreshTableStats(db, "game");
        movePageReadRevision();
      }
    }
  } finally {
    waitedFor -= 1;
    notify();
  }

  const { versions } = await openLocalDb();

  if (versions && savesData() && !downloadAnyway) {
    for (const slug of slugs) installLearnsetsLater(db, slug, versions);
  }
};

/*
 * Makes sure a version group's game is on the device, from the latest game
 * data release, downloading it (and the base file) when it isn't, then its
 * learnsets in the background. A device on an older release takes the new
 * one whole first. Offline, a game already on the device still opens.
 */
export const ensureVersionGroupData = async (versionGroupId: number) => {
  waitedFor += 1;
  openedThisVisit.add(versionGroupId);

  try {
    await ensureVersionGroup(versionGroupId);
  } finally {
    waitedFor -= 1;
    notify();
  }
};

/*
 * The same, and waits for its learnsets too: for checking a team's moves
 * against the game, which would find none learnable before they are in.
 */
export const ensureVersionGroupMoves = async (versionGroupId: number) => {
  await ensureVersionGroupData(versionGroupId);

  if (await readGameMovesOnDevice(versionGroupId)) return;

  const { db } = await openLocalDb();
  const root = await readRootGame(db, versionGroupId);

  await learnsetsOnTheWay.get(root.slug);

  if (!(await readGameMovesOnDevice(versionGroupId))) {
    throw new LocalDbError("This game's moves didn't download. Try again.");
  }
};

type RootGame = { id: number; name: string; slug: string };

/* The game a version group's data comes in: an expansion's is its game's. */
const readRootGame = async (db: LocalDb, versionGroupId: number) => {
  const [root] = await runQuery<RootGame>(
    db,
    `SELECT COALESCE(parent.id, groups.id) AS id,
       COALESCE(parent.name, groups.name) AS name,
       COALESCE(parent.slug, groups.slug) AS slug
     FROM reference.version_groups groups
     LEFT JOIN reference.version_groups parent ON parent.id = groups.parent_version_group_id
     WHERE groups.id = $1`,
    [versionGroupId],
  );

  if (!root) throw new LocalDbError("That game isn't one Voydex knows.");

  return root;
};

/*
 * The game's file when it is on the device from the release this visit
 * knows (nothing to fetch), else null.
 */
const findCurrentGameData = (
  known: GameDataVersions | null,
  installed: Map<string, string>,
  root: RootGame,
) => {
  const knownFile = known && findGameData(known, root.id);

  return known &&
    knownFile &&
    [known.base, knownFile.data].every(
      (entry) => installed.get(entry.name) === entry.hash,
    )
    ? knownFile
    : null;
};

const ensureVersionGroup = async (versionGroupId: number) => {
  const { db, versions: known } = await openLocalDb();
  const root = await readRootGame(db, versionGroupId);
  const installed = await readInstalledGameData(db);
  const current = findCurrentGameData(known, installed, root);

  if (known && current) {
    installLearnsetsLater(db, current.slug, known);

    return;
  }

  /* This visit may have started before a release: ask for the list again. */
  const versions = await refreshGameDataVersions();

  if (!versions) {
    if (installed.has(root.slug)) return;

    throw new LocalDbError(offlineGameMessage);
  }

  const file = findGameFile(versions, root);

  try {
    await installGame(db, file.slug, {
      onProgress: (progress) => setCurrent({ name: root.name, progress }),
      versions,
    });
    installLearnsetsLater(db, file.slug, versions);
  } catch (error) {
    /*
     * A game already on the device keeps the release it has when the new
     * one can't come in (a dropped connection, a refused release).
     */
    if (installed.has(root.slug) && !isStorageFullError(error)) {
      logGameDataUpdateFailure(error);

      return;
    }

    throw error;
  } finally {
    setCurrent(null);
  }
};

/*
 * Whether an update failed and left this device on older game data than the
 * list this visit knows. A newer release still on its way in isn't one.
 */
export const readGameDataBehind = async () => {
  if (!hasGameDataUpdateFailed()) return false;

  const { db, versions } = await openLocalDb();

  return isGameDataBehind(db, versions);
};

/*
 * Tries the game data update again, from the list the server has now. The
 * background gives way while it runs; a failure is logged and thrown, for
 * the screen to say why.
 */
export const retryGameDataUpdate = async () => {
  waitedFor += 1;

  try {
    const { db } = await openLocalDb();
    const versions = await refreshGameDataVersions();

    if (!versions) {
      throw new GameDataDownloadError(
        "The game data list didn't download. Check the connection and try again.",
      );
    }

    await updateGameData(db, { versions });
  } catch (error) {
    logGameDataUpdateFailure(error);

    throw error;
  } finally {
    waitedFor -= 1;
    notify();
  }
};

/*
 * Whether a version group's moves are on the device yet. A game comes
 * first and its learnsets follow in the background, so a move picker can
 * open before they are in (or offline, before they ever came): it says so,
 * and reads again once they are.
 */
export const readGameMovesOnDevice = async (versionGroupId: number) => {
  const { db } = await openLocalDb();

  return hasGameFile(db, versionGroupId, "learnsets");
};

/* Whether a version group's game is on the device. */
export const readVersionGroupOnDevice = async (versionGroupId: number) => {
  const { db } = await openLocalDb();

  return hasGameFile(db, versionGroupId, "game");
};

/* Why a game that isn't on the device can't be picked, offline. */
export const gameDownloadReason =
  "This game isn't on this device yet. It downloads when you're online.";

/*
 * Whether a game is on the device, by its slug ("sword"): offline, a game
 * that isn't can't be started or planned until the internet brings it.
 */
export const readGameOnDevice = async (gameSlug: string) => {
  const { db } = await openLocalDb();
  const [game] = await runQuery<{ version_group_id: number }>(
    db,
    "SELECT version_group_id FROM reference.games WHERE slug = $1",
    [gameSlug],
  );

  return game ? hasGameFile(db, game.version_group_id, "game") : false;
};

/* The same, for a game by its slug ("sword"). */
export const ensureGameData = async (gameSlug: string) => {
  const { db } = await openLocalDb();
  const [game] = await runQuery<{ version_group_id: number }>(
    db,
    "SELECT version_group_id FROM reference.games WHERE slug = $1",
    [gameSlug],
  );

  if (!game) throw new LocalDbError("That game isn't one Voydex knows.");

  await ensureVersionGroupData(game.version_group_id);
};

/* Resolves once no download someone waits for is running. */
const waitForWaitedDownloads = () =>
  new Promise<void>((resolve) => {
    const check = () => {
      if (waitedFor > 0) return;

      listeners.delete(check);
      resolve();
    };

    listeners.add(check);
    check();
  });

const backgroundDelayMs = 3000;
/* A background file that takes longer is given up, and tried next visit. */
const backgroundTimeoutMs = 120_000;
const backgroundLock = "voydex-background-game-downloads";

let backgroundTimer: ReturnType<typeof setTimeout> | undefined;
let backgroundRun: Promise<void> | null = null;
let runAgain = false;
let watchers = 0;
/*
 * Downloads that failed this visit, left out until the connection comes
 * back or the app opens anew, so a file that keeps failing isn't fetched
 * again after every save. A full device stops them all.
 */
const failedThisVisit = new Set<string>();
let deviceFull = false;

const isOnline = () => navigator.onLine;

type NetworkInformation = {
  effectiveType?: string;
  saveData?: boolean;
  type?: string;
};

/* What the browser says of the connection (Chrome); others don't say. */
const readConnection = () =>
  (navigator as Navigator & { connection?: NetworkInformation }).connection;

/* The browser's data saver: nothing downloads in the background. */
const savesData = () => readConnection()?.saveData === true;

/*
 * Mobile data or a slow connection: only the games in use download, not
 * every other one.
 */
const isMetered = () => {
  const connection = readConnection();

  return (
    connection?.type === "cellular" ||
    ["slow-2g", "2g"].includes(connection?.effectiveType ?? "")
  );
};

/*
 * Between two background files: once nothing waited for runs, and the page
 * has a quiet moment, so a screen's own reads and taps go first.
 */
const giveWay = async () => {
  await waitForWaitedDownloads();
  await new Promise<void>((resolve) => {
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback(() => resolve(), { timeout: 1000 });
    } else {
      setTimeout(resolve, 100);
    }
  });
  await waitForWaitedDownloads();
};

const notFailed = (download: BackgroundDownload) =>
  !failedThisVisit.has(backgroundDownloadKey(download));

/* Set by Download now: this visit downloads everything on mobile data too. */
let downloadAnyway = false;

/* Mobile data or data saver, unless Download now said otherwise. */
const isHoldingBack = () => !downloadAnyway && (isMetered() || savesData());

/*
 * How many games and learnsets of `versions` the device has, and how many
 * bytes of their files that is. A game on older data still works offline,
 * so it counts.
 */
const countGameFiles = async (db: LocalDb, versions: GameDataVersions) => {
  const installed = await readInstalledGameData(db);
  const count = (file: "data" | "learnsets"): Count => {
    const entries = versions.games.map((game) => game[file]);
    const kept = entries.filter((entry) => installed.has(entry.name));

    return {
      bytes: entries.reduce((sum, entry) => sum + entry.bytes, 0),
      done: kept.length,
      doneBytes: kept.reduce((sum, entry) => sum + entry.bytes, 0),
      total: entries.length,
    };
  };

  return { games: count("data"), learnsets: count("learnsets") };
};

const readGameProgress = async (db: LocalDb, versions: GameDataVersions) => {
  setOfflineProgress(await countGameFiles(db, versions));
};

/*
 * The pictures the images site lists, downloaded after the game data, on
 * Wi-Fi only (`offline-images.ts`).
 */
const runImages = async (list: ImageList | null) => {
  if (!list || !isOnline() || isHoldingBack() || deviceFull) return;

  const progress = await readImageProgress(list);

  setOfflineProgress({ images: progress });

  if (progress && progress.done >= progress.total) return;

  setOfflineProgress({ running: true });

  const result = await downloadImages(list, {
    onProgress: (images) => setOfflineProgress({ images }),
    shouldStop: () => !isOnline() || isHoldingBack(),
  }).finally(() => setOfflineProgress({ running: false }));

  if (result === "storage-full") {
    deviceFull = true;
    setOfflineProgress({ storageFull: true });
  }
};

/* None to keep: offline before the first list, or a site without one. */
const noImages: Count = { bytes: 0, done: 0, doneBytes: 0, total: 0 };

/*
 * Where the device stands by what it already knows (the visit's version
 * list, the last picture list), with no download: for the bar to show at
 * once.
 */
const countKeptNow = async (db: LocalDb, known: GameDataVersions | null) => ({
  ...(known ? await countGameFiles(db, known) : {}),
  images: await readImageProgress(await readImageList({ online: false })).catch(
    () => null,
  ),
});

/*
 * Asks for the version list when something is missing by the one this visit
 * knows, and every so often for a newer release (`listCheckMs`), so a run
 * after each save costs a few device reads. The list stays this run's own:
 * a newer release is downloaded for the next open, never put in under the
 * screens. The picture
 * list comes first, so the figure weighs the pictures from the start, and
 * the pictures follow the game data.
 */
const runBackground = async () => {
  const { db, versions: known } = await openLocalDb();

  if (known) await readGameProgress(db, known);

  const list = await readImageList({ online: isOnline() }).catch(() => null);

  setOfflineProgress({
    images: (await readImageProgress(list).catch(() => null)) ?? noImages,
  });

  await runGameData(db, known);
  await runImages(list).catch(() => undefined);

  setOfflineProgress({
    waitingForWifi:
      isOnline() && isHoldingBack() && !isEverythingKept(readOfflineProgress()),
  });
};

/* How often a visit asks whether newer game data came out. */
const listCheckMs = 30 * 60_000;
let listCheckedAt = Number.NEGATIVE_INFINITY;

const nextGameDataKey = "next-game-data";

/*
 * Downloads a newer release for the next open to put in. One that doesn't
 * download is left until the connection comes back or the app opens anew.
 */
const runNextGameData = async (db: LocalDb, versions: GameDataVersions) => {
  if (failedThisVisit.has(nextGameDataKey)) return;

  try {
    await keepNextGameData(db, versions, {
      beforeEach: giveWay,
      download: downloadGameDataFileWithin(backgroundTimeoutMs),
      shouldStop: () => !isOnline() || (savesData() && !downloadAnyway),
    });
  } catch (error) {
    failedThisVisit.add(nextGameDataKey);

    if (!isOnline()) return;

    logGameDataUpdateFailure(error);
    /* The screens read again whether to say so (`OldGameDataNotice`). */
    movePageReadRevision();
  }
};

const runGameData = async (db: LocalDb, known: GameDataVersions | null) => {
  if (!isOnline() || (savesData() && !downloadAnyway) || deviceFull) return;

  const plan = {
    alsoWanted: [...openedThisVisit],
    everyGame: !isHoldingBack(),
  };

  if (
    known &&
    Date.now() - listCheckedAt < listCheckMs &&
    !(await readBackgroundDownloads(db, known, plan)).some(notFailed)
  ) {
    return;
  }

  const versions = await fetchGameDataVersions().catch(() => null);

  if (!versions) return;

  listCheckedAt = Date.now();

  await readGameProgress(db, versions);
  setOfflineProgress({ running: true });

  const result = await runBackgroundDownloads(db, {
    ...plan,
    beforeEach: async () => {
      await readGameProgress(db, versions);
      await giveWay();
    },
    download: downloadGameDataFileWithin(backgroundTimeoutMs),
    shouldStop: () => !isOnline() || (savesData() && !downloadAnyway),
    skip: (download) => !notFailed(download),
    versions,
  }).finally(() => setOfflineProgress({ running: false }));

  await readGameProgress(db, versions);

  if (result.status === "waiting-for-update") {
    await runNextGameData(db, versions);
  } else {
    /* Up to date: once that is written, nothing kept is still wanted. */
    await waitForWrites()
      .then(forgetNextGameData)
      .catch(() => undefined);
  }

  for (const { download } of result.failed) {
    failedThisVisit.add(backgroundDownloadKey(download));
  }

  if (result.status === "storage-full") {
    deviceFull = true;
    setOfflineProgress({ storageFull: true });
  }

  if (result.done.length) {
    /*
     * Counted on the page's root once it is in IndexedDB
     * (`data-downloads-written`), so a browser test can wait for a download
     * that survives a reload; one cut short by a reload is simply fetched
     * again next time.
     */
    await waitForWrites().then(
      () => {
        const root = document.documentElement;

        root.dataset.downloadsWritten = String(
          Number(root.dataset.downloadsWritten ?? 0) + 1,
        );
      },
      () => undefined,
    );
  }
};

/*
 * Every tab shares the device, so tabs take turns; a tab whose turn comes
 * after another's run finds little left to do.
 */
const runInTurn = async () => {
  const locks = navigator.locks as LockManager | undefined;

  if (!locks) return runBackground();

  await locks.request(backgroundLock, runBackground);
};

const startBackgroundRun = () => {
  if (backgroundRun) {
    runAgain = true;
    return;
  }

  backgroundRun = runInTurn()
    /* Quiet: whatever failed is tried again later. */
    .catch(() => undefined)
    .finally(() => {
      backgroundRun = null;

      if (runAgain && watchers > 0) {
        runAgain = false;
        scheduleBackgroundDownloads();
      }
    });
};

/*
 * Downloads the games the device should have in the background, a few
 * seconds from now so the screen on the way draws first. Called again
 * before then, it waits from the new call; during a run, another run
 * follows it. Nothing runs offline or on data saver, and on mobile data
 * only the games in use download.
 */
const scheduleBackgroundDownloads = () => {
  clearTimeout(backgroundTimer);
  backgroundTimer = setTimeout(startBackgroundRun, backgroundDelayMs);
};

/*
 * Download now, from the bar's status: everything downloads this visit,
 * mobile data and data saver included.
 */
export const downloadEverythingNow = () => {
  downloadAnyway = true;
  failedThisVisit.clear();
  setOfflineProgress({ waitingForWifi: false });
  startBackgroundRun();
};

/*
 * The bar's figure as soon as the app opens, not after the first run's
 * wait. A run already going keeps its own, newer counts.
 */
const showProgressNow = async () => {
  if (backgroundRun) return;

  const { db, versions } = await openLocalDb();
  const { images, ...games } = await countKeptNow(db, versions);

  if (backgroundRun) return;

  setOfflineProgress(images ? { ...games, images } : games);
};

/* Back online, what failed is worth another try. */
const onOnline = () => {
  failedThisVisit.clear();
  scheduleBackgroundDownloads();
};

/*
 * For the device gate, once the database is open: a run now, after each
 * save (a new Play or Plan) and when the connection comes back. Returns
 * the way to stop.
 */
export const watchBackgroundDownloads = () => {
  watchers += 1;
  void showProgressNow().catch(() => undefined);
  scheduleBackgroundDownloads();

  const stopSaves = subscribeLocalSaves(scheduleBackgroundDownloads);

  window.addEventListener("online", onOnline);

  return () => {
    watchers -= 1;
    stopSaves();
    window.removeEventListener("online", onOnline);

    if (watchers === 0) {
      runAgain = false;
      clearTimeout(backgroundTimer);
    }
  };
};
