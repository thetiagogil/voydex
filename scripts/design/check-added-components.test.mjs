import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it } from "vitest";

/* The pull request check on a made-up branch that adds a few files. */
const scriptPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "check-added-components.mjs",
);
const card = "src/modules/mainline/features/plays/map-card.tsx";

let projectDir;

const run = (added, components) => {
  projectDir = fs.mkdtempSync(path.join(os.tmpdir(), "added-components-"));
  for (const file of added) {
    const target = path.join(projectDir, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, "export const MapCard = () => <div />;");
  }
  fs.writeFileSync(path.join(projectDir, "added.txt"), added.join("\n"));
  fs.writeFileSync(
    path.join(projectDir, "body.md"),
    `## What changed\n\nMapCard is a new card for the map\n\n## Components\n\n${components}\n\n## How to check\n\nOpen MapCard on the map page\n`,
  );

  return spawnSync(process.execPath, [scriptPath, "body.md", "added.txt"], {
    cwd: projectDir,
    encoding: "utf8",
  });
};

afterEach(() => {
  fs.rmSync(projectDir, { recursive: true, force: true });
});

describe("the reason for a new component", () => {
  it.each([
    "Reused: Card\nExtended:\nAdded: `MapCard`: no other card holds a map",
    "Reused: Card\n\n**Added:**\n\n- `MapCard`: no other card holds a map",
  ])("passes with a line that names it and says why", (components) => {
    const result = run([card], components);

    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  });

  it.each([
    "Reused:\nExtended:\nAdded:",
    "Reused: `MapCard`: no other card holds a map\nAdded:",
    "Added: `MapCard`",
    "Added:\n<!-- `MapCard`: no other card holds a map -->",
  ])("fails without one: %s", (components) => {
    const result = run([card], components);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(`MapCard  ${card}`);
  });

  it("asks nothing for a route, a test, a gallery sample or no component", () => {
    const result = run(
      [
        "src/app/map/page.tsx",
        "src/shared/map-card.test.tsx",
        "src/app/(system)/gallery/samples/map-samples.tsx",
        "scripts/map.mjs",
      ],
      "Added:",
    );

    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  });
});
