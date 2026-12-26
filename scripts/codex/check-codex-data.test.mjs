import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { findDataFilesProblem } from "./check-codex-data.mjs";

const temporaryDirs = [];

const builtFiles = {
  "codex-data/planner.json.gz": "",
  "codex-data/version-groups.json.gz": "",
  "game-data/versions.json": JSON.stringify({ schemaHash: "new" }),
  "local-db/schema-hash.txt": "new",
};

function publicDir(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "voydex-data-files-"));
  temporaryDirs.push(dir);
  for (const [file, contents] of Object.entries(files)) {
    const filePath = path.join(dir, file);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, contents);
  }
  return dir;
}

afterEach(() => {
  for (const dir of temporaryDirs.splice(0)) {
    fs.rmSync(dir, { force: true, recursive: true });
  }
});

describe("data files check", () => {
  it("says nothing when the files fit the schema", () => {
    expect(findDataFilesProblem(publicDir(builtFiles))).toBeNull();
  });

  it("warns when the game data was built for another schema", () => {
    const dir = publicDir({
      ...builtFiles,
      "game-data/versions.json": JSON.stringify({ schemaHash: "old" }),
    });

    expect(findDataFilesProblem(dir)).toContain("older than the database");
    expect(findDataFilesProblem(dir)).toContain(
      "npm run game-data:build && npm run codex:build",
    );
  });

  it("warns when the game data list can't be read", () => {
    const dir = publicDir({ ...builtFiles, "game-data/versions.json": "{" });

    expect(findDataFilesProblem(dir)).toContain("older than the database");
  });

  it.each([
    "codex-data/planner.json.gz",
    "codex-data/version-groups.json.gz",
    "game-data/versions.json",
  ])("warns when %s is missing", (missing) => {
    const files = Object.fromEntries(
      Object.entries(builtFiles).filter(([file]) => file !== missing),
    );

    expect(findDataFilesProblem(publicDir(files))).toContain("missing");
  });
});
