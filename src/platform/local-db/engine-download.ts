/*
 * The device database's own program, downloaded once per device: PGlite's
 * WebAssembly (most of it) and its file bundle (`fs-bundle.ts`). A new
 * device waits for nothing longer, so the worker counts their bytes as
 * they arrive and the start screen's bar shows how far the download is.
 */

/* Set by the build (`pglite-bundle.mjs`), in bytes. */
export type EngineSizes = {
  /* The gzipped bundle, sent as it is. */
  bundle: number;
  /* The WebAssembly as the page reads it, unpacked. */
  wasm: number;
  /* About what the host sends for it, packed. */
  wasmDownload: number;
};

/* How much of the download is in, in the bytes the host sends. */
export type EngineProgress = { done: number; total: number };

/*
 * Counts both files into one figure and tells it each time its percent
 * changes. The WebAssembly is read unpacked, so its share is scaled to
 * what was sent; a host that unpacks the bundle on the way can't pass it.
 */
export const countEngineDownload = (
  sizes: EngineSizes,
  onProgress: (progress: EngineProgress) => void,
) => {
  const total = sizes.wasmDownload + sizes.bundle;
  let wasm = 0;
  let bundle = 0;
  let told = -1;

  const tell = () => {
    const done = Math.round(
      (sizes.wasm ? Math.min(wasm / sizes.wasm, 1) : 1) * sizes.wasmDownload +
        Math.min(bundle, sizes.bundle),
    );
    const percent = total ? Math.floor((done / total) * 100) : 100;

    if (percent === told) return;

    told = percent;
    onProgress({ done, total });
  };

  return {
    onBundleBytes: (bytes: number) => {
      bundle += bytes;
      tell();
    },
    onWasmBytes: (bytes: number) => {
      wasm += bytes;
      tell();
    },
  };
};

/* The same response, telling each part's size as it is read. */
export const countResponse = (
  response: Response,
  onBytes: (bytes: number) => void,
  headers: HeadersInit = response.headers,
) =>
  response.body
    ? new Response(
        response.body.pipeThrough(
          new TransformStream<Uint8Array, Uint8Array>({
            transform: (chunk, controller) => {
              onBytes(chunk.byteLength);
              controller.enqueue(chunk);
            },
          }),
        ),
        { headers, status: response.status },
      )
    : response;

/*
 * PGlite's WebAssembly, compiled while it downloads, as PGlite would do
 * itself, only counted. PGlite takes the result (`pgliteWasmModule`) and
 * asks for nothing.
 */
export const downloadEngineProgram = async (
  address: URL | string,
  onBytes: (bytes: number) => void,
) => {
  const response = await fetch(address);

  if (!response.ok) {
    throw new Error(`${String(address)} answered ${response.status}.`);
  }

  /* Compiling as it arrives needs this type, whatever the host calls it. */
  return WebAssembly.compileStreaming(
    countResponse(response, onBytes, { "content-type": "application/wasm" }),
  );
};
