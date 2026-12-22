#!/usr/bin/env node

/*
 * Fails when a screen redoes a job a shared piece already has
 * (`component-copies.mjs` says how that is found), unless `known-copies.mjs`
 * answers for it: a copy with its own issue to merge it, or two pieces that
 * look alike on purpose, with why.
 */

import path from "node:path";
import { fileURLToPath } from "node:url";

import { findCopies } from "./component-copies.mjs";
import { readComponentParts } from "./component-parts.mjs";
import { alike, filled, known } from "./known-copies.mjs";

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const { copies, stale } = findCopies(readComponentParts(rootDir), {
  alike,
  filled,
  known,
});

if (copies.length) {
  console.error(
    'Pieces that redo a job another piece has. Use the shared piece (npm run components:find "the job"), or give it the option:\n',
  );
  for (const { detail, pieces, rule } of copies) {
    console.error(`  ${rule}: ${pieces.map(({ name }) => name).join(" and ")}`);
    for (const { file, line } of pieces) console.error(`    ${file}:${line}`);
    console.error(`    ${detail}`);
  }
  console.error(
    "\nTwo pieces that are alike on purpose need their reason in scripts/design/known-copies.mjs.",
  );
}

if (stale.length) {
  console.error(
    "scripts/design/known-copies.mjs lists pieces that are no longer copies. Remove them:",
  );
  for (const name of stale) console.error(`  ${name}`);
}

if (copies.length || stale.length) process.exit(1);

console.log(
  `Component copies: none new, ${known.length} known groups left to merge.`,
);
