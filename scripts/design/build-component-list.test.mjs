import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

/*
 * The generated component list, written to a made-up project, so the check
 * is seen to fail on a file edited by hand and on one no family gives.
 */
const scriptPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "build-component-list.mts",
);
const listDir = ".claude/skills/voydex-components/references";

let projectDir;

const run = (...args) =>
  spawnSync(
    process.execPath,
    ["--import", "tsx", scriptPath, projectDir, ...args],
    { encoding: "utf8" },
  );

beforeEach(() => {
  projectDir = fs.mkdtempSync(path.join(os.tmpdir(), "component-list-"));
  fs.mkdirSync(path.join(projectDir, listDir), { recursive: true });
});

afterEach(() => {
  fs.rmSync(projectDir, { recursive: true, force: true });
});

describe("component list build", () => {
  it("writes a file per family that the check then passes", () => {
    expect(run("--check").status).toBe(1);
    expect(run().status).toBe(0);

    const result = run("--check");

    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
    expect(fs.readdirSync(path.join(projectDir, listDir))).toHaveLength(11);
  });

  it("fails on a family file edited by hand", () => {
    run();
    fs.appendFileSync(
      path.join(projectDir, listDir, "actions.md"),
      "| A new job | `Button` |\n",
    );

    const result = run("--check");

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("npm run components:build");
    expect(result.stderr).toContain("actions.md");
    expect(result.stderr).not.toContain("fields.md");
  });

  it("fails on a file no family in the catalogue gives", () => {
    run();
    fs.writeFileSync(path.join(projectDir, listDir, "widgets.md"), "# Mine\n");

    const result = run("--check");

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("widgets.md");
  });
});
