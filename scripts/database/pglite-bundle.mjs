/*
 * PGlite's file system bundle (`pglite.data`, about 6 MB), gzipped by the
 * build into public/local-db/engine/ (about 2 MB). The host sends a `.data`
 * file as it is, so the device database reads this copy instead
 * (`local-db-worker.ts`). Its name changes with its content, so browsers
 * keep it without asking again (`public/_headers`). The older PGlite, which
 * reads data from before the last one (`older-local-db-worker.ts`), has its
 * own beside it.
 */

import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import zlib from "node:zlib";

const require = createRequire(import.meta.url);
const folder = "local-db/engine";

/* The PGlite the app runs on, and the one before it. */
const currentPackage = "@electric-sql/pglite";
const olderPackage = "pglite-postgres-18";

const readPackageFile = (packageName, file) =>
  fs.readFileSync(path.join(path.dirname(require.resolve(packageName)), file));

const readBundle = (packageName) => readPackageFile(packageName, "pglite.data");

/* The address the app reads a bundle from, named by its content. */
const addressOf = (bundle) => {
  const hash = createHash("sha256").update(bundle).digest("hex").slice(0, 16);

  return `/${folder}/pglite-${hash}.data.gz`;
};

export const pgliteBundleAddress = () => addressOf(readBundle(currentPackage));
export const olderPgliteBundleAddress = () =>
  addressOf(readBundle(olderPackage));

/*
 * What a new device downloads to run PGlite, in bytes, for the start
 * screen's bar (`engine-download.ts`): the gzipped bundle as it is sent,
 * and the WebAssembly unpacked (what the page reads) and packed (about what
 * the host sends).
 */
export const pgliteEngineSizes = () => {
  const wasm = readPackageFile(currentPackage, "pglite.wasm");

  return {
    bundle: zlib.gzipSync(readBundle(currentPackage), { level: 9 }).length,
    wasm: wasm.length,
    wasmDownload: zlib.gzipSync(wasm).length,
  };
};

/* The WebAssembly files a PGlite downloads beside its bundle. */
const engineFiles = ["initdb.wasm", "pglite.wasm"];

/* How many files of the build `findOlderPgliteFiles` finds. */
export const olderPgliteFileCount = engineFiles.length + 1;

/*
 * The older PGlite's downloads among a build's files, 6 MB that only a device
 * from before the last one ever needs: its bundle by address, its
 * WebAssembly by content, since the build renames it. `read` gives a file's
 * content by address.
 */
export const findOlderPgliteFiles = (addresses, read) => {
  const bundleAddress = olderPgliteBundleAddress();
  const engines = engineFiles.map((file) =>
    readPackageFile(olderPackage, file),
  );

  return addresses.filter(
    (address) =>
      address === bundleAddress ||
      (address.endsWith(".wasm") &&
        engines.some((engine) => engine.equals(read(address)))),
  );
};

/* Writes both gzipped bundles under `publicDir`, replacing any others. */
export function writePgliteBundles(publicDir) {
  const outputDir = path.join(publicDir, folder);

  fs.rmSync(outputDir, { force: true, recursive: true });
  fs.mkdirSync(outputDir, { recursive: true });

  for (const packageName of [currentPackage, olderPackage]) {
    const bundle = readBundle(packageName);

    fs.writeFileSync(
      path.join(publicDir, addressOf(bundle)),
      zlib.gzipSync(bundle, { level: 9 }),
    );
  }
}
