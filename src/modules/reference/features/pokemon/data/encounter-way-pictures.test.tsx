import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { encounterWayPictures } from "./encounter-way-pictures";

const seed = readFileSync(
  "database/seeds/02_reference/14_locations/001_encounter_ways.sql",
  "utf8",
);
const waySlugs = [...seed.matchAll(/^\s*\(\d+, '([^']+)'/gm)].map(
  (match) => match[1]!,
);

describe("encounterWayPictures", () => {
  it("reads the ways from the seed", () => {
    expect(waySlugs.length).toBeGreaterThanOrEqual(35);
  });

  it.each(waySlugs)("draws %s", (slug) => {
    expect(encounterWayPictures[slug]).toBeDefined();
  });

  it("never gives two ways the same shape", () => {
    const shapes = Object.values(encounterWayPictures).map(
      ({ body, details }) =>
        renderToStaticMarkup(
          <svg>
            {body}
            {details}
          </svg>,
        ),
    );

    expect(new Set(shapes).size).toBe(shapes.length);
  });
});
