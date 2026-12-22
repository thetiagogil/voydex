import {
  downloadGameDataFile,
  GameDataRefusedError,
  isGameDataOutdated,
  listInstalledGameDataFiles,
  readGameDataFile,
  readGameDataReleaseKey,
  readInstalledGameData,
  type DownloadGameDataFile,
  type GameDataVersions,
} from "@/platform/local-db/game-data";
import type { LocalDb } from "@/platform/local-db/local-db";
import { nextGameDataCacheName } from "@/platform/offline/offline-rules";

/*
 * A newer game data release, on its way in: the background downloads its
 * files here while you use the app, and the next open puts them in the
 * device database with nothing left to download (`prepare-device.ts`). Your
 * data never changes under a screen, and opening never waits for a download.
 */

const addressOf = (path: string) => `/__voydex/next-game-data/${path}`;
/* The release the device refused, so it isn't downloaded over and over. */
const refusedAddress = addressOf("refused");

const openKept = () =>
  typeof caches === "undefined"
    ? Promise.reject(new Error("This browser can't keep files for later."))
    : caches.open(nextGameDataCacheName);

const isRefused = async (kept: Cache, versions: GameDataVersions) =>
  (await (await kept.match(refusedAddress))?.text()) ===
  readGameDataReleaseKey(versions);

/* Lets go of what was kept: it went in, or the device already has it. */
export const forgetNextGameData = async () => {
  if (typeof caches !== "undefined") await caches.delete(nextGameDataCacheName);
};

/*
 * Remembers a release this device can't take (it leaves out something your
 * Plays use) and lets go of its files. Try again still asks for it.
 */
export const refuseNextGameData = async (versions: GameDataVersions) => {
  await forgetNextGameData();
  await (
    await openKept()
  ).put(refusedAddress, new Response(readGameDataReleaseKey(versions)));
};

export type KeepNextGameDataOptions = {
  /* Runs before each download, to give way to one someone waits for. */
  beforeEach?: () => Promise<void>;
  download?: DownloadGameDataFile;
  /* Checked before each download; true ends the run (gone offline). */
  shouldStop?: () => boolean;
};

/*
 * Downloads the newer release of every file on the device, checked, for the
 * next open. A run cut short keeps what it has, and the next picks up the
 * rest; files of a release that never went in are let go.
 */
export const keepNextGameData = async (
  db: LocalDb,
  versions: GameDataVersions,
  {
    beforeEach,
    download = downloadGameDataFile,
    shouldStop = () => false,
  }: KeepNextGameDataOptions = {},
): Promise<"kept" | "refused" | "stopped"> => {
  const kept = await openKept();

  if (await isRefused(kept, versions)) return "refused";

  const files = listInstalledGameDataFiles(
    await readInstalledGameData(db),
    versions,
  );
  const wanted = new Set(files.map((file) => addressOf(file.path)));

  for (const request of await kept.keys()) {
    if (!wanted.has(new URL(request.url).pathname)) await kept.delete(request);
  }

  for (const file of files) {
    const address = addressOf(file.path);

    if (await kept.match(address)) continue;

    await beforeEach?.();

    if (shouldStop()) return "stopped";

    const bytes = await download(file.path, () => undefined);

    /* Throws on a file that isn't the one the list names. */
    await readGameDataFile(bytes, file);
    await kept.put(address, new Response(bytes as BodyInit));
  }

  return "kept";
};

/*
 * How to read the release's files from the device, once every one it needs
 * is kept: null while some are still to download, or with nothing newer.
 * Throws when the device refused this release before.
 */
export const openNextGameData = async (
  db: LocalDb,
  versions: GameDataVersions,
): Promise<DownloadGameDataFile | null> => {
  const installed = await readInstalledGameData(db);

  if (!isGameDataOutdated(installed, versions)) return null;

  const kept = await openKept().catch(() => null);

  if (!kept) return null;
  if (await isRefused(kept, versions)) throw new GameDataRefusedError([]);

  const read = async (path: string) => {
    const file = await kept.match(addressOf(path));

    return file ? new Uint8Array(await file.arrayBuffer()) : null;
  };

  for (const file of listInstalledGameDataFiles(installed, versions)) {
    if (!(await kept.match(addressOf(file.path)))) return null;
  }

  return async (path, onBytes) => {
    const bytes = await read(path);

    /* Another tab put the release in meanwhile, and let the files go. */
    if (!bytes) return downloadGameDataFile(path, onBytes);

    onBytes(bytes.byteLength);

    return bytes;
  };
};
