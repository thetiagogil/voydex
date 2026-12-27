#!/usr/bin/env node

/*
 * Warns before `npm run dev` when the built data files won't work:
 *
 * - Missing: without the Codex's files every Codex page is not found, the
 *   game pickers are empty and the Team Planner can't open. Without the game
 *   data files no device can set up.
 * - Old: the game data was built for another database schema than the one
 *   `device-schema.mjs` just wrote (a merge changed the schema), so a device
 *   refuses it: a new one can't open, and one already in use keeps saying
 *   its game data is out of date.
 *
 * It never fails, so the app still starts.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rebuild = "npm run game-data:build && npm run codex:build";

/* The Codex's game list, and the Team Planner's (newer: an older build lacks it). */
const markers = [
  "codex-data/version-groups.json.gz",
  "codex-data/planner.json.gz",
  "game-data/versions.json",
];

const readGameDataSchemaHash = (publicDir) => {
  try {
    return JSON.parse(
      fs.readFileSync(path.join(publicDir, "game-data/versions.json"), "utf8"),
    ).schemaHash;
  } catch {
    return null;
  }
};

/* What to say about the files in `publicDir`; null when they are fine. */
export function findDataFilesProblem(publicDir) {
  if (!markers.every((file) => fs.existsSync(path.join(publicDir, file)))) {
    return `The game data or Codex files are missing. Run this, then reload Voydex:\n\n  ${rebuild}`;
  }

  const schemaHash = fs
    .readFileSync(path.join(publicDir, "local-db/schema-hash.txt"), "utf8")
    .trim();

  if (readGameDataSchemaHash(publicDir) !== schemaHash) {
    return `The game data files are older than the database schema, so Voydex can't use them. Run this, then reload Voydex:\n\n  ${rebuild}`;
  }

  return null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problem = findDataFilesProblem(path.join(process.cwd(), "public"));

  if (problem) console.warn(`\n${problem}\n`);
}
