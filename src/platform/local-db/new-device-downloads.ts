import type {
  DownloadGameDataFile,
  GameDataVersions,
} from "@/platform/local-db/game-data";

/*
 * What a new device downloads for sure, started beside the database's own
 * files instead of after them: the schema and the base game data. Opening
 * asks for each only once the database runs, and on a slow connection that
 * is many seconds in, with every small file then waiting its turn.
 *
 * A device that was here before starts nothing: it has both. A download
 * that failed here is asked for again the usual way, which says why.
 */
export const startNewDeviceDownloads = ({
  download,
  fetchSchema,
  isNew,
  versions,
}: {
  download: DownloadGameDataFile;
  fetchSchema: () => Promise<Uint8Array>;
  /* Asked before the database starts, which makes it. */
  isNew: Promise<boolean>;
  versions: Promise<GameDataVersions | null>;
}) => {
  const quietly = <Value>(wanted: Promise<Value>) => wanted.catch(() => null);
  const schema = quietly(isNew.then((yes) => (yes ? fetchSchema() : null)));
  const base = quietly(
    Promise.all([isNew, versions]).then(([yes, list]) =>
      yes && list
        ? {
            bytes: quietly(download(list.base.path, () => undefined)),
            path: list.base.path,
          }
        : null,
    ),
  );

  return {
    /* The base file when it was started here; any other file the usual way. */
    download: (async (path, onBytes) => {
      const early = await base;
      const bytes = early?.path === path ? await early.bytes : null;

      if (!bytes) return download(path, onBytes);

      onBytes(bytes.byteLength);

      return bytes;
    }) satisfies DownloadGameDataFile,
    fetchSchema: async () => (await schema) ?? fetchSchema(),
  };
};
