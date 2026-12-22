#!/usr/bin/env node

/*
 * Claude Code PreToolUse hook for Write and Bash (see .claude/settings.json).
 * The first time a session is about to create a component file, it stops
 * (exit 2) and shows the pieces that already match the file's name. Trying
 * again goes through: by then the existing pieces have been read.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { readComponentParts, wordsOfName } from "../design/component-parts.mjs";
import { isNewComponentPath } from "../design/shared-components.mjs";

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const shownPieces = 5;
const shownParts = 5;

/* The files a shell command writes: `> file`, `tee file` and `touch file`. */
const writtenByShell = (command) =>
  [
    ...command.matchAll(
      /(?:>|\btee\s+(?:-a\s+)?|\btouch\s+)\s*["']?([^\s"'|;&<>()]+\.tsx)/g,
    ),
  ].map(([, file]) => file);

/* The path from `src/`, in this checkout or in another worktree of it. */
const fromSrc = (file) =>
  file
    .split(path.sep)
    .join("/")
    .match(/(?:^|\/)(src\/.+)$/)?.[1] ?? "";

const findAlikeParts = (file) => {
  const words = new Set(wordsOfName(path.basename(file, ".tsx")));

  return readComponentParts(rootDir)
    .parts.map((part) => ({
      part,
      same: new Set(wordsOfName(part.name).filter((word) => words.has(word)))
        .size,
    }))
    .filter(({ same }) => same >= Math.min(2, words.size))
    .sort((first, second) => second.same - first.same)
    .slice(0, shownParts)
    .map(({ part }) => `  ${part.name}  ${part.file}:${part.line}`);
};

const search = (query) =>
  spawnSync(
    process.execPath,
    [
      path.join(rootDir, "node_modules/tsx/dist/cli.mjs"),
      path.join(rootDir, "scripts/design/find-component.mts"),
      query,
    ],
    { cwd: rootDir, encoding: "utf8" },
  )
    .stdout.trim()
    .split("\n\n")
    .filter((piece) => piece.startsWith("`"));

/* By the whole name, then by its last word, which says the job (…-dialog). */
const findPieces = (file) => {
  const words = wordsOfName(path.basename(file, ".tsx"));

  return [
    ...new Set([...search(words.join(" ")), ...search(words.at(-1) ?? "")]),
  ].slice(0, shownPieces);
};

const main = () => {
  let input;
  try {
    input = JSON.parse(fs.readFileSync(0, "utf8"));
  } catch {
    return 0;
  }

  const { cwd = rootDir, session_id: session = "none", tool_input } = input;
  const candidates = tool_input?.file_path
    ? [tool_input.file_path]
    : writtenByShell(tool_input?.command ?? "");
  const created = candidates
    .map((file) => path.resolve(cwd, file))
    .filter(
      (file) => isNewComponentPath(fromSrc(file)) && !fs.existsSync(file),
    );
  if (!created.length) return 0;

  /* What this session was already shown, one path a line. */
  const seenPath = path.join(
    os.tmpdir(),
    `voydex-new-components-${session.replace(/[^\w-]/g, "")}`,
  );
  const seen = fs.existsSync(seenPath)
    ? fs.readFileSync(seenPath, "utf8").split("\n")
    : [];
  const unseen = created.filter((file) => !seen.includes(file));
  if (!unseen.length) return 0;

  fs.appendFileSync(seenPath, `${unseen.join("\n")}\n`);

  for (const file of unseen) {
    const alike = findAlikeParts(file);

    console.error(
      [
        `Not created yet: ${fromSrc(file)} is a new component. Does one of these already do its job?`,
        ...findPieces(file),
        ...(alike.length
          ? [["Parts with a name like it:", ...alike].join("\n")]
          : []),
      ].join("\n\n"),
    );
  }
  console.error(
    "\nUse one of them, or give it the option it lacks. Only if none can do the job, create the file again (it goes through now) and write why under Added in the pull request's Components section.",
  );
  return 2;
};

process.exitCode = main();
