import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { appIcons, getWayIcon } from "@/shared/domain/icons/app-icons";
import { wayIcons } from "@/shared/domain/icons/way-icons";

const seed = readFileSync(
  "database/seeds/02_reference/14_locations/001_encounter_ways.sql",
  "utf8",
);
const waySlugs = [...seed.matchAll(/^\s*\(\d+, '([^']+)'/gm)].map(
  (match) => match[1]!,
);

/* The drawing alone: a mask's id differs every time. */
const drawing = (Icon: (typeof wayIcons)[keyof typeof wayIcons]) =>
  renderToStaticMarkup(<Icon />)
    .replace(/ data-drawn-icon="[^"]+"/, "")
    .replace(/(id="|url\(#)[^")]+/g, "$1");

describe("wayIcons", () => {
  it("reads the ways from the seed", () => {
    expect(waySlugs.length).toBeGreaterThanOrEqual(35);
  });

  it.each(waySlugs)("draws %s", (slug) => {
    expect(getWayIcon(slug)).not.toBe(appIcons.product.location);
  });

  it("never gives two ways the same icon", () => {
    const drawings = Object.values(wayIcons).map(drawing);

    expect(new Set(drawings).size).toBe(drawings.length);
  });

  it("shows a place's pin for a way without one", () => {
    expect(getWayIcon("not-a-way")).toBe(appIcons.product.location);
  });
});
