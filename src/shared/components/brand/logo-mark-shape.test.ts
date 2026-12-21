import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import logoMarkShape from "./logo-mark-shape.json";

/*
 * The bar's logo and every app icon are drawn from one V. A changed shape
 * needs `npm run icons:generate`, or the tab and the installed app would
 * show the old V.
 */
const read = (file: string) =>
  fs.readFileSync(path.join(process.cwd(), file), "utf8");

describe("logo mark shape", () => {
  it("is the V the app icon is drawn from", () => {
    expect(read("public/brand/voydex-app-icon.svg")).toContain(
      `d="${logoMarkShape.path}"`,
    );
  });

  it("is named in the manifest's icons", () => {
    const manifest = read("src/app/manifest.ts");

    for (const icon of [
      "/brand/icon-192.png",
      "/brand/icon-512.png",
      "/brand/icon-maskable-512.png",
      "/brand/voydex-app-icon.svg",
    ]) {
      expect(manifest).toContain(icon);
      expect(fs.existsSync(path.join(process.cwd(), "public", icon))).toBe(
        true,
      );
    }
  });
});
