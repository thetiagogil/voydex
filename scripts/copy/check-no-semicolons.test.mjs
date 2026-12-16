import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it } from "vitest";

/*
 * The semicolon check run on a small made-up project, so it is seen to fail
 * on a semicolon in seed or app text and to pass the ones in code.
 */
const scriptPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "check-no-semicolons.mjs",
);

let projectDir;

const write = (file, text) => {
  const target = path.join(projectDir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text);
};

const runCheck = () =>
  spawnSync(process.execPath, [scriptPath, projectDir], { encoding: "utf8" });

const makeProject = () => {
  projectDir = fs.mkdtempSync(path.join(os.tmpdir(), "no-semicolons-"));
  write(
    "database/seeds/01_encounters.sql",
    [
      "-- A comment may say this; that.",
      "INSERT INTO reference.pokemon_encounters (id, condition)",
      "VALUES",
      "  (1, 'After you beat him, pick one'),",
      "  (2, 'Pick one. The rest join you after the story');",
      "CREATE FUNCTION f () RETURNS void LANGUAGE sql AS $$ SELECT 1; $$;",
      "",
    ].join("\n"),
  );
  write(
    "database/seeds/02_pokedex.sql",
    "INSERT INTO reference.pokemon_pokedex_texts (id, entry_text) VALUES (1, 'The game''s own words; kept as written.');\n",
  );
  write(
    "src/page.tsx",
    [
      "const style = 'position:absolute;top:0';",
      "export const Page = () => (",
      "  <p>",
      "    It isn&apos;t affiliated with &quot;Mac&quot; or anyone.",
      "  </p>",
      ");",
      "",
    ].join("\n"),
  );
};

afterEach(() => {
  fs.rmSync(projectDir, { force: true, recursive: true });
});

describe("check-no-semicolons", () => {
  it("passes semicolons in code, comments, entities and the games' quoted words", () => {
    makeProject();

    const result = runCheck();

    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  });

  it("fails on a semicolon in a seed's text", () => {
    makeProject();
    write(
      "database/seeds/03_gifts.sql",
      "INSERT INTO reference.pokemon_encounters (id, condition) VALUES (3, 'After you enter the Hall of Fame and meet Zinnia; pick one');\n",
    );

    const result = runCheck();

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      "database/seeds/03_gifts.sql:1: After you enter the Hall of Fame and meet Zinnia; pick one",
    );
  });

  it("fails on a semicolon in the app's words, in a string or between JSX pieces", () => {
    makeProject();
    write(
      "src/tip.ts",
      "export const tip = (count: number) => `Every Pokémon needs its typing; ${count} have one.`;\n",
    );
    write(
      "src/stat.tsx",
      "export const Stat = ({ ms }: { ms: string }) => <p>{'Schema'}; database {ms}</p>;\n",
    );

    const result = runCheck();

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("src/tip.ts:1:");
    expect(result.stderr).toContain("src/stat.tsx:1: ; database");
  });

  it("leaves test files alone", () => {
    makeProject();
    write("src/page.test.ts", "const sql = 'one; two';\n");

    expect(runCheck().status).toBe(0);
  });
});
