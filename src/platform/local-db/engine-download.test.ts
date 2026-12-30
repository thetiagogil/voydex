import { afterEach, describe, expect, it, vi } from "vitest";

import {
  countEngineDownload,
  countResponse,
  downloadEngineProgram,
  type EngineProgress,
} from "@/platform/local-db/engine-download";
import { readFsBundle } from "@/platform/local-db/fs-bundle";

/* The smallest WebAssembly there is: its header, and nothing in it. */
const emptyProgram = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 1, 0, 0, 0]);

/* A response that arrives in parts of `size` bytes. */
const inParts = (bytes: Uint8Array, size: number, init?: ResponseInit) =>
  new Response(
    new ReadableStream<Uint8Array>({
      start: (controller) => {
        for (let at = 0; at < bytes.length; at += size) {
          controller.enqueue(bytes.slice(at, at + size));
        }

        controller.close();
      },
    }),
    init,
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("countEngineDownload", () => {
  /* Like the real ones, a thousand times smaller. */
  const sizes = { bundle: 2100, wasm: 9500, wasmDownload: 3400 };

  it("climbs from nothing to all of it, in the bytes the host sends", () => {
    const told: EngineProgress[] = [];
    const count = countEngineDownload(sizes, (progress) => told.push(progress));

    count.onWasmBytes(4750);
    expect(told.at(-1)).toEqual({ done: 1700, total: 5500 });

    count.onBundleBytes(2100);
    expect(told.at(-1)).toEqual({ done: 3800, total: 5500 });

    count.onWasmBytes(4750);
    expect(told.at(-1)).toEqual({ done: 5500, total: 5500 });
    expect(told.map(({ done }) => done)).toEqual(
      [...told.map(({ done }) => done)].sort((a, b) => a - b),
    );
  });

  it("says nothing new while the percent stays the same", () => {
    const onProgress = vi.fn();
    const count = countEngineDownload(sizes, onProgress);

    count.onWasmBytes(1);
    count.onWasmBytes(1);
    count.onWasmBytes(1);

    expect(onProgress).toHaveBeenCalledTimes(1);
  });

  it("never passes the whole, also when a host unpacks the bundle on the way", () => {
    const told: EngineProgress[] = [];
    const count = countEngineDownload(sizes, (progress) => told.push(progress));

    count.onBundleBytes(6000);
    expect(told.at(-1)).toEqual({ done: 2100, total: 5500 });

    count.onWasmBytes(20_000);
    expect(told.at(-1)).toEqual({ done: 5500, total: 5500 });
  });
});

describe("countResponse", () => {
  it("hands on every byte and tells each part's size", async () => {
    const bytes = new Uint8Array(2500).fill(7);
    const sizes: number[] = [];
    const counted = countResponse(inParts(bytes, 1000), (size) =>
      sizes.push(size),
    );

    expect(new Uint8Array(await counted.arrayBuffer())).toEqual(bytes);
    expect(sizes).toEqual([1000, 1000, 500]);
  });
});

describe("downloadEngineProgram", () => {
  it("compiles the program as it downloads, whatever type the host gives it", async () => {
    vi.stubGlobal("fetch", () =>
      Promise.resolve(
        inParts(emptyProgram, 3, {
          headers: { "content-type": "application/octet-stream" },
        }),
      ),
    );

    const sizes: number[] = [];
    const program = await downloadEngineProgram("/pglite.wasm", (size) =>
      sizes.push(size),
    );

    expect(program).toBeInstanceOf(WebAssembly.Module);
    expect(sizes).toEqual([3, 3, 2]);
  });

  it("fails with the address when the host doesn't have it", async () => {
    vi.stubGlobal("fetch", () =>
      Promise.resolve(new Response("", { status: 404 })),
    );

    await expect(
      downloadEngineProgram("/pglite.wasm", () => undefined),
    ).rejects.toThrow("/pglite.wasm answered 404.");
  });
});

describe("readFsBundle", () => {
  it("tells how much of the bundle is in as it downloads", async () => {
    const bytes = new Uint8Array(2500).fill(3);

    vi.stubGlobal("fetch", () => Promise.resolve(inParts(bytes, 1000)));

    const sizes: number[] = [];
    const bundle = await readFsBundle("/pglite.data.gz", (size) =>
      sizes.push(size),
    );

    expect(bundle.size).toBe(2500);
    expect(sizes).toEqual([1000, 1000, 500]);
  });
});
