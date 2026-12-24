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

const readBundle = (packageName) =>
  fs.readFileSync(
    path.join(path.dirname(require.resolve(packageName)), "pglite.data"),
  );

/* The address the app reads a bundle from, named by its content. */
const addressOf = (bundle) => {
  const hash = createHash("sha256").update(bundle).digest("hex").slice(0, 16);

  return `/${folder}/pglite-${hash}.data.gz`;
};

export const pgliteBundleAddress = () => addressOf(readBundle(currentPackage));
export const olderPgliteBundleAddress = () =>
  addressOf(readBundle(olderPackage));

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
