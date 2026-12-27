import { describe, expect, it, vi } from "vitest";

import {
  tellingFailure,
  watchWorkerStart,
} from "@/platform/local-db/worker-start";

/* A worker whose messages reach the page at once. */
const createWorker = () => {
  const target = new EventTarget();

  return {
    addEventListener: target.addEventListener.bind(target) as never,
    failToLoad: () => target.dispatchEvent(new Event("error")),
    port: {
      postMessage: (data: unknown) =>
        target.dispatchEvent(new MessageEvent("message", { data })),
    },
  };
};

const never = new Promise<void>(() => undefined);

describe("watchWorkerStart", () => {
  it("fails with the worker's reason when its database can't start", async () => {
    const worker = createWorker();
    const started = watchWorkerStart(worker);

    await expect(
      tellingFailure(worker.port, () =>
        Promise.reject(new Error("PGlite failed to initialize properly")),
      ),
    ).rejects.toThrow("PGlite failed to initialize properly");
    await expect(started(never)).rejects.toThrow(
      "PGlite failed to initialize properly",
    );
  });

  it("fails when the worker's script doesn't load", async () => {
    const worker = createWorker();
    const started = watchWorkerStart(worker);

    worker.failToLoad();
    await expect(started(never)).rejects.toThrow("didn't load");
  });

  it("passes a start that works through, whatever else the worker says", async () => {
    const worker = createWorker();
    const started = watchWorkerStart(worker);

    worker.port.postMessage({ type: "voydex-leading" });
    await expect(started(Promise.resolve("open"))).resolves.toBe("open");
    await expect(
      tellingFailure({ postMessage: vi.fn() }, () => Promise.resolve("open")),
    ).resolves.toBe("open");
  });
});
