import { describe, expect, it } from "vitest";

import { catalogue } from "../data/catalogue";
import { readFamilyLevels } from "./family-levels";

describe("readFamilyLevels", () => {
  it("keeps every row once, the pieces to use first in front", () => {
    for (const family of catalogue) {
      const levels = readFamilyLevels(family);
      const shown = levels.flatMap(({ entries }) => entries);

      expect(levels[0]?.id).toBe("first");
      expect(shown).toHaveLength(family.entries.length);
      expect(new Set(shown)).toEqual(new Set(family.entries));
    }
  });

  it("leaves out a level with no rows", () => {
    const [entry] = catalogue[0].entries;

    expect(
      readFamilyLevels({ ...catalogue[0], entries: [entry] }).map(
        ({ id }) => id,
      ),
    ).toEqual(["first"]);
  });
});
