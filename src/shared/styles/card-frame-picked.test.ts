import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/*
 * The card you have open keeps its own frame and takes the blue of every
 * pick round it (picked on 2026-11-29). It never turns a deeper shade of
 * its type, and its ring stands apart from a drop target's.
 */
const utilities = fs.readFileSync(
  path.join(process.cwd(), "src/shared/styles/app-utilities.css"),
  "utf8",
);

const bodyOf = (utility: string) => {
  const body = new RegExp(`@utility ${utility} \\{([^}]*)\\}`).exec(
    utilities,
  )?.[1];

  if (!body) throw new Error(`${utility} is not defined`);

  return body.replace(/\s+/g, " ");
};

const backgroundOf = (utility: string) =>
  /background-color: ([^;]*);/.exec(bodyOf(utility))?.[1];

describe("card-frame-picked", () => {
  it("keeps the frame's own colour", () => {
    expect(backgroundOf("card-frame-picked")).toBe(backgroundOf("card-frame"));
  });

  it("is ringed in the blue of every pick, with a white gap", () => {
    const body = bodyOf("card-frame-picked");

    expect(body).toContain("var(--calm)");
    expect(body).toContain("0 0 0 2px var(--surface)");
    expect(body).not.toContain("var(--ink)");
  });
});
