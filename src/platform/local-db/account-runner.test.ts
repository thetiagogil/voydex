import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const reloadNewest = vi.fn(async () => undefined);
const takeAccountBackup = vi.fn<() => Promise<void>>();
const backUpDevice = vi.fn(async () => ({ status: "unchanged" }));
/* The account this device holds, and whether it has changes not backed up. */
const device = vi.hoisted(() => ({
  accountId: null as string | null,
  unsaved: false,
}));

vi.mock("@/platform/offline/release-copy", () => ({ reloadNewest }));
vi.mock("@/platform/supabase/browser-client", () => ({
  getBrowserSupabaseClient: () => ({}),
}));
vi.mock("@/platform/local-db/open-local-db", () => ({
  openLocalDb: async () => ({ db: {} }),
}));
vi.mock("@/platform/local-db/account-backups", () => ({
  createAccountBackups: () => ({
    list: async () => [{ id: "newest", isOriginal: false }],
  }),
}));
vi.mock("@/platform/local-db/device-account", () => ({
  backUpDevice,
  hasOwnData: async () => false,
  hasUnsavedChanges: async () => device.unsaved,
  readDeviceAccount: async () => ({ accountId: device.accountId }),
  takeAccountBackup,
}));
/* The status as the row reads it, outside a component. */
vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  useSyncExternalStore: (_subscribe: unknown, read: () => unknown) => read(),
}));

/* A tab that logged in and whose account didn't open, for `reason`. */
const openFailing = async (
  reason: () => Promise<Error>,
  { online = true } = {},
) => {
  vi.resetModules();
  vi.stubGlobal("navigator", { onLine: online });
  takeAccountBackup.mockRejectedValue(await reason());

  const runner = await import("@/platform/local-db/account-runner");

  runner.expectAccountOpen();
  stop = runner.startAccountBackups("trainer");
  await vi.waitFor(() => expect(takeAccountBackup).toHaveBeenCalledTimes(1));
  /* The try under way ends before the next one can start. */
  await new Promise((resolve) => setTimeout(resolve, 0));

  return runner;
};

/* Each tab loads its own copy of the modules, these errors included. */
const doesNotFit = async () => {
  const { BackupMismatchError } = await import("@/platform/local-db/user-data");

  return new BackupMismatchError(new Error("Unknown option_id"));
};
const fromNewerVoydex = async () => {
  const { BackupFileError } = await import("@/platform/local-db/backup-file");

  return new BackupFileError("Update the app, then try again.");
};
const notDownloaded = async () => {
  const { LocalDbError } = await import("@/platform/local-db/local-db");

  return new LocalDbError("The account backup didn't download.");
};

let stop: (() => void) | undefined;

beforeEach(() => {
  const store = new Map<string, string>();

  vi.stubGlobal("window", {
    addEventListener: () => undefined,
    clearTimeout: (id?: number) => clearTimeout(id),
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      removeItem: (key: string) => store.delete(key),
      setItem: (key: string, value: string) => store.set(key, value),
    },
    removeEventListener: () => undefined,
    setTimeout: (run: () => void, delayMs?: number) => setTimeout(run, delayMs),
  });
  vi.stubGlobal("document", {
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    visibilityState: "visible",
  });
});

afterEach(() => {
  stop?.();
  stop = undefined;
  device.accountId = null;
  device.unsaved = false;
  vi.clearAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Try again when the account didn't open", () => {
  it.each([
    ["doesn't fit", doesNotFit],
    ["is from a newer Voydex", fromNewerVoydex],
  ])(
    "gets the newest Voydex when the backup %s, since this tab's never opens it",
    async (_, reason) => {
      const runner = await openFailing(reason);

      await runner.openAccountAgain();

      expect(reloadNewest).toHaveBeenCalledTimes(1);
      expect(takeAccountBackup).toHaveBeenCalledTimes(1);
      /* The page that loads next comes back to opening the account. */
      expect(window.localStorage.getItem("voydex-first-sync")).toBe("1");
    },
  );

  it("tries again in place when the connection was the problem", async () => {
    const runner = await openFailing(notDownloaded);

    await runner.openAccountAgain();

    expect(reloadNewest).not.toHaveBeenCalled();
    expect(takeAccountBackup).toHaveBeenCalledTimes(2);
  });

  it("tries again in place offline, where a reload has nothing newer to get", async () => {
    const runner = await openFailing(doesNotFit, {
      online: false,
    });

    await runner.openAccountAgain();

    expect(reloadNewest).not.toHaveBeenCalled();
    expect(takeAccountBackup).toHaveBeenCalledTimes(2);
  });
});

describe("An account that didn't open tries again by itself", () => {
  const problem = "The account backup didn't download.";

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  it("keeps trying every few seconds while the connection is the problem", async () => {
    const runner = await openFailing(notDownloaded);

    expect(runner.useAccountOpenProblem()).toBe(problem);

    await vi.advanceTimersByTimeAsync(10_000);
    expect(takeAccountBackup).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(10_000);
    expect(takeAccountBackup).toHaveBeenCalledTimes(3);
    expect(runner.useAccountOpenProblem()).toBe(problem);
  });

  it("stops once the account is in", async () => {
    const runner = await openFailing(notDownloaded);

    takeAccountBackup.mockImplementation(async () => {
      device.accountId = "trainer";
    });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(takeAccountBackup).toHaveBeenCalledTimes(2);
    expect(runner.useAccountOpenProblem()).toBeNull();

    await vi.advanceTimersByTimeAsync(60_000);
    expect(takeAccountBackup).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["the backup doesn't fit this tab's Voydex", doesNotFit, true],
    ["it is offline, and coming back online does it", notDownloaded, false],
  ])("doesn't when %s", async (_, reason, online) => {
    const runner = await openFailing(reason, { online });
    const before = runner.useAccountOpenProblem();

    await vi.advanceTimersByTimeAsync(120_000);

    expect(takeAccountBackup).toHaveBeenCalledTimes(1);
    /* Nothing is running, so it never turns into "taking longer than usual". */
    expect(runner.useAccountOpenProblem()).toBe(before);
  });

  it("doesn't when another account's changes wait on this device", async () => {
    vi.resetModules();
    vi.stubGlobal("navigator", { onLine: true });
    device.accountId = "someone-else";
    device.unsaved = true;

    const runner = await import("@/platform/local-db/account-runner");
    const waits = vi.spyOn(window, "setTimeout");

    runner.expectAccountOpen();
    stop = runner.startAccountBackups("trainer");
    await vi.waitFor(() =>
      expect(runner.useAccountOpenProblem()).toContain("another account"),
    );

    expect(waits).not.toHaveBeenCalled();
  });
});

describe("Backing up on a device that holds the account", () => {
  /* A tab of a logged-in device, opened `online` or not. */
  const open = async ({ online }: { online: boolean }) => {
    vi.resetModules();
    vi.stubGlobal("navigator", { onLine: online });
    device.accountId = "trainer";

    const runner = await import("@/platform/local-db/account-runner");

    stop = runner.startAccountBackups("trainer");
    await vi.waitFor(() =>
      expect(runner.useAccountBackupStatus().status).not.toBe("idle"),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));

    return runner;
  };

  it("says at once that it is offline, without asking the network or saying it saves", async () => {
    const waits = vi.spyOn(window, "setTimeout");
    const runner = await open({ online: false });

    expect(runner.useAccountBackupStatus()).toEqual({
      message: "You're offline. Your account backs up when you're back online.",
      status: "failed",
    });
    expect(backUpDevice).not.toHaveBeenCalled();
    /* Coming back online runs it again: no try every minute meanwhile. */
    expect(waits).not.toHaveBeenCalled();
  });

  it("backs up when it is online", async () => {
    const runner = await open({ online: true });

    await vi.waitFor(() => expect(backUpDevice).toHaveBeenCalledTimes(1));
    await vi.waitFor(() =>
      expect(runner.useAccountBackupStatus()).toEqual({ status: "idle" }),
    );
  });
});
