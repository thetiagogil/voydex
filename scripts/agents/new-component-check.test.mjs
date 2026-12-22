import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

const scriptPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "new-component-check.mjs",
);
const newSheet = "src/modules/mainline/features/plays/map-note-sheet.tsx";

let dir;

/* `TMPDIR` keeps what the hook remembers inside the test. */
const run = (toolInput) =>
  spawnSync(process.execPath, [scriptPath], {
    encoding: "utf8",
    env: { ...process.env, TMPDIR: dir },
    input: JSON.stringify({
      cwd: dir,
      session_id: "test",
      tool_input: toolInput,
    }),
  });

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "new-component-"));
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("a new component file", () => {
  it("stops once, showing the pieces that match its name", () => {
    const first = run({ file_path: path.join(dir, newSheet) });

    expect(first.status).toBe(2);
    expect(first.stderr).toContain("`OverlaySheet`");
    expect(run({ file_path: path.join(dir, newSheet) }).status).toBe(0);
  });

  it("stops a shell command that writes one", () => {
    expect(run({ command: `cat > ${newSheet} <<'EOF'` }).status).toBe(2);
  });

  it("lets through a file that exists, one that is no component and other commands", () => {
    const file = path.join(dir, newSheet);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "");

    expect(run({ file_path: file }).status).toBe(0);
    expect(run({ file_path: path.join(dir, "src/a.test.tsx") }).status).toBe(0);
    expect(run({ command: "git status" }).status).toBe(0);
  });
});
