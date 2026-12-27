import { isGzip } from "@/platform/local-db/gzip";

/*
 * PGlite's file system bundle, from the build's gzipped copy
 * (`scripts/database/pglite-bundle.mjs`): about 2 MB to download instead
 * of 6, since the host sends PGlite's own `.data` file uncompressed. A host
 * that unzips it on the way is fine too.
 */
export const readFsBundle = async (address: string) => {
  const response = await fetch(address);

  if (!response.ok) {
    throw new Error(`${address} answered ${response.status}.`);
  }

  const bytes = new Uint8Array(await response.arrayBuffer());

  return isGzip(bytes)
    ? new Response(
        new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
      ).blob()
    : new Blob([bytes]);
};
