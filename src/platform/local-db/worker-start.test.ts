import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  startInWorker,
  tellingFailure,
  watchWorkerStart,
} from "@/platform/local-db/worker-start";

/* A worker whose messages reach the page at once. */
const createWorker = () => {
  const target = new EventTarget();

  return {
    addEventListener: target.addEventListener.bind(target) as never,
    terminate: vi.fn(),
    failToLoad: () => target.dispatchEvent(new Event("error")),
    port: {
      postMessage: (data: unknown) =>
        target.dispatchEvent(new MessageEvent("message", { data })),
    },
  };
};

const never = new Promise<void>(() => undefined);

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("watchWorkerStart", () => {
  it("fails with the worker's reason when its database can't start", async () => {
    const worker = createWorker();
    const { started } = watchWorkerStart(worker);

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
    const { started } = watchWorkerStart(worker);

    worker.failToLoad();
    await expect(started(never)).rejects.toThrow("didn't load");
  });

  it("passes a start that works through, whatever else the worker says", async () => {
    const worker = createWorker();
    const { started } = watchWorkerStart(worker);

    worker.port.postMessage({ type: "voydex-leading" });
    await expect(started(Promise.resolve("open"))).resolves.toBe("open");
    await expect(
      tellingFailure({ postMessage: vi.fn() }, () => Promise.resolve("open")),
    ).resolves.toBe("open");
  });
});

describe("startInWorker", () => {
  /* A start that waits for the worker's word that it is ready. */
  const startWith = (workers: ReturnType<typeof createWorker>[]) => {
    const makeWorker = vi.fn(() => workers[makeWorker.mock.calls.length - 1]);

    return {
      makeWorker,
      opening: startInWorker({
        makeWorker,
        start: (worker, started) =>
          started(
            new Promise<string>((resolve) => {
              (worker as Pick<Worker, "addEventListener">).addEventListener(
                "message",
                ({ data }) => {
                  if (data.type === "ready") resolve("open");
                },
              );
            }),
          ),
      }),
    };
  };

  it("starts another worker when the first never says a word", async () => {
    const workers = [createWorker(), createWorker()];
    const { makeWorker, opening } = startWith(workers);

    await vi.advanceTimersByTimeAsync(10_000);
    expect(workers[0].terminate).toHaveBeenCalled();
    expect(makeWorker).toHaveBeenCalledTimes(2);

    workers[1].port.postMessage({ type: "ready" });
    await expect(opening).resolves.toBe("open");
    expect(workers[1].terminate).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("fails once no worker ever says a word", async () => {
    const workers = [createWorker(), createWorker(), createWorker()];
    const { makeWorker, opening } = startWith(workers);
    const failed = expect(opening).rejects.toThrow("never ran");

    await vi.advanceTimersByTimeAsync(60_000);
    await failed;
    expect(makeWorker).toHaveBeenCalledTimes(3);
    expect(workers[2].terminate).toHaveBeenCalled();
  });

  it("fails, without another worker, when a running one goes quiet", async () => {
    const workers = [createWorker()];
    const { makeWorker, opening } = startWith(workers);
    const failed = expect(opening).rejects.toThrow("too long");

    /* Its download is slow but moves, so it isn't stuck. */
    for (let word = 0; word < 5; word += 1) {
      workers[0].port.postMessage({ type: "voydex-engine-progress" });
      await vi.advanceTimersByTimeAsync(50_000);
    }

    expect(workers[0].terminate).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(10_000);
    await failed;
    expect(makeWorker).toHaveBeenCalledTimes(1);
  });
});
