#!/usr/bin/env node

/*
 * Claude Code PreToolUse hook for the Bash tool (see .claude/settings.json).
 * Lets every command through except a `git push`, which first has to pass
 * the fast checks. A failure blocks the push (exit 2) and shows Claude the
 * first error lines.
 */

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const checks = ["design:check", "components:check", "typecheck"];
const shownLines = 30;

function readStdin() {
  return new Promise((resolve) => {
    let input = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (input += chunk));
    process.stdin.on("end", () => resolve(input));
  });
}

function isGitPush(command) {
  return /(^|[\s;&|(])git(\s+-\S+(\s+\S+)?)*\s+push(\s|$)/.test(command);
}

async function main() {
  let command = "";
  try {
    command = JSON.parse(await readStdin())?.tool_input?.command ?? "";
  } catch {
    return 0;
  }
  if (!isGitPush(command)) return 0;

  const rootDir =
    process.env.CLAUDE_PROJECT_DIR ||
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

  for (const check of checks) {
    const result = spawnSync("npm", ["run", "-s", check], {
      cwd: rootDir,
      encoding: "utf8",
    });
    if (result.status !== 0) {
      const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`
        .split("\n")
        .filter((line) => line.trim())
        .slice(0, shownLines)
        .join("\n");
      console.error(
        `Push blocked: npm run ${check} failed. Fix it, then push again.\n${output}`,
      );
      return 2;
    }
  }
  return 0;
}

process.exitCode = await main();
