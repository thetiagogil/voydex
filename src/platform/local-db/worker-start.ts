import type { EngineProgress } from "@/platform/local-db/engine-download";

/*
 * A device database that can't start has to say so. PGlite's worker client
 * waits for its worker to say it is ready and hears nothing when it fails,
 * so the app would stay on its start screen for good. The worker tells its
 * page instead, and starting fails with the reason.
 */

const failedType = "voydex-start-failed";

type StartFailure = { message: string; type: typeof failedType };

/* In the worker: runs `start` and tells the page if it fails. */
export const tellingFailure = async <Result>(
  port: { postMessage: (message: unknown) => void },
  start: () => Promise<Result>,
) => {
  try {
    return await start();
  } catch (error) {
    port.postMessage({
      message: error instanceof Error ? error.message : String(error),
      type: failedType,
    } satisfies StartFailure);
    throw error;
  }
};

const engineType = "voydex-engine-progress";

type EngineMessage = { progress: EngineProgress; type: typeof engineType };

/* In the worker: tells the page how far the database's own download is. */
export const tellEngineProgress =
  (port: { postMessage: (message: unknown) => void }) =>
  (progress: EngineProgress) =>
    port.postMessage({ progress, type: engineType } satisfies EngineMessage);

/* On the page: hears it. */
export const watchEngineProgress = (
  worker: Pick<Worker, "addEventListener">,
  onProgress: (progress: EngineProgress) => void,
) =>
  worker.addEventListener(
    "message",
    ({ data }: MessageEvent<EngineMessage>) => {
      if (data?.type === engineType) onProgress(data.progress);
    },
  );

/*
 * How many seconds a new worker may take to say its first word, one entry
 * per try. Now and then a browser makes a worker whose script never runs and
 * reports nothing (seen when a page reloads while it is still starting), and
 * a new worker then starts at once. Later tries wait longer, for a slow
 * connection still downloading the script.
 */
const firstWordLimits = [10, 20, 30];
/*
 * How many seconds a worker that runs may go without a word before its
 * database counts as stuck. A first download tells its progress, so only a
 * start where nothing moves gets here.
 */
const quietLimit = 60;
/* The same when it takes in a whole saved copy, which it says nothing of. */
export const restoreQuietLimit = 180;

/* The worker never said a word: it holds nothing, so another can start. */
class WorkerSilentError extends Error {}

type WatchLimits = { firstWord: number; quiet: number };

/*
 * On the page, before PGlite's client starts: `started` waits for a step of
 * the start, failing as soon as the worker says it can't start, its script
 * doesn't load, or it says nothing for too long. `stop` ends the watch.
 *
 * Seconds are counted one tick at a time, so a page that was busy or asleep
 * hears what the worker said meanwhile before it gives up on it.
 */
export const watchWorkerStart = (
  worker: Pick<Worker, "addEventListener">,
  { firstWord, quiet }: WatchLimits = {
    firstWord: firstWordLimits[0],
    quiet: quietLimit,
  },
) => {
  let spoke = false;
  let silentFor = 0;
  let ticks: ReturnType<typeof setInterval> | undefined;

  const failure = new Promise<never>((_, reject) => {
    worker.addEventListener(
      "message",
      ({ data }: MessageEvent<StartFailure>) => {
        if (data?.type === failedType) reject(new Error(data.message));
      },
    );
    worker.addEventListener("message", () => {
      spoke = true;
      silentFor = 0;
    });
    ticks = setInterval(() => {
      silentFor += 1;

      if (silentFor < (spoke ? quiet : firstWord)) return;

      clearInterval(ticks);
      reject(
        spoke
          ? new Error("The device database took too long to start.")
          : new WorkerSilentError("The device database's worker never ran."),
      );
    }, 1_000);
    worker.addEventListener("error", (event) =>
      reject(
        new Error(event.message || "The device database's worker didn't load."),
      ),
    );
  });

  /* It may fail before anything waits on it. */
  failure.catch(() => undefined);

  return {
    started: <Result>(step: Promise<Result>): Promise<Result> =>
      Promise.race([step, failure]),
    stop: () => clearInterval(ticks),
  };
};

type WatchedWorker = Pick<Worker, "addEventListener" | "terminate">;

/*
 * Starts a database in a worker of its own: `start` gets a new worker and
 * what waits for each step (`watchWorkerStart`). A worker that never says a
 * word is ended and another takes its place, so a start is never endless.
 * Any failure ends the worker.
 */
export const startInWorker = async <Started, Made extends WatchedWorker>({
  makeWorker,
  quiet = quietLimit,
  start,
}: {
  makeWorker: () => Made;
  quiet?: number;
  start: (
    worker: Made,
    started: ReturnType<typeof watchWorkerStart>["started"],
  ) => Promise<Started>;
}): Promise<Started> => {
  for (const [index, firstWord] of firstWordLimits.entries()) {
    const worker = makeWorker();
    const { started, stop } = watchWorkerStart(worker, { firstWord, quiet });

    try {
      return await start(worker, started);
    } catch (error) {
      worker.terminate();

      const isLast = index === firstWordLimits.length - 1;

      if (!(error instanceof WorkerSilentError) || isLast) throw error;
    } finally {
      stop();
    }
  }

  throw new WorkerSilentError("The device database's worker never ran.");
};
