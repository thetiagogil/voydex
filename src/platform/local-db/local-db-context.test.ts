import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const writes = vi.hoisted(() => ({
  pending: [] as { reject: (error: Error) => void; resolve: () => void }[],
}));

vi.mock("@/platform/local-db/durable-writes", () => ({
  waitForWrites: () =>
    new Promise<void>((resolve, reject) => {
      writes.pending.push({ reject, resolve });
    }),
}));

const {
  notifyLocalSave,
  notifyWrittenSave,
  preparePageReads,
  subscribeLocalSaves,
} = await import("@/platform/local-db/local-db-context");
const { currentPageReadRevision, movePageReadRevision, startPageRead } =
  await import("@/platform/local-db/page-reads");

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("notifyLocalSave", () => {
  let page: EventTarget;
  let root: { dataset: Record<string, string | undefined> };

  beforeEach(() => {
    page = new EventTarget();
    root = { dataset: {} };
    vi.stubGlobal("window", page);
    vi.stubGlobal("document", { documentElement: root });
    writes.pending.length = 0;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const leaving = () => {
    const event = new Event("beforeunload", { cancelable: true });

    page.dispatchEvent(event);

    return event.defaultPrevented ? "asks first" : "leaves";
  };

  it("redraws the screen at once and counts the save once it is written", async () => {
    const redraw = vi.fn();
    const stop = subscribeLocalSaves(redraw);

    notifyLocalSave();

    expect(redraw).toHaveBeenCalledOnce();
    expect(root.dataset.savesStarted).toBe("1");
    expect(root.dataset.saves).toBeUndefined();
    expect(leaving()).toBe("asks first");

    writes.pending[0]!.resolve();
    await flush();

    expect(root.dataset.saves).toBe("1");
    expect(leaving()).toBe("leaves");
    stop();
  });

  it("asks before leaving until every save is written", async () => {
    notifyLocalSave();
    notifyLocalSave();

    writes.pending[0]!.resolve();
    await flush();
    expect(root.dataset.saves).toBe("1");
    expect(leaving()).toBe("asks first");

    writes.pending[1]!.resolve();
    await flush();
    expect(root.dataset.saves).toBe("2");
    expect(leaving()).toBe("leaves");
  });

  it("writes a background save without counting it", async () => {
    notifyLocalSave({ background: true });

    expect(leaving()).toBe("asks first");
    writes.pending[0]!.resolve();
    await flush();

    expect(root.dataset.savesStarted).toBeUndefined();
    expect(root.dataset.saves).toBeUndefined();
    expect(leaving()).toBe("leaves");
  });

  it("doesn't count a save that wasn't written, and stops asking", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});

    notifyLocalSave();
    writes.pending[0]!.reject(new Error("Storage is full."));
    await flush();

    expect(root.dataset.saves).toBeUndefined();
    expect(leaving()).toBe("leaves");
    expect(logged).toHaveBeenCalledOnce();
  });
});

describe("notifyWrittenSave", () => {
  let page: EventTarget;
  let root: { dataset: Record<string, string | undefined> };

  beforeEach(() => {
    page = new EventTarget();
    root = { dataset: {} };
    vi.stubGlobal("window", page);
    vi.stubGlobal("document", { documentElement: root });
    writes.pending.length = 0;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("redraws the screen only once the save is written", async () => {
    const redraw = vi.fn();
    const stop = subscribeLocalSaves(redraw);
    const revision = currentPageReadRevision();
    let told = false;

    void notifyWrittenSave().then(() => {
      told = true;
    });
    await flush();

    expect(redraw).not.toHaveBeenCalled();
    expect(currentPageReadRevision()).toBe(revision);
    expect(told).toBe(false);
    expect(root.dataset.savesStarted).toBe("1");

    writes.pending[0]!.resolve();
    await flush();

    expect(redraw).toHaveBeenCalledOnce();
    expect(currentPageReadRevision()).not.toBe(revision);
    expect(told).toBe(true);
    expect(root.dataset.saves).toBe("1");
    stop();
  });

  it("still redraws when the write fails, as the page's database holds the save", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const redraw = vi.fn();
    const stop = subscribeLocalSaves(redraw);
    const told = notifyWrittenSave();

    writes.pending[0]!.reject(new Error("Storage is full."));
    await told;

    expect(redraw).toHaveBeenCalledOnce();
    expect(logged).toHaveBeenCalledOnce();
    stop();
  });
});

describe("preparePageReads", () => {
  it("reads each page in turn, and stops when the data changes meanwhile", async () => {
    const db = {} as Parameters<typeof preparePageReads>[0];
    const read = (page: string) => vi.fn(async () => page);
    const home = read("home");
    const plays = vi.fn(async () => {
      /* A save lands while Plays is read. */
      movePageReadRevision();

      return "plays";
    });
    const stats = read("stats");

    await preparePageReads(db, [
      { key: "home:", read: home },
      { key: "plays:active", read: plays },
      { key: "stats", read: stats },
    ]);

    expect(home).toHaveBeenCalledOnce();
    expect(plays).toHaveBeenCalledOnce();
    /* The next round reads it, at the new revision. */
    expect(stats).not.toHaveBeenCalled();
    startPageRead(db, "stats", currentPageReadRevision(), stats);
    expect(stats).toHaveBeenCalledOnce();
  });

  it("lets the page you opened read first", async () => {
    const db = {} as Parameters<typeof preparePageReads>[0];
    const stats = vi.fn(async () => "stats");
    let showStory = () => {};

    startPageRead(
      db,
      "story",
      currentPageReadRevision(),
      () => new Promise<void>((resolve) => (showStory = resolve)),
    );

    const ready = preparePageReads(db, [{ key: "stats", read: stats }]);

    await flush();
    expect(stats).not.toHaveBeenCalled();

    showStory();
    await ready;
    expect(stats).toHaveBeenCalledOnce();
  });
});
