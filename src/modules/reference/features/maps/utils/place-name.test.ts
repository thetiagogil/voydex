import { describe, expect, it } from "vitest";

import { splitPlaceName } from "./place-name";

describe("splitPlaceName", () => {
  it("takes the routes a path joins out of its name", () => {
    expect(splitPlaceName("Underground Path (Routes 5 and 6)")).toEqual({
      name: "Underground Path",
      routes: "Routes 5 and 6",
    });
  });

  it("says every other place's name whole", () => {
    for (const name of [
      "Route 5",
      "Goldenrod Underground",
      "Mirage Cave (north of Route 124)",
      "Victory Road (Black 2 and White 2)",
    ]) {
      expect(splitPlaceName(name)).toEqual({ name, routes: null });
    }
  });
});
