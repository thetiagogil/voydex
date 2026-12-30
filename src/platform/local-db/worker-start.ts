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
 * On the page, before PGlite's client starts: returns what waits for a
 * step of the start, failing as soon as the worker says it can't start or
 * its script doesn't load.
 */
export const watchWorkerStart = (
  worker: Pick<Worker, "addEventListener">,
): (<Result>(step: Promise<Result>) => Promise<Result>) => {
  const failure = new Promise<never>((_, reject) => {
    worker.addEventListener(
      "message",
      ({ data }: MessageEvent<StartFailure>) => {
        if (data?.type === failedType) reject(new Error(data.message));
      },
    );
    worker.addEventListener("error", (event) =>
      reject(
        new Error(event.message || "The device database's worker didn't load."),
      ),
    );
  });

  /* It may fail before anything waits on it. */
  failure.catch(() => undefined);

  return (step) => Promise.race([step, failure]);
};
