import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { BackgroundDownloadResult } from "@/platform/local-db/game-data-background";

const state = vi.hoisted(() => ({
  missing: [] as { file: "game" | "learnsets"; slug: string }[],
  saveListeners: new Set<() => void>(),
  versions: null as unknown,
}));

vi.mock("@/platform/local-db/local-db-context", () => ({
  subscribeLocalSaves: (listener: () => void) => {
    state.saveListeners.add(listener);

    return () => state.saveListeners.delete(listener);
  },
}));
vi.mock("@/platform/local-db/open-local-db", () => ({
  openLocalDb: vi.fn(async () => ({ db: {}, versions: state.versions })),
  refreshGameDataVersions: vi.fn(async () => ({ schemaHash: "refreshed" })),
}));
vi.mock("@/platform/local-db/game-data", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/platform/local-db/game-data")>()),
  downloadGameDataFileWithin: vi.fn(() => "timed download"),
  fetchGameDataVersions: vi.fn(async () => ({
    games: [],
    schemaHash: "fresh",
  })),
  installGameLearnsets: vi.fn(),
  updateGameData: vi.fn(async () => ({ status: "already-installed" })),
}));
vi.mock("@/platform/local-db/durable-writes", () => ({
  waitForWrites: vi.fn(async () => undefined),
}));
vi.mock("@/platform/local-db/next-game-data", () => ({
  forgetNextGameData: vi.fn(async () => undefined),
  keepNextGameData: vi.fn(async () => "kept"),
}));
vi.mock("@/platform/local-db/local-db", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/platform/local-db/local-db")>()),
  /* No game by that id: an ensure fails once it has read the device. */
  runQuery: vi.fn(async () => []),
}));
vi.mock("@/platform/local-db/game-data-background", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("@/platform/local-db/game-data-background")
  >()),
  readBackgroundDownloads: vi.fn(async () => state.missing),
  runBackgroundDownloads: vi.fn(
    async (): Promise<BackgroundDownloadResult> => ({
      done: [],
      failed: [],
      status: "done",
    }),
  ),
}));

const browser = {
  navigator: {
    connection: undefined as
      { effectiveType?: string; saveData?: boolean; type?: string } | undefined,
    locks: undefined as unknown,
    onLine: true,
  },
  window: new EventTarget(),
};

/*
 * The module keeps what failed for the visit, so each test loads it anew,
 * with fresh mocks.
 */
const load = async () => {
  const downloads = await import("@/platform/local-db/game-downloads");
  const gameData = await import("@/platform/local-db/game-data");
  const background = await import("@/platform/local-db/game-data-background");
  const next = await import("@/platform/local-db/next-game-data");
  const writes = await import("@/platform/local-db/durable-writes");
  const opened = await import("@/platform/local-db/open-local-db");

  return {
    ...downloads,
    fetchVersions: vi.mocked(gameData.fetchGameDataVersions),
    forgetNext: vi.mocked(next.forgetNextGameData),
    keepNext: vi.mocked(next.keepNextGameData),
    openLocalDb: vi.mocked(opened.openLocalDb),
    readMissing: vi.mocked(background.readBackgroundDownloads),
    refreshVersions: vi.mocked(opened.refreshGameDataVersions),
    run: vi.mocked(background.runBackgroundDownloads),
    update: vi.mocked(gameData.updateGameData),
    written: vi.mocked(writes.waitForWrites),
  };
};

/* The server has newer game data than the device. */
const waitingForUpdate: BackgroundDownloadResult = {
  done: [],
  failed: [],
  status: "waiting-for-update",
};

/* Lets the timers fire and every promise they start settle. */
const settle = async (ms = 3000) => {
  await vi.advanceTimersByTimeAsync(ms);
};

const save = () => {
  for (const listener of state.saveListeners) listener();
};

let stop: () => void = () => undefined;

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.useFakeTimers();
  browser.navigator.onLine = true;
  browser.navigator.connection = undefined;
  browser.navigator.locks = undefined;
  browser.window = new EventTarget();
  vi.stubGlobal("navigator", browser.navigator);
  vi.stubGlobal("window", browser.window);
  state.missing = [{ file: "game", slug: "sv" }];
  state.versions = { games: [], schemaHash: "known" };
  state.saveListeners.clear();
});

afterEach(() => {
  stop();
  stop = () => undefined;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("watchBackgroundDownloads", () => {
  it("runs once, a few seconds after the app opens, with its own fresh list", async () => {
    const { refreshVersions, run, watchBackgroundDownloads } = await load();

    stop = watchBackgroundDownloads();

    await settle(2000);
    expect(run).not.toHaveBeenCalled();

    await settle(1000);
    expect(run).toHaveBeenCalledTimes(1);
    expect(run.mock.calls[0][1]).toMatchObject({
      download: "timed download",
      versions: { schemaHash: "fresh" },
    });
    /* The visit's list is left alone: a newer release waits for its update. */
    expect(refreshVersions).not.toHaveBeenCalled();
  });

  it("counts what the device has at once, without waiting for the first run", async () => {
    const { run, watchBackgroundDownloads } = await load();
    const { readOfflineProgress } =
      await import("@/platform/offline/offline-progress");
    const { runQuery } = await import("@/platform/local-db/local-db");

    state.versions = {
      games: [
        {
          data: { bytes: 100, hash: "a", name: "sv" },
          learnsets: { bytes: 300, hash: "b", name: "sv-learnsets" },
        },
        {
          data: { bytes: 50, hash: "c", name: "swsh" },
          learnsets: { bytes: 200, hash: "d", name: "swsh-learnsets" },
        },
      ],
      schemaHash: "known",
    };
    /* A game on older data still opens offline, so it counts. */
    vi.mocked(runQuery).mockResolvedValueOnce([
      { hash: "a", name: "sv" },
      { hash: "c", name: "swsh" },
      { hash: "b", name: "sv-learnsets" },
      { hash: "old", name: "swsh-learnsets" },
    ]);
    stop = watchBackgroundDownloads();
    await settle(0);

    expect(run).not.toHaveBeenCalled();
    expect(readOfflineProgress()).toMatchObject({
      games: { bytes: 150, done: 2, doneBytes: 150, total: 2 },
      learnsets: { bytes: 500, done: 2, doneBytes: 500, total: 2 },
    });
  });

  it("waits for saves in a row to stop, then runs once", async () => {
    const { run, watchBackgroundDownloads } = await load();

    stop = watchBackgroundDownloads();

    for (let count = 0; count < 3; count += 1) {
      await settle(2000);
      save();
    }

    expect(run).not.toHaveBeenCalled();

    await settle();
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("asks for nothing when the device has every game it wants", async () => {
    const { fetchVersions, readMissing, run, watchBackgroundDownloads } =
      await load();

    state.missing = [];
    stop = watchBackgroundDownloads();

    /* Once for a newer release, then not after every save. */
    await settle();
    expect(fetchVersions).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledTimes(1);

    save();
    await settle();
    expect(readMissing).toHaveBeenCalledTimes(1);
    expect(fetchVersions).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("asks again for a newer release after half an hour", async () => {
    const { fetchVersions, watchBackgroundDownloads } = await load();

    state.missing = [];
    stop = watchBackgroundDownloads();
    await settle();

    await settle(30 * 60_000);
    save();
    await settle();
    expect(fetchVersions).toHaveBeenCalledTimes(2);
  });

  it("downloads a newer release for the next open, never under the screens", async () => {
    const { forgetNext, keepNext, run, update, watchBackgroundDownloads } =
      await load();

    run.mockResolvedValueOnce(waitingForUpdate);
    stop = watchBackgroundDownloads();
    await settle();

    expect(keepNext).toHaveBeenCalledTimes(1);
    expect(keepNext.mock.calls[0][1]).toMatchObject({ schemaHash: "fresh" });
    expect(forgetNext).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it("lets go of a release that went in only once it is written", async () => {
    const { forgetNext, watchBackgroundDownloads, written } = await load();
    let finish = () => undefined as void;

    written.mockReturnValueOnce(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    stop = watchBackgroundDownloads();
    await settle();
    expect(forgetNext).not.toHaveBeenCalled();

    finish();
    await settle(0);
    expect(forgetNext).toHaveBeenCalledTimes(1);
  });

  it("tries a newer release that didn't download once a visit", async () => {
    const { keepNext, run, watchBackgroundDownloads } = await load();
    const log = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    /* A run on opening, one after the save, one back online. */
    run
      .mockResolvedValueOnce(waitingForUpdate)
      .mockResolvedValueOnce(waitingForUpdate)
      .mockResolvedValueOnce(waitingForUpdate);
    keepNext
      .mockRejectedValueOnce(new Error("Gone."))
      .mockRejectedValueOnce(new Error("Gone."));
    stop = watchBackgroundDownloads();
    await settle();
    save();
    await settle();

    expect(keepNext).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledTimes(1);

    browser.window.dispatchEvent(new Event("online"));
    await settle();
    expect(keepNext).toHaveBeenCalledTimes(2);
    log.mockRestore();
  });

  it("asks for the list when the app opened offline", async () => {
    const { readMissing, run, watchBackgroundDownloads } = await load();

    state.versions = null;
    stop = watchBackgroundDownloads();

    await settle();
    expect(readMissing).not.toHaveBeenCalled();
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("downloads nothing offline, and runs when the connection comes back", async () => {
    const { fetchVersions, run, watchBackgroundDownloads } = await load();

    browser.navigator.onLine = false;
    stop = watchBackgroundDownloads();

    await settle();
    /* It only reads what the device has, for the bar's status. */
    expect(fetchVersions).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();

    browser.navigator.onLine = true;
    browser.window.dispatchEvent(new Event("online"));

    await settle();
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("stops the run when the connection drops", async () => {
    const { run, watchBackgroundDownloads } = await load();

    stop = watchBackgroundDownloads();
    await settle();

    const { shouldStop } = run.mock.calls[0][1];

    expect(shouldStop?.()).toBe(false);
    browser.navigator.onLine = false;
    expect(shouldStop?.()).toBe(true);
  });

  it("brings every game on a good connection, only the games in use on mobile data", async () => {
    const { run, watchBackgroundDownloads } = await load();

    stop = watchBackgroundDownloads();
    await settle();
    expect(run.mock.calls[0][1]).toMatchObject({ everyGame: true });

    for (const connection of [
      { type: "cellular" },
      { effectiveType: "2g" },
      { effectiveType: "slow-2g" },
    ]) {
      browser.navigator.connection = connection;
      save();
      await settle();
      expect(run.mock.lastCall?.[1]).toMatchObject({ everyGame: false });
    }

    browser.navigator.connection = { effectiveType: "4g", type: "wifi" };
    save();
    await settle();
    expect(run.mock.lastCall?.[1]).toMatchObject({ everyGame: true });
  });

  it("finishes the learnsets of a game a screen opened this visit", async () => {
    const { ensureVersionGroupData, run, watchBackgroundDownloads } =
      await load();

    await ensureVersionGroupData(18).catch(() => undefined);
    stop = watchBackgroundDownloads();
    await settle();

    expect(run.mock.calls[0][1]).toMatchObject({ alsoWanted: [18] });
  });

  it("stops the run when data saver is switched on", async () => {
    const { run, watchBackgroundDownloads } = await load();

    stop = watchBackgroundDownloads();
    await settle();

    const { shouldStop } = run.mock.calls[0][1];

    expect(shouldStop?.()).toBe(false);
    browser.navigator.connection = { saveData: true };
    expect(shouldStop?.()).toBe(true);
  });

  it("downloads nothing on data saver, and says it waits for Wi-Fi", async () => {
    const { fetchVersions, run, watchBackgroundDownloads } = await load();
    const { readOfflineProgress } =
      await import("@/platform/offline/offline-progress");

    /* A game the device doesn't have yet. */
    state.versions = {
      games: [
        {
          data: { bytes: 10, hash: "a", name: "sv" },
          learnsets: { bytes: 20, hash: "b", name: "sv-learnsets" },
          slug: "sv",
          versionGroupIds: [25],
        },
      ],
      schemaHash: "known",
    };
    browser.navigator.connection = { saveData: true };
    stop = watchBackgroundDownloads();

    await settle();
    expect(fetchVersions).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
    expect(readOfflineProgress().waitingForWifi).toBe(true);
  });

  it("leaves out what failed this visit until the connection comes back", async () => {
    const { fetchVersions, run, watchBackgroundDownloads } = await load();

    run.mockResolvedValueOnce({
      done: [],
      failed: [{ download: { file: "game", slug: "sv" }, error: new Error() }],
      status: "done",
    });
    stop = watchBackgroundDownloads();
    await settle();
    expect(run).toHaveBeenCalledTimes(1);

    /* Only that game is missing: nothing to ask for after a save. */
    save();
    await settle();
    expect(fetchVersions).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledTimes(1);

    /* Something else goes missing: the run leaves the failed one out. */
    state.missing = [
      { file: "game", slug: "sv" },
      { file: "learnsets", slug: "swsh" },
    ];
    save();
    await settle();
    expect(run).toHaveBeenCalledTimes(2);

    const { skip } = run.mock.calls[1][1];

    expect(skip?.({ file: "game", slug: "sv" })).toBe(true);
    expect(skip?.({ file: "learnsets", slug: "swsh" })).toBe(false);

    browser.window.dispatchEvent(new Event("online"));
    await settle();
    expect(run).toHaveBeenCalledTimes(3);
    expect(run.mock.calls[2][1].skip?.({ file: "game", slug: "sv" })).toBe(
      false,
    );
  });

  it("stops for the visit once the device is full", async () => {
    const { run, watchBackgroundDownloads } = await load();

    run.mockResolvedValueOnce({ done: [], failed: [], status: "storage-full" });
    stop = watchBackgroundDownloads();
    await settle();

    save();
    browser.window.dispatchEvent(new Event("online"));
    await settle();
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("takes turns with other tabs", async () => {
    const { run, watchBackgroundDownloads } = await load();
    const request = vi.fn(
      async (_name: string, callback: () => Promise<void>) => {
        expect(run).not.toHaveBeenCalled();
        await callback();
        expect(run).toHaveBeenCalledTimes(1);
      },
    );

    browser.navigator.locks = { request };
    stop = watchBackgroundDownloads();

    await settle();
    expect(request).toHaveBeenCalledWith(
      "voydex-background-game-downloads",
      expect.any(Function),
    );
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("runs again after a run when a save lands during it", async () => {
    const { run, watchBackgroundDownloads } = await load();
    let finish: () => void = () => undefined;

    run.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = () => resolve({ done: [], failed: [], status: "done" });
        }),
    );
    stop = watchBackgroundDownloads();

    await settle();
    expect(run).toHaveBeenCalledTimes(1);

    save();
    await settle();
    expect(run).toHaveBeenCalledTimes(1);

    finish();
    await settle();
    expect(run).toHaveBeenCalledTimes(2);
  });

  it("stops watching, a run on its way included", async () => {
    const { run, watchBackgroundDownloads } = await load();
    let finish: () => void = () => undefined;

    run.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = () => resolve({ done: [], failed: [], status: "done" });
        }),
    );
    stop = watchBackgroundDownloads();
    await settle();

    save();
    stop();
    stop = () => undefined;
    finish();
    save();
    browser.window.dispatchEvent(new Event("online"));

    await settle();
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("gives way to a game download someone waits for", async () => {
    const {
      ensureVersionGroupData,
      openLocalDb,
      run,
      watchBackgroundDownloads,
    } = await load();
    let openForEnsure: () => void = () => undefined;

    openLocalDb.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          openForEnsure = () => resolve({ db: {} as never, versions: null });
        }),
    );

    const ensuring = ensureVersionGroupData(18).catch(() => "failed");

    stop = watchBackgroundDownloads();
    await settle();

    const { beforeEach: giveWay } = run.mock.calls[0][1];
    let gaveWay = false;

    void giveWay?.().then(() => {
      gaveWay = true;
    });
    await settle(0);
    expect(gaveWay).toBe(false);

    openForEnsure();
    await expect(ensuring).resolves.toBe("failed");
    /* Then a quiet moment on the page. */
    await settle(0);
    expect(gaveWay).toBe(false);
    await settle(100);
    expect(gaveWay).toBe(true);
  });
});

describe("retryGameDataUpdate", () => {
  const logged =
    "The game data update failed. This device keeps the game data it has.";

  it("updates the device to the list the server has now", async () => {
    const { refreshVersions, retryGameDataUpdate, update } = await load();

    await retryGameDataUpdate();

    expect(refreshVersions).toHaveBeenCalledOnce();
    expect(update).toHaveBeenCalledWith(
      {},
      { versions: { schemaHash: "refreshed" } },
    );
  });

  it("logs and says why when the update fails again", async () => {
    const { retryGameDataUpdate, update } = await load();
    const failure = new Error("The game data didn't download.");
    const log = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    update.mockRejectedValueOnce(failure);

    await expect(retryGameDataUpdate()).rejects.toBe(failure);
    expect(log).toHaveBeenCalledWith(logged, failure);
    log.mockRestore();
  });

  it("says to connect first when offline", async () => {
    const { refreshVersions, retryGameDataUpdate, update } = await load();
    const log = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    refreshVersions.mockResolvedValueOnce(null);

    /* Loaded anew per test, so its class is matched by name. */
    await expect(retryGameDataUpdate()).rejects.toMatchObject({
      name: "GameDataDownloadError",
    });
    expect(update).not.toHaveBeenCalled();
    log.mockRestore();
  });

  it("holds the background downloads until it's done", async () => {
    const { retryGameDataUpdate, run, update, watchBackgroundDownloads } =
      await load();
    let finish: () => void = () => undefined;

    update.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = () => resolve({ status: "already-installed" });
        }),
    );

    const retrying = retryGameDataUpdate();

    stop = watchBackgroundDownloads();
    await settle();

    const { beforeEach: giveWay } = run.mock.calls[0][1];
    let gaveWay = false;

    void giveWay?.().then(() => {
      gaveWay = true;
    });
    await settle(0);
    expect(gaveWay).toBe(false);

    finish();
    await retrying;
    await settle(100);
    expect(gaveWay).toBe(true);
  });
});

describe("readGameDataBehind", () => {
  it("is false offline, with no list to compare against", async () => {
    const { readGameDataBehind } = await load();

    state.versions = null;

    await expect(readGameDataBehind()).resolves.toBe(false);
  });
});

describe("downloadEverythingNow", () => {
  it("brings every game on mobile data once asked", async () => {
    const { downloadEverythingNow, run, watchBackgroundDownloads } =
      await load();

    browser.navigator.connection = { type: "cellular" };
    stop = watchBackgroundDownloads();
    await settle();
    expect(run.mock.calls.at(-1)?.[1]).toMatchObject({
      everyGame: false,
    });

    downloadEverythingNow();
    await settle();
    expect(run.mock.calls.at(-1)?.[1]).toMatchObject({
      everyGame: true,
    });
  });
});

describe("ensureVersionGroupMoves", () => {
  /* Sword and Shield, whose learnsets are in once `moves` says so. */
  const openDevice = async () => {
    const downloads = await load();
    const gameData = await import("@/platform/local-db/game-data");
    const localDb = await import("@/platform/local-db/local-db");
    const device = { moves: false };
    const versions = {
      base: { hash: "a", name: "base" },
      games: [
        {
          data: { hash: "b", name: "swsh" },
          learnsets: { hash: "c", name: "swsh-learnsets" },
          slug: "swsh",
          versionGroupIds: [20],
        },
      ],
      schemaHash: "known",
    };

    state.versions = versions;
    vi.mocked(localDb.runQuery).mockImplementation((async (
      _db: unknown,
      sql: string,
    ) =>
      sql.includes("EXISTS")
        ? [{ found: device.moves }]
        : sql.includes("game_data_files")
          ? [
              { hash: "a", name: "base" },
              { hash: "b", name: "swsh" },
            ]
          : [
              { id: 20, name: "Sword / Shield", slug: "swsh" },
            ]) as unknown as typeof localDb.runQuery);

    return {
      ...downloads,
      device,
      installLearnsets: vi.mocked(gameData.installGameLearnsets),
    };
  };

  it("waits until the learnsets behind the game are in", async () => {
    const { device, ensureVersionGroupMoves, installLearnsets } =
      await openDevice();
    const learnsets = Promise.withResolvers<{ status: "already-installed" }>();
    installLearnsets.mockReturnValue(learnsets.promise as never);
    const ready = vi.fn();
    const waiting = ensureVersionGroupMoves(20).then(ready);

    await settle();
    expect(installLearnsets).toHaveBeenCalledTimes(1);
    expect(ready).not.toHaveBeenCalled();

    device.moves = true;
    learnsets.resolve({ status: "already-installed" });
    await waiting;
    expect(ready).toHaveBeenCalledTimes(1);
  });

  it("fails when they don't come, rather than find no moves", async () => {
    const { ensureVersionGroupMoves, installLearnsets } = await openDevice();
    installLearnsets.mockRejectedValue(new Error("offline"));

    await expect(ensureVersionGroupMoves(20)).rejects.toThrow(
      "This game's moves didn't download. Try again.",
    );
  });
});

describe("ensureVersionGroupsData", () => {
  const slugs = ["rb", "gs", "swsh"];

  /* A device with the shared file only; each game that goes in is kept. */
  const openDevice = async () => {
    const downloads = await load();
    const gameData = await import("@/platform/local-db/game-data");
    const localDb = await import("@/platform/local-db/local-db");
    const pageReads = await import("@/platform/local-db/page-reads");
    const stats = await import("@/platform/local-db/table-stats");
    const files = [{ hash: "a", name: "base" }];
    const versions = {
      base: { hash: "a", name: "base" },
      games: slugs.map((slug, index) => ({
        data: { hash: slug, name: slug, path: `${slug}.json.gz` },
        learnsets: { hash: "c", name: `${slug}-learnsets` },
        slug,
        versionGroupIds: [index + 1],
      })),
    };

    state.versions = versions;
    downloads.refreshVersions.mockResolvedValue(versions as never);
    vi.mocked(localDb.runQuery).mockImplementation((async (
      _db: unknown,
      sql: string,
      params: number[],
    ) => {
      if (sql.includes("game_data_files")) return files;

      const id = params[0];

      return [{ id, name: slugs[id - 1], slug: slugs[id - 1] }];
    }) as unknown as typeof localDb.runQuery);

    const install = vi
      .spyOn(gameData, "installGames")
      .mockImplementation(async (_db, games, { download }) => {
        for (const slug of games) {
          await download?.(`${slug}.json.gz`, () => undefined);
          files.push({ hash: slug, name: slug });
        }

        return { bytes: 1, files: games, rows: 1, status: "installed" };
      });
    const fetched: string[] = [];

    vi.stubGlobal(
      "fetch",
      vi.fn(async (path: string) => {
        fetched.push(path);

        return new Response("file");
      }),
    );

    return {
      ...downloads,
      fetched,
      install,
      installLearnsets: vi
        .mocked(gameData.installGameLearnsets)
        .mockResolvedValue({ status: "already-installed" }),
      look: vi.spyOn(stats, "refreshTableStats").mockResolvedValue(),
      revision: pageReads.currentPageReadRevision,
    };
  };

  it("puts every game in at once, then looks at the tables and tells the screens once", async () => {
    const device = await openDevice();
    const before = device.revision();
    const onReady = vi.fn();

    await device.ensureVersionGroupsData([1, 2, 3], onReady);

    expect(device.install.mock.calls.map(([, games]) => games)).toEqual([
      slugs,
    ]);
    expect(onReady.mock.calls).toEqual([[1], [2], [3]]);
    expect(device.look).toHaveBeenCalledExactlyOnceWith({}, "game");
    expect(device.revision() - before).toBe(1);
    expect(device.refreshVersions).toHaveBeenCalledOnce();
  });

  it("asks for every file at once, and for each only once", async () => {
    const device = await openDevice();
    let waiting = 0;

    device.install.mockImplementationOnce(async (_db, games, { download }) => {
      waiting = device.fetched.length;

      for (const slug of games) {
        await download?.(`${slug}.json.gz`, () => undefined);
      }

      return { bytes: 1, files: games, rows: 1, status: "installed" };
    });
    await device.ensureVersionGroupsData([1, 2, 3]);

    expect(waiting).toBe(3);
    expect(device.fetched).toEqual(
      slugs.map((slug) => `/game-data/${slug}.json.gz`),
    );
  });

  it("leaves the learnsets to the background, except on data saver", async () => {
    const device = await openDevice();

    await device.ensureVersionGroupsData([1, 2]);
    expect(device.installLearnsets).not.toHaveBeenCalled();

    browser.navigator.connection = { saveData: true };
    await device.ensureVersionGroupsData([1, 2]);
    expect(device.installLearnsets).toHaveBeenCalledTimes(2);
  });

  it("does nothing more for games already on the device", async () => {
    const device = await openDevice();

    await device.ensureVersionGroupsData([1, 2]);
    device.fetched.length = 0;
    device.look.mockClear();
    const before = device.revision();

    await device.ensureVersionGroupsData([1, 2]);

    expect(device.fetched).toEqual([]);
    expect(device.look).not.toHaveBeenCalled();
    expect(device.revision()).toBe(before);
  });

  it("fetches only the games the device lacks", async () => {
    const device = await openDevice();
    const onReady = vi.fn();

    await device.ensureVersionGroupsData([2]);
    device.fetched.length = 0;
    device.install.mockClear();
    await device.ensureVersionGroupsData([1, 2, 3], onReady);

    expect(device.install.mock.calls.map(([, games]) => games)).toEqual([
      ["rb", "swsh"],
    ]);
    expect(device.fetched).toEqual([
      "/game-data/rb.json.gz",
      "/game-data/swsh.json.gz",
    ]);
    expect(onReady.mock.calls).toEqual([[2], [1], [3]]);
  });

  it("tells the screens even when the games fail, as the shared file may be in", async () => {
    const device = await openDevice();
    const before = device.revision();

    device.install.mockRejectedValueOnce(new Error("offline"));

    await expect(device.ensureVersionGroupsData([1, 2, 3])).rejects.toThrow(
      "offline",
    );
    expect(device.look).toHaveBeenCalledOnce();
    expect(device.revision() - before).toBe(1);
  });
});
