import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it } from "vitest";

/*
 * The component list check run on a small made-up project, so it is seen to
 * fail on a component the list forgets and on a row for one that is gone.
 */
const scriptPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "check-component-list.mjs",
);

let projectDir;

const write = (file, text) => {
  const target = path.join(projectDir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text);
};

const runCheck = () =>
  spawnSync(process.execPath, [scriptPath, projectDir], { encoding: "utf8" });

const makeProject = (list) => {
  projectDir = fs.mkdtempSync(path.join(os.tmpdir(), "component-list-"));
  write(
    "src/shared/components/ui/button.tsx",
    "export const Button = () => null;\nexport const buttonVariants = () => '';\n",
  );
  write(
    "src/modules/reference/features/pokemon/components/pokemon-card.tsx",
    "export function PokemonCard() { return null; }\nexport type PokemonCardProps = {};\n",
  );
  write(
    "src/modules/reference/features/pokemon/model/pokemon-name.tsx",
    "export const PokemonName = () => null;\n",
  );
  write(
    "src/modules/mainline/shared/components/play-row.tsx",
    "const PlayRow = () => null;\nexport { PlayRow };\n",
  );
  write(".claude/skills/voydex-components/SKILL.md", list);
};

afterEach(() => {
  fs.rmSync(projectDir, { recursive: true, force: true });
});

describe("component list check", () => {
  it("passes when every shared component has a row", () => {
    makeProject(
      "| Job | Component |\n| --- | --- |\n| Act | `Button` |\n| Look up | `PokemonCard` |\n| A Play | `PlayRow` |\n",
    );

    const result = runCheck();

    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  });

  it("fails on a shared component the list forgets", () => {
    makeProject("| Job | Component |\n| --- | --- |\n| Act | `Button` |\n");

    const result = runCheck();

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("PokemonCard");
    expect(result.stderr).toContain("PlayRow");
    /* Outside a components folder, lower-case helpers and types: not components. */
    expect(result.stderr).not.toContain("PokemonName");
    expect(result.stderr).not.toContain("buttonVariants");
    expect(result.stderr).not.toContain("PokemonCardProps");
  });

  it("fails on a row for a component that is gone", () => {
    makeProject(
      "| Job | Component |\n| --- | --- |\n| Act | `Button` |\n| Look up | `PokemonCard` |\n| A Play | `PlayRow` |\n| Old | `FancySelect` |\n",
    );

    const result = runCheck();

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("FancySelect");
  });

  /* A shared component file, in its family's folder and that family's list. */
  const listRow = (name) =>
    `| Job | Component | Never |\n| --- | --- | --- |\n| A job | \`${name}\` | \`Button\` |\n`;
  const makeFamilyProject = (file, families) => {
    makeProject(
      "| Job | Component |\n| --- | --- |\n| Act | `Button` |\n| Look up | `PokemonCard` |\n| A Play | `PlayRow` |\n",
    );
    write(file, "export function BackLink() { return null; }\n");
    for (const family of families) {
      write(
        `.claude/skills/voydex-components/references/${family}.md`,
        listRow("BackLink"),
      );
    }
  };

  it("passes on a shared component in the family folder that lists it", () => {
    makeFamilyProject("src/shared/components/actions/back-link.tsx", [
      "actions",
    ]);

    const result = runCheck();

    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  });

  it("fails on a file directly in the shared components folder", () => {
    makeFamilyProject("src/shared/components/back-link.tsx", ["actions"]);
    write("src/shared/components/tab-pill.ts", "export const pill = '';\n");

    const result = runCheck();

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("outside a family folder");
    expect(result.stderr).toContain("src/shared/components/back-link.tsx");
    expect(result.stderr).toContain("src/shared/components/tab-pill.ts");
    /* The primitives have their own folder. */
    expect(result.stderr).not.toContain("ui/button.tsx");
  });

  it("fails on a folder that is not a family", () => {
    makeFamilyProject("src/shared/components/brand/back-link.tsx", ["actions"]);

    const result = runCheck();

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("outside a family folder");
    expect(result.stderr).toContain(
      "src/shared/components/brand/back-link.tsx",
    );
  });

  it("fails on a component in another family's folder", () => {
    makeFamilyProject("src/shared/components/page/back-link.tsx", ["actions"]);

    const result = runCheck();

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("another family's folder");
    expect(result.stderr).toContain(
      "src/shared/components/page/back-link.tsx  belongs in actions",
    );
  });

  it("takes either folder when two families list a file's components", () => {
    makeFamilyProject("src/shared/components/page/back-link.tsx", [
      "actions",
      "page",
    ]);

    expect(runCheck().status).toBe(0);
  });
});
