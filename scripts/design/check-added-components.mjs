#!/usr/bin/env node

/*
 * Fails when a pull request adds a component file and its description gives
 * no reason. The "Added" lines of the Components section name each new
 * component and say why no existing piece could do its job:
 *
 *   node scripts/design/check-added-components.mjs body.md [added-files.txt]
 *
 * GitHub gives both files. On the Mac, leave the second out before opening
 * the pull request: the files this branch adds to `main` are read from git.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { exportsOf, isNewComponentPath } from "./shared-components.mjs";

const rootDir = process.cwd();
const [bodyPath, addedPath] = process.argv.slice(2);

if (!bodyPath) {
  console.error(
    "Give the pull request's description: node scripts/design/check-added-components.mjs body.md",
  );
  process.exit(1);
}

const readAddedFromGit = () => {
  const { status, stderr, stdout } = spawnSync(
    "git",
    ["diff", "--diff-filter=A", "-M", "--name-only", "origin/main...HEAD"],
    { cwd: rootDir, encoding: "utf8" },
  );
  if (status !== 0) throw new Error(stderr);
  return stdout;
};

const added = (
  addedPath ? fs.readFileSync(addedPath, "utf8") : readAddedFromGit()
)
  .split("\n")
  .map((file) => file.trim())
  .filter((file) => file && isNewComponentPath(file))
  .filter((file) => fs.existsSync(path.join(rootDir, file)))
  .map((file) => ({ file, names: exportsOf(rootDir, file) }))
  .filter(({ names }) => names.length);

/* The Components section's lines from "Added" on, without the template's hints. */
const readReasons = (body) => {
  const text = body.replace(/\r/g, "").replace(/<!--[\s\S]*?-->/g, "");
  const [, section = ""] = text.split(/^##\s+Components\s*$/m);
  const [ours] = section.split(/^##\s/m);
  const start = ours.search(/^\W*Added\b/m);

  return start < 0 ? [] : ours.slice(start).split("\n");
};

/* A reason is words of its own, beside the names. */
const leastWords = 4;
const isReason = (line) =>
  line
    .replace(/^\W*Added\b/, "")
    .replace(/`[^`]*`/g, "")
    .split(/\s+/)
    .filter((word) => /[a-z]{2,}/i.test(word)).length >= leastWords;

const reasons = readReasons(fs.readFileSync(bodyPath, "utf8")).filter(isReason);
const unexplained = added.filter(
  ({ names }) =>
    !reasons.some((line) =>
      names.some((name) => new RegExp(`\\b${name}\\b`).test(line)),
    ),
);

if (unexplained.length) {
  console.error(
    'New components with no reason in the pull request. In its Components section, under "Added:", give each a line that names it and says why no existing piece could do its job:',
  );
  for (const { file, names } of unexplained) {
    console.error(`  ${names[0]}  ${file}`);
  }
  console.error(
    '\nSearch first: npm run components:find "the job". After editing the description, run this check again (Re-run failed jobs).',
  );
  process.exit(1);
}

console.log(
  added.length
    ? `New components: ${added.length}, each with its reason.`
    : "New components: none.",
);
