import {
  findGameData,
  installGame,
  installGameLearnsets,
  isGameDataOutdated,
  readInstalledGameData,
  type DownloadGameDataFile,
  type GameDataVersions,
} from "@/platform/local-db/game-data";
import { runQuery, type LocalDb } from "@/platform/local-db/local-db";
import { movePageReadRevision } from "@/platform/local-db/page-reads";
import { refreshTableStats } from "@/platform/local-db/table-stats";
import { isStorageFullError } from "@/platform/local-db/prepare-device";

/*
 * The games this device should have before anyone waits for them, downloaded
 * one at a time in the background: the games of your Plays and Plans with
 * their learnsets, then every other game, then every other game's
 * learnsets, so New Play, the Team Planner and the move pickers work
 * offline for any game. Each file goes in on its own, so a run cut short
 * keeps what it finished and the next run picks up the rest. It never
 * swaps the device's game data for a newer release; that is downloaded
 * apart (`next-game-data.ts`) and goes in when the app opens, or when a game
 * someone waits for needs it.
 */

export type BackgroundDownload = {
  file: "game" | "learnsets";
  slug: string;
  /* A game no Play or Plan uses; no screen reads it yet. */
  spare?: true;
};

export type BackgroundDownloadResult = {
  done: BackgroundDownload[];
  /* Each download that failed; a failed game skips its learnsets. */
  failed: { download: BackgroundDownload; error: unknown }[];
  /*
   * "done" after the last one, "stopped" when `shouldStop` asked,
   * "storage-full" when the device has no room left, "waiting-for-update"
   * when the device is on another release than the list's.
   */
  status: "done" | "stopped" | "storage-full" | "waiting-for-update";
};

/*
 * The version groups the device should have, most wanted first: Plays you
 * have open, then Plans, then archived Plays; the most recently changed
 * first within each.
 */
const wantedVersionGroupsSql = `
SELECT version_group_id
FROM (
  SELECT version_group_id, CASE WHEN archived_at IS NULL THEN 1 ELSE 3 END AS rank, updated_at
  FROM gameplay.mainline_plays
  UNION ALL
  SELECT version_group_id, 2, updated_at
  FROM planning.mainline_team_plans
) wanted
ORDER BY rank, updated_at DESC`;

export const readWantedVersionGroups = async (db: LocalDb) =>
  (
    await runQuery<{ version_group_id: number }>(db, wantedVersionGroupsSql)
  ).map((row) => row.version_group_id);

export type BackgroundPlanOptions = {
  /* Every other game and its learnsets too (false on a metered connection). */
  everyGame?: boolean;
  /* Version groups wanted besides Plays and Plans: games opened this visit. */
  alsoWanted?: number[];
};

/*
 * What to download, in order: the missing learnsets of wanted games already
 * on the device, then each wanted game the device doesn't have, followed by
 * its learnsets, then (`everyGame`) each other game, and after all of them
 * each other game's learnsets, so every game can be picked offline as soon
 * as possible. A version group the list doesn't have is left out; New Play
 * says so when it is picked.
 */
export const planBackgroundDownloads = (
  versions: GameDataVersions,
  installed: Map<string, string>,
  wantedVersionGroupIds: number[],
  { everyGame = false }: Pick<BackgroundPlanOptions, "everyGame"> = {},
): BackgroundDownload[] => {
  const wanted = [
    ...new Set(
      wantedVersionGroupIds.flatMap(
        (versionGroupId) => findGameData(versions, versionGroupId) ?? [],
      ),
    ),
  ];
  const downloads: BackgroundDownload[] = [];

  for (const game of wanted) {
    if (installed.has(game.data.name) && !installed.has(game.learnsets.name)) {
      downloads.push({ file: "learnsets", slug: game.slug });
    }
  }

  for (const game of wanted) {
    if (installed.has(game.data.name)) continue;

    downloads.push(
      { file: "game", slug: game.slug },
      { file: "learnsets", slug: game.slug },
    );
  }

  if (everyGame) {
    const spare = versions.games.filter((game) => !wanted.includes(game));

    for (const game of spare) {
      if (installed.has(game.data.name)) continue;

      downloads.push({ file: "game", slug: game.slug, spare: true });
    }

    for (const game of spare) {
      if (installed.has(game.learnsets.name)) continue;

      downloads.push({ file: "learnsets", slug: game.slug, spare: true });
    }
  }

  return downloads;
};

/* What the device is missing now, by `versions`. */
export const readBackgroundDownloads = async (
  db: LocalDb,
  versions: GameDataVersions,
  { alsoWanted = [], everyGame }: BackgroundPlanOptions = {},
) =>
  planBackgroundDownloads(
    versions,
    await readInstalledGameData(db),
    [...(await readWantedVersionGroups(db)), ...alsoWanted],
    { everyGame },
  );

/* One download's key, to remember it failed. */
export const backgroundDownloadKey = ({ file, slug }: BackgroundDownload) =>
  `${slug}:${file}`;

export type BackgroundDownloadOptions = BackgroundPlanOptions & {
  /* Runs before each download, to give way to one someone waits for. */
  beforeEach?: () => Promise<void>;
  download?: DownloadGameDataFile;
  /* Checked before each download; true ends the run (gone offline). */
  shouldStop?: () => boolean;
  /* Downloads to leave out (ones that failed earlier in this visit). */
  skip?: (download: BackgroundDownload) => boolean;
  versions: GameDataVersions;
};

/*
 * Spare games and learnsets go in quietly: the device looks at its tables
 * again and the screens hear of them once for the games in use and once for
 * the rest, not after each file, which had every page read again 22 times
 * after a log in with 22 games.
 */
const isQuiet = ({ file, spare }: BackgroundDownload) =>
  Boolean(spare) || file === "learnsets";

export const runBackgroundDownloads = async (
  db: LocalDb,
  options: BackgroundDownloadOptions,
): Promise<BackgroundDownloadResult> => {
  const result: BackgroundDownloadResult = {
    done: [],
    failed: [],
    status: "done",
  };

  let quietFiles = 0;
  const tellScreens = async () => {
    const news = result.done.filter(isQuiet).length;

    if (news === quietFiles) return;

    quietFiles = news;
    await refreshTableStats(db, "game");
    movePageReadRevision();
  };

  try {
    return await runDownloads(db, result, options, tellScreens);
  } finally {
    await tellScreens();
  }
};

const runDownloads = async (
  db: LocalDb,
  result: BackgroundDownloadResult,
  {
    beforeEach,
    download,
    shouldStop = () => false,
    skip = () => false,
    versions,
    ...plan
  }: BackgroundDownloadOptions,
  tellScreens: () => Promise<void>,
): Promise<BackgroundDownloadResult> => {
  if (isGameDataOutdated(await readInstalledGameData(db), versions)) {
    return { ...result, status: "waiting-for-update" };
  }

  const downloads = (await readBackgroundDownloads(db, versions, plan)).filter(
    (item) => !skip(item),
  );
  const failedGames = new Set<string>();
  let inUse = true;

  for (const item of downloads) {
    if (failedGames.has(item.slug)) continue;

    /* The games in use are done: their move pickers can open now. */
    if (item.spare && inUse) {
      inUse = false;
      await tellScreens();
    }

    await beforeEach?.();

    if (shouldStop()) return { ...result, status: "stopped" };

    try {
      if (item.file === "game") {
        await installGame(
          db,
          item.slug,
          { download, versions },
          { quiet: isQuiet(item), update: false },
        );
      } else {
        await installGameLearnsets(
          db,
          item.slug,
          { download, versions },
          { quiet: isQuiet(item) },
        );
      }

      result.done.push(item);
    } catch (error) {
      result.failed.push({ download: item, error });
      failedGames.add(item.slug);

      if (isStorageFullError(error)) {
        return { ...result, status: "storage-full" };
      }

      /* Another tab moved the device on; the rest waits for the update. */
      if (isGameDataOutdated(await readInstalledGameData(db), versions)) {
        return { ...result, status: "waiting-for-update" };
      }
    }
  }

  return result;
};
