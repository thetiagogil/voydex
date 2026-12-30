import { describe, expect, it, vi } from "vitest";

import type { GameDataVersions } from "@/platform/local-db/game-data";
import { startNewDeviceDownloads } from "@/platform/local-db/new-device-downloads";

const versions = {
  base: { path: "base.0123456789abcdef.json.gz" },
} as GameDataVersions;
const bytes = (text: string) => new TextEncoder().encode(text);

const start = ({
  isNew = true,
  list = versions as GameDataVersions | null,
} = {}) => {
  const download = vi.fn(async (path: string, onBytes: (n: number) => void) => {
    const file = bytes(`file ${path}`);

    onBytes(file.byteLength);

    return file;
  });
  const fetchSchema = vi.fn(async () => bytes("schema"));

  return {
    download,
    fetchSchema,
    started: startNewDeviceDownloads({
      download,
      fetchSchema,
      isNew: Promise.resolve(isNew),
      versions: Promise.resolve(list),
    }),
  };
};
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("startNewDeviceDownloads", () => {
  it("starts a new device's schema and base game data before they are asked for", async () => {
    const { download, fetchSchema, started } = start();

    await settle();
    expect(fetchSchema).toHaveBeenCalledTimes(1);
    expect(download).toHaveBeenCalledTimes(1);
    expect(download.mock.calls[0][0]).toBe(versions.base.path);

    const onBytes = vi.fn();

    await expect(started.fetchSchema()).resolves.toEqual(bytes("schema"));
    await expect(
      started.download(versions.base.path, onBytes),
    ).resolves.toEqual(bytes(`file ${versions.base.path}`));
    /* Neither is downloaded twice, and the bar still hears the file's size. */
    expect(fetchSchema).toHaveBeenCalledTimes(1);
    expect(download).toHaveBeenCalledTimes(1);
    expect(onBytes).toHaveBeenCalledWith(
      bytes(`file ${versions.base.path}`).byteLength,
    );
  });

  it("starts nothing on a device that was here before", async () => {
    const { download, fetchSchema, started } = start({ isNew: false });

    await settle();
    expect(fetchSchema).not.toHaveBeenCalled();
    expect(download).not.toHaveBeenCalled();

    await started.fetchSchema();
    await started.download(
      "red-blue.0123456789abcdef.json.gz",
      () => undefined,
    );
    expect(fetchSchema).toHaveBeenCalledTimes(1);
    expect(download).toHaveBeenCalledTimes(1);
  });

  it("downloads any other file the usual way", async () => {
    const { download, started } = start();
    const other = "red-blue.0123456789abcdef.json.gz";

    await expect(started.download(other, () => undefined)).resolves.toEqual(
      bytes(`file ${other}`),
    );
    expect(download).toHaveBeenLastCalledWith(other, expect.any(Function));
  });

  it("asks again, the usual way, for a download that failed here", async () => {
    const download = vi
      .fn<(path: string, onBytes: (n: number) => void) => Promise<Uint8Array>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(bytes("base"));
    const fetchSchema = vi
      .fn<() => Promise<Uint8Array>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(bytes("schema"));
    const started = startNewDeviceDownloads({
      download,
      fetchSchema,
      isNew: Promise.resolve(true),
      versions: Promise.resolve(versions),
    });

    await settle();
    await expect(started.fetchSchema()).resolves.toEqual(bytes("schema"));
    await expect(
      started.download(versions.base.path, () => undefined),
    ).resolves.toEqual(bytes("base"));
    expect(fetchSchema).toHaveBeenCalledTimes(2);
    expect(download).toHaveBeenCalledTimes(2);
  });

  it("starts no game data without a list of it", async () => {
    const { download, fetchSchema } = start({ list: null });

    await settle();
    expect(fetchSchema).toHaveBeenCalledTimes(1);
    expect(download).not.toHaveBeenCalled();
  });
});
