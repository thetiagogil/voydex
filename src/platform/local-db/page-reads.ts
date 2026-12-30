/*
 * The reads a page waits on before it shows (`useLocalPageRead`), shared
 * by every render of that page: React suspends on the same promise until it
 * settles, and keeps showing the page you came from meanwhile.
 *
 * One read per database, key and revision. The revision moves on whenever
 * the device's data changes (a save in any tab, or a game added), so a read
 * of the current revision is still true: when you leave a page its read is
 * kept, and opening the page again shows at once, the way the Codex's
 * files do. The last few reads are kept; a newer revision lets every kept
 * read go, and a newer read of the same key replaces older ones no page
 * holds (a render a save or a quicker tap overtook). A failed read stays
 * until the error page shows (React draws a failing page twice before
 * giving up), then `forgetFailedPageReads` lets it go so trying again reads
 * again.
 */

type PageRead = {
  /* False for a read the page said not to keep (`keep`), or one that failed. */
  keep: boolean;
  promise: Promise<unknown>;
  revision: number;
  users: number;
};

/* By database, then key, then revision. */
const pageReads = new WeakMap<object, Map<string, Map<number, PageRead>>>();

/* Lets each failed read go, by the read it forgets. */
const failedReads = new Set<() => void>();

/* Reads no page holds, kept for the next visit, oldest first, by key. */
const keptReads = new Map<PageRead, { forget: () => void; key: string }>();

/* Enough for the pages you move between; each is a page's worth of rows. */
export const keptPageReadLimit = 40;

/*
 * What each page showed last, by database, then key, oldest first. A page
 * opened again after a change shows it while it reads anew, instead of its
 * loading state (`useLocalPageRead`). Not after a change that `forgets` it:
 * other data took its place (Log in, Log out, Restore, Import, a game data
 * update), or something it lists is gone (a deleted Play).
 */
type LastRead = { data: unknown; promise: Promise<unknown>; revision: number };

let lastReads = new WeakMap<object, Map<string, LastRead>>();
/* Reads of an earlier revision than this are forgotten, also once they end. */
let lastReadsSince = 0;

const forgetLastReads = () => {
  lastReads = new WeakMap();
  lastReadsSince = revision;
};

const rememberLastRead = (owner: object, key: string, last: LastRead) => {
  const byKey = lastReads.get(owner) ?? new Map<string, LastRead>();

  /* A slower read of older data never takes a newer one's place. */
  if (
    last.revision < lastReadsSince ||
    last.revision < (byKey.get(key)?.revision ?? 0)
  ) {
    return;
  }

  byKey.delete(key);
  byKey.set(key, last);
  lastReads.set(owner, byKey);

  if (byKey.size > keptPageReadLimit) {
    const [oldest] = byKey.keys();

    byKey.delete(oldest);
  }
};

let revision = 0;
const revisionListeners = new Set<() => void>();

const readsFor = (owner: object, key: string) => {
  let byKey = pageReads.get(owner);

  if (!byKey) {
    byKey = new Map();
    pageReads.set(owner, byKey);
  }

  let byRevision = byKey.get(key);

  if (!byRevision) {
    byRevision = new Map();
    byKey.set(key, byRevision);
  }

  const reads = byRevision;
  const keys = byKey;

  return {
    forget: (entry: PageRead) => {
      keptReads.delete(entry);

      if (reads.get(entry.revision) !== entry) return;

      reads.delete(entry.revision);

      if (!reads.size && keys.get(key) === reads) keys.delete(key);
    },
    reads,
  };
};

/* Told whenever kept reads are let go, so the pages can get ready again. */
const forgottenListeners = new Set<() => void>();

/*
 * Lets kept reads go without reading the screen again (every one, or those
 * whose key `matches`): for a change only another page shows (opening a
 * Play reorders Home's shelf).
 */
export const forgetKeptPageReads = (
  matches: (key: string) => boolean = () => true,
) => {
  forgetCount += 1;
  recentForgets.push({ count: forgetCount, matches });
  recentForgets.splice(0, recentForgets.length - recentForgetLimit);

  if (forgetKept(matches)) tellForgotten();
};

/*
 * The last few forgets, so a read getting ready while one happened (not
 * kept yet, so not let go) isn't kept with what the forget made old.
 */
let forgetCount = 0;
const recentForgetLimit = 20;
const recentForgets: { count: number; matches: (key: string) => boolean }[] =
  [];

const forgottenSince = (count: number, key: string) =>
  recentForgets.some((forget) => forget.count > count && forget.matches(key));

/* Lets the kept reads `matches` names go; says whether there were any. */
const forgetKept = (matches: (key: string) => boolean) => {
  let forgotten = false;

  for (const { forget, key } of [...keptReads.values()]) {
    if (!matches(key)) continue;

    forget();
    forgotten = true;
  }

  return forgotten;
};

const tellForgotten = () => {
  for (const listener of forgottenListeners) listener();
};

/*
 * Runs `listener` whenever kept reads are let go: the device's data changed,
 * or a change only another page shows. Returns the way to stop.
 */
export const subscribeForgottenPageReads = (listener: () => void) => {
  forgottenListeners.add(listener);

  return () => {
    forgottenListeners.delete(listener);
  };
};

/* The revision of the device's data the screens read now. */
export const currentPageReadRevision = () => revision;

/*
 * Tabs tell each other when the device's data changes, so a tab never shows
 * a kept read of data another tab changed since.
 */
const channelName = "voydex-local-db-changes";
let channel: BroadcastChannel | null = null;

const moveOn = (forgets: boolean) => {
  revision += 1;

  if (forgets) forgetLastReads();

  forgetKept(() => true);
  /* Even with nothing kept: a page held on screen read the old data too. */
  tellForgotten();

  for (const listener of revisionListeners) listener();
};

const openChannel = () => {
  if (channel || typeof window === "undefined") return channel;

  channel = new BroadcastChannel(channelName);
  channel.onmessage = ({
    data,
  }: MessageEvent<{ forgets?: boolean; type?: string }>) => {
    if (data?.type === "changed") moveOn(data.forgets === true);
  };

  return channel;
};

/*
 * The device's data changed: every kept read is let go, the screens read
 * again, and the other tabs do the same. With `forgets`, a page opened next
 * doesn't show what it had meanwhile (`readLastPageRead`).
 */
export const movePageReadRevision = ({ forgets = false } = {}) => {
  moveOn(forgets);
  openChannel()?.postMessage({ forgets, type: "changed" });
};

/* Runs `listener` whenever the revision moves on; returns the way to stop. */
export const subscribePageReadRevision = (listener: () => void) => {
  openChannel();
  revisionListeners.add(listener);

  return () => {
    revisionListeners.delete(listener);
  };
};

/*
 * A read's promise says once it has settled, the way React marks one it
 * waited on, so a page whose read is already in (kept, or got ready ahead)
 * draws at once with `use` instead of waiting a turn behind its loading
 * state.
 */
type SettledPromise<Data> = Promise<Data> & {
  reason?: unknown;
  status?: "fulfilled" | "rejected";
  value?: Data;
};

const markSettled = <Data>(
  promise: SettledPromise<Data>,
  settled:
    | { status: "fulfilled"; value: Data }
    | { reason: unknown; status: "rejected" },
) => {
  Object.assign(promise, settled);
};

/* The read for `key` at `revision`, started now if nothing has started it. */
const startRead = <Data>(
  owner: object,
  key: string,
  revision: number,
  read: () => Promise<Data>,
  keep: (data: Data) => boolean = () => true,
): SettledPromise<Data> => {
  const { forget, reads } = readsFor(owner, key);
  const existing = reads.get(revision);

  if (existing) return existing.promise as SettledPromise<Data>;

  for (const entry of [...reads.values()]) {
    if (entry.users === 0) forget(entry);
  }

  /* A read that throws at once fails the same way as one that rejects. */
  const promise: SettledPromise<Data> = new Promise<Data>((resolve) =>
    resolve(read()),
  );
  const entry: PageRead = { keep: true, promise, revision, users: 0 };

  promise.then(
    (data) => {
      markSettled(promise, { status: "fulfilled", value: data });

      /* Still shared by this visit's renders; let go when the page leaves. */
      if (!keep(data)) entry.keep = false;
      /* Nothing to show (a page not found) is never a page's last. */
      else if (data !== null && data !== undefined) {
        rememberLastRead(owner, key, { data, promise, revision });
      }
    },
    (reason: unknown) => {
      markSettled(promise, { reason, status: "rejected" });
      entry.keep = false;
      keptReads.delete(entry);
      failedReads.add(() => forget(entry));
    },
  );
  reads.set(revision, entry);

  return promise;
};

/*
 * What the page of `key` showed last, with its read (already in), for
 * while it reads again; null when it has shown nothing yet, or what it
 * showed is forgotten.
 */
export const readLastPageRead = <Data>(
  owner: object,
  key: string,
): { data: Data; promise: Promise<Data> } | null =>
  (lastReads.get(owner)?.get(key) as
    { data: Data; promise: Promise<Data> } | undefined) ?? null;

/* Whether a page's read has settled, so the page draws without waiting. */
export const isPageReadIn = (promise: Promise<unknown>) =>
  (promise as SettledPromise<unknown>).status !== undefined;

/* What a read that is in came back with; nothing for one that failed. */
export const readPageReadData = (promise: Promise<unknown>) =>
  (promise as SettledPromise<unknown>).value;

/* Reads two pages need at the same time, by name, while they run. */
const sharedReads = new Map<string, Promise<unknown>>();

/*
 * One read for the pages that need the same rows at the same moment (Home
 * and Plays both list the library, and get ready together). Shared only
 * while it runs and while nothing changed, so it is never older than a read
 * of its own would be.
 */
export const shareRead = <Data>(
  name: string,
  read: () => Promise<Data>,
): Promise<Data> => {
  const key = `${name}@${revision}.${forgetCount}`;
  const running = sharedReads.get(key);

  if (running) return running as Promise<Data>;

  const promise = read();
  const settled = () => sharedReads.delete(key);

  sharedReads.set(key, promise);
  promise.then(settled, settled);

  return promise;
};

/* The reads a page on screen waits on now. */
const awaitedReads = new Set<Promise<unknown>>();

/*
 * The read a page shows, started now if nothing has started it. `keep` says
 * whether its data may be shown again on a later visit (not a page that came
 * back without a part it could read later).
 */
export const startPageRead = <Data>(
  owner: object,
  key: string,
  revision: number,
  read: () => Promise<Data>,
  keep?: (data: Data) => boolean,
): Promise<Data> => {
  const promise: SettledPromise<Data> = startRead(
    owner,
    key,
    revision,
    read,
    keep,
  );

  if (!promise.status && !awaitedReads.has(promise)) {
    const settled = () => awaitedReads.delete(promise);

    awaitedReads.add(promise);
    promise.then(settled, settled);
  }

  return promise;
};

/*
 * How long a page has to ask for its next read once one is in: a Play's
 * section reads only after the Play's head did.
 */
export const nextPageReadMs = 100;

/* The longest the others wait: a page's read can be waiting on a download. */
export const awaitedPageReadsLimitMs = 5000;

/*
 * Waits until no page on screen is waiting on its read (at most the limit).
 * The device answers one question at a time, so a page getting ready behind
 * the one you opened would hold it up.
 */
export const waitForAwaitedPageReads = async () => {
  const until = Date.now() + awaitedPageReadsLimitMs;

  while (awaitedReads.size && Date.now() < until) {
    let timer: ReturnType<typeof setTimeout> | undefined;

    await Promise.race([
      Promise.allSettled(awaitedReads),
      new Promise((resolve) => {
        timer = setTimeout(resolve, until - Date.now());
      }),
    ]);
    clearTimeout(timer);
    await new Promise((resolve) => setTimeout(resolve, nextPageReadMs));
  }
};

/*
 * A page on screen holds its read (put back if a strict-mode remount let it
 * go); the returned function lets it go. A read the last page lets go is
 * kept for the next visit while its revision is current, and forgotten
 * otherwise.
 */
export const holdPageRead = (
  owner: object,
  key: string,
  revision: number,
  promise: Promise<unknown>,
) => {
  const { forget, reads } = readsFor(owner, key);
  let entry = reads.get(revision);

  if (entry?.promise !== promise) {
    entry = { keep: true, promise, revision, users: 0 };
    reads.set(revision, entry);
  }

  entry.users += 1;
  keptReads.delete(entry);
  const held = entry;

  return () => {
    held.users -= 1;

    if (held.users > 0) return;

    if (!held.keep || held.revision !== currentPageReadRevision()) {
      forget(held);
      return;
    }

    keptReads.set(held, { forget: () => forget(held), key });

    if (keptReads.size > keptPageReadLimit) {
      const [oldest] = keptReads.values();

      oldest?.forget();
    }
  };
};

/*
 * Reads a page before anyone opens it, and keeps it the way a page you
 * left is kept, so its first visit shows at once. A page opened meanwhile
 * shares the same read. Settles with its data when the read does, never
 * failing (undefined): a page whose read failed reads again when it opens.
 */
export const preparePageRead = async <Data>(
  owner: object,
  key: string,
  read: () => Promise<Data>,
  keep?: (data: Data) => boolean,
): Promise<Data | undefined> => {
  const at = currentPageReadRevision();
  const since = forgetCount;
  const promise = startRead(owner, key, at, read, keep);
  const release = holdPageRead(owner, key, at, promise);

  try {
    return await promise;
  } catch {
    /* The page shows its error when it opens and reads again. */
    return undefined;
  } finally {
    /* Let go of this key while it was read: it isn't kept, and reads again. */
    const stale = forgottenSince(since, key);
    const entry = readsFor(owner, key).reads.get(at);

    if (stale && entry?.promise === promise) entry.keep = false;

    release();

    if (stale) tellForgotten();
  }
};

/*
 * Keeps pages ready: runs `prepare` (at once when `immediately`, else only
 * after a change) and again whenever kept reads go, once things settle. One
 * round at a time: a change during a round starts another after it.
 * Returns the way to stop.
 */
export const keepPagesReady = (
  prepare: () => Promise<void>,
  { immediately = false }: { immediately?: boolean } = {},
) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;
  let again = false;
  let stopped = false;

  const round = async () => {
    if (running) {
      again = true;
      return;
    }

    running = true;

    try {
      do {
        again = false;
        await prepare().catch(() => undefined);
      } while (again && !stopped);
    } finally {
      running = false;
    }
  };

  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(() => void round(), keepReadySettleMs);
  };
  const stop = subscribeForgottenPageReads(later);

  if (immediately) later();

  return () => {
    stopped = true;
    clearTimeout(timer);
    stop();
  };
};

/* How long a burst of changes settles before the pages get ready again. */
export const keepReadySettleMs = 300;

/* Lets every failed read go, so the next render reads again. */
export const forgetFailedPageReads = () => {
  for (const forget of failedReads) forget();

  failedReads.clear();
};
