import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it } from "vitest";

/*
 * The control look check run on a small made-up project, so each rule is
 * seen to fail on a look set outside its component and to let layout
 * through.
 */
const scriptPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "check-control-looks.mjs",
);

let projectDir;

const write = (file, text) => {
  const target = path.join(projectDir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text);
};

const run = (files) => {
  projectDir = fs.mkdtempSync(path.join(os.tmpdir(), "control-looks-"));
  for (const [file, text] of Object.entries(files)) write(file, text);
  return spawnSync(process.execPath, [scriptPath, projectDir], {
    encoding: "utf8",
  });
};

const screen = "src/modules/mainline/features/plays/screen.tsx";

afterEach(() => {
  fs.rmSync(projectDir, { recursive: true, force: true });
});

describe("control look check", () => {
  it("lets a screen place a shared control", () => {
    const result = run({
      [screen]:
        '<Button className="mt-2 w-full max-md:hidden md:col-span-2 text-left" />',
    });

    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  });

  it("fails on a look set on a shared control, kept in a constant too", () => {
    const result = run({
      [screen]:
        'const tall = "h-12 rounded-sm";\nexport const A = () => <><Button className="md:h-10" /><SelectTrigger className={cn("w-40", tall)} /></>;',
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("<Button> md:h-10");
    expect(result.stderr).toContain("<SelectTrigger> h-12 rounded-sm");
  });

  it("fails on a button's look borrowed outside the shared components, kept in a constant too", () => {
    const result = run({
      [screen]:
        '<Link className={cn("mt-2", buttonVariants({ variant: "secondary" }))} />',
      "src/modules/mainline/features/plays/row.tsx":
        "const look = buttonVariants();\nexport const Row = () => <button className={look} />;",
      "src/modules/mainline/features/plays/placed.tsx":
        '<ButtonLink variant="secondary" className="mt-2 w-full" />',
      "src/shared/components/actions/button-link.tsx":
        "<Link className={buttonVariants()} />",
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("screen.tsx:1  borrowed look: <Link>");
    expect(result.stderr).toContain("row.tsx:2  borrowed look: <button>");
    expect(result.stderr).not.toContain("placed.tsx");
    expect(result.stderr).not.toContain("button-link.tsx");
  });

  it("fails on a raw button drawn as a control outside the shared components", () => {
    const result = run({
      [screen]: '<button className="h-9 rounded-full px-3" />',
      "src/shared/components/chip.tsx":
        '<button className="h-9 rounded-full px-3" />',
      "src/modules/mainline/features/plays/plain.tsx":
        '<button className="rounded-full" />',
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      "screen.tsx:1  hand-drawn control: <button>",
    );
    expect(result.stderr).not.toContain("chip.tsx");
    expect(result.stderr).not.toContain("plain.tsx");
  });

  it("fails on a look exported for others to wear, not in the primitives", () => {
    const result = run({
      "src/shared/components/row.tsx":
        'export const rowClassName = "min-h-16 rounded-sm px-3";\nexport const gridClassName = "grid gap-2";',
      "src/shared/components/ui/button.tsx":
        'export const buttonClassName = "h-9 rounded-full";',
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("rowClassName");
    expect(result.stderr).not.toContain("gridClassName");
    expect(result.stderr).not.toContain("buttonClassName");
  });

  it("fails on a control's look handed out by a plain file's function, not on one mark or colour", () => {
    const result = run({
      "src/shared/components/choices/tab-pill.ts":
        'export const getTabPillClassName = (isCurrent: boolean) => cn("h-9 rounded-full", isCurrent ? "bg-calm" : "bg-surface");',
      "src/modules/reference/features/pokemon/components/ring.ts":
        'export const ringClassName = "ring-calm ring-2";',
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      "tab-pill.ts:1  exported look: getTabPillClassName",
    );
    expect(result.stderr).not.toContain("ringClassName");
  });
});
