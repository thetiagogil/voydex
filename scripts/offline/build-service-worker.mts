#!/usr/bin/env node

/*
 * Writes the service worker, out/sw.js, after `next build` (npm runs it as
 * `postbuild`). It lists the files in out/ the app keeps for offline use
 * (`keptAddressFor`), without the older PGlite's, names the release by a hash of their content, and
 * bundles `src/platform/offline/service-worker.ts` with that list. See #274.
 */

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { build } from "esbuild";

import {
  isBuildFile,
  keptAddressFor,
  type OfflineRelease,
} from "@/platform/offline/offline-rules";

import {
  findOlderPgliteFiles,
  olderPgliteFileCount,
} from "../database/pglite-bundle.mjs";

const root = process.cwd();
const outDirectory = path.join(root, "out");
const workerSource = path.join(root, "src/platform/offline/service-worker.ts");
const offlinePage = "/offline";
const hashLength = 32;

const listFiles = (directory: string): string[] =>
  fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);

    return entry.isDirectory() ? listFiles(full) : [full];
  });

if (!fs.existsSync(outDirectory)) {
  throw new Error("out/ is missing: run npm run build first.");
}

const kept = new Map<string, string>();

for (const full of listFiles(outDirectory).sort()) {
  const relative = path.relative(outDirectory, full).split(path.sep).join("/");
  const address = keptAddressFor(relative);

  if (address) kept.set(address, full);
}

/*
 * The older PGlite stays out of the copy: a new device would download 6 MB
 * it never runs, on the same line as the one it waits for. A device from
 * before the last PGlite downloads it the one time it brings its data over.
 */
const olderPglite = findOlderPgliteFiles([...kept.keys()], (address: string) =>
  fs.readFileSync(kept.get(address) ?? ""),
);

if (olderPglite.length !== olderPgliteFileCount) {
  throw new Error(
    `Found ${olderPglite.length} of the older PGlite's ${olderPgliteFileCount} files in out/, so the offline copy would hold the rest.`,
  );
}

for (const address of olderPglite) kept.delete(address);

const hash = createHash("sha256");
let bytes = 0;
const files: string[] = [];
const hashes: Record<string, string> = {};

for (const [address, full] of kept) {
  const content = fs.readFileSync(full);

  hash.update(`${address}\n`).update(content);
  bytes += content.byteLength;
  files.push(address);

  if (!isBuildFile(address)) {
    hashes[address] = createHash("sha256")
      .update(content)
      .digest("hex")
      .slice(0, hashLength);
  }
}

if (!files.includes(offlinePage)) {
  throw new Error(`The offline page (${offlinePage}) is missing from out/.`);
}

/* The images site, as the build read it: GitHub sets it, a Mac has `.env.local`. */
try {
  process.loadEnvFile(".env.local");
} catch {
  /* No `.env.local` (GitHub): the workflow sets the address. */
}

const imagesUrl = URL.parse(process.env.NEXT_PUBLIC_ASSETS_URL ?? "");

const release: OfflineRelease = {
  files,
  hashLength,
  hashes,
  id: hash.digest("hex").slice(0, 16),
  imagesOrigin: imagesUrl?.origin ?? null,
  offlinePage,
};

await build({
  bundle: true,
  define: { __VOYDEX_RELEASE__: JSON.stringify(release) },
  entryPoints: [workerSource],
  format: "iife",
  legalComments: "none",
  logLevel: "warning",
  minify: true,
  outfile: path.join(outDirectory, "sw.js"),
  target: "es2020",
  tsconfig: path.join(root, "tsconfig.json"),
});

console.log(
  `Service worker: release ${release.id}, ${files.length} files kept offline (${(bytes / 1024 / 1024).toFixed(1)} MB).`,
);
