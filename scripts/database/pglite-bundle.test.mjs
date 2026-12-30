import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  findOlderPgliteFiles,
  olderPgliteBundleAddress,
  olderPgliteFileCount,
  pgliteBundleAddress,
} from "./pglite-bundle.mjs";

const require = createRequire(import.meta.url);

const readFrom = (packageName, file) =>
  fs.readFileSync(path.join(path.dirname(require.resolve(packageName)), file));

const media = "/_next/static/media";

/* A build's files: both PGlites under the names the build gave them. */
const files = new Map([
  [`${media}/initdb.1.wasm`, readFrom("@electric-sql/pglite", "initdb.wasm")],
  [`${media}/pglite.1.wasm`, readFrom("@electric-sql/pglite", "pglite.wasm")],
  [`${media}/initdb.2.wasm`, readFrom("pglite-postgres-18", "initdb.wasm")],
  [`${media}/pglite.2.wasm`, readFrom("pglite-postgres-18", "pglite.wasm")],
  [pgliteBundleAddress(), Buffer.from("bundle")],
  [olderPgliteBundleAddress(), Buffer.from("older bundle")],
  ["/app", Buffer.from("page")],
]);

describe("findOlderPgliteFiles", () => {
  it("finds the older PGlite's files and none of the one the app runs on", () => {
    const found = findOlderPgliteFiles([...files.keys()], (address) =>
      files.get(address),
    );

    expect(found).toEqual([
      `${media}/initdb.2.wasm`,
      `${media}/pglite.2.wasm`,
      olderPgliteBundleAddress(),
    ]);
    expect(found).toHaveLength(olderPgliteFileCount);
  });
});
