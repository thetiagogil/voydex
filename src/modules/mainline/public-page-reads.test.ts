import { describe, expect, it, vi } from "vitest";

import type { LocalDb } from "@/platform/local-db/local-db";

/* Each tab's read waits until the test lets it finish, and says it ran. */
const { finish, reads, started } = vi.hoisted(() => {
  const waiting = new Map<string, () => void>();
  const ran: string[] = [];
  const read = (key: string, data: unknown = {}) => ({
    key,
    read: () => {
      ran.push(key);

      return new Promise((resolve) => {
        waiting.set(key, () => resolve(data));
      });
    },
  });

  return {
    finish: (key: string) => waiting.get(key)?.(),
    reads: { read },
    started: ran,
  };
});

vi.mock(
  "@/modules/mainline/features/home/client/home-page-query",
  async () => ({
    homePageRead: () =>
      reads.read("home:", { data: { journey: { play_id: "play-1" } } }),
  }),
);
vi.mock(
  "@/modules/mainline/features/plays/browse/client/plays-page-local-query",
  async () => ({ playsPageRead: () => reads.read("plays") }),
);
vi.mock(
  "@/modules/mainline/features/plans/planner/client/planner-page-query",
  async () => ({ plannerPageRead: () => reads.read("planner") }),
);
vi.mock("@/modules/mainline/features/stats/client/stats-page-query", () => ({
  statsPageRead: reads.read("stats"),
}));
vi.mock(
  "@/modules/mainline/features/plans/my-plans/client/my-plans-query",
  () => ({ myPlansPageRead: reads.read("my-plans") }),
);
vi.mock(
  "@/modules/mainline/features/collection/client/collection-page-query",
  () => ({ collectionPageRead: reads.read("collection") }),
);
vi.mock(
  "@/modules/mainline/features/library/client/library-page-query",
  () => ({ libraryPageRead: reads.read("library") }),
);
vi.mock("@/modules/mainline/features/plays/hub/client/play-page-reads", () => ({
  playPageReads: (playId: string) => ({
    overview: reads.read(`overview:${playId}`),
    shell: reads.read(`shell:${playId}`),
  }),
}));

const { prepareMainlineTabs, readPlayAhead } =
  await import("@/modules/mainline/public-page-reads");
const { currentPageReadRevision, movePageReadRevision, startPageRead } =
  await import("@/platform/local-db/page-reads");

const settles = async (promise: Promise<unknown>) => {
  let settled = false;

  void promise.then(() => {
    settled = true;
  });
  await new Promise((resolve) => setTimeout(resolve, 20));

  return settled;
};

describe("prepareMainlineTabs", () => {
  it("settles once Home and Plays are ready, and gets the other tabs ready behind them", async () => {
    const db = {} as LocalDb;
    const ready = prepareMainlineTabs(db);

    /* A computer opens on Home, a phone on its Plays tab: both are read. */
    await vi.waitFor(() => expect(started).toEqual(["home:", "plays"]));
    await expect(settles(ready)).resolves.toBe(false);

    finish("home:");
    await expect(settles(ready)).resolves.toBe(false);
    finish("plays");
    await expect(settles(ready)).resolves.toBe(true);

    /* The start screen gave way; the other tabs read one after another. */
    for (const key of [
      "planner",
      "stats",
      "my-plans",
      "collection",
      "shell:play-1",
      "overview:play-1",
      "library",
    ]) {
      await vi.waitFor(() => expect(started.at(-1)).toBe(key));
      finish(key);
    }

    expect(started).toHaveLength(9);
  });

  it("waits for Plays even when Home is ready first, so a phone opens on a finished tab", async () => {
    started.length = 0;

    const db = {} as LocalDb;
    const ready = prepareMainlineTabs(db);

    await vi.waitFor(() => expect(started).toHaveLength(2));
    finish("plays");
    await expect(settles(ready)).resolves.toBe(false);
    finish("home:");
    await expect(settles(ready)).resolves.toBe(true);
  });

  it("leaves out Home's Play when the data changed since Home read", async () => {
    started.length = 0;

    const db = {} as LocalDb;

    void prepareMainlineTabs(db);
    await vi.waitFor(() => expect(started).toHaveLength(2));
    finish("home:");
    finish("plays");
    await vi.waitFor(() => expect(started.at(-1)).toBe("planner"));
    movePageReadRevision();
    finish("planner");

    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(started).not.toContain("shell:play-1");
  });

  it("reads Home only after the page you opened has its data", async () => {
    started.length = 0;

    const db = {} as LocalDb;
    let showStory = () => {};

    startPageRead(
      db,
      "play:play-1:story",
      currentPageReadRevision(),
      () => new Promise<void>((resolve) => (showStory = resolve)),
    );
    void prepareMainlineTabs(db);

    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(started).toEqual([]);

    showStory();
    await vi.waitFor(() => expect(started).toEqual(["home:", "plays"]));
  });
});

describe("readPlayAhead", () => {
  it("reads the Play's head and Overview side by side, and keeps them for when it opens", async () => {
    const db = {} as LocalDb;
    const { overview, shell } = (
      await import("@/modules/mainline/features/plays/hub/client/play-page-reads")
    ).playPageReads("pressed");
    const before = started.length;

    readPlayAhead(db, "pressed");

    /* Neither waits for the other. */
    await vi.waitFor(() =>
      expect(started.slice(before).sort()).toEqual([
        "overview:pressed",
        "shell:pressed",
      ]),
    );
    finish("shell:pressed");
    finish("overview:pressed");
    await new Promise((resolve) => setTimeout(resolve, 20));

    /* The Play opening now asks for nothing: its reads are in. */
    const at = currentPageReadRevision();

    await Promise.all([
      startPageRead(db, shell.key, at, shell.read),
      startPageRead(db, overview.key, at, overview.read),
    ]);
    expect(started.slice(before)).toHaveLength(2);
  });
});
