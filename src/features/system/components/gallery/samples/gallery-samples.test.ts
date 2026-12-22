import { describe, expect, it } from "vitest";

import { catalogue } from "../../../catalogue/data/catalogue";
import { gallerySamples } from "./gallery-samples";

describe("gallery samples", () => {
  it("each show a row of the catalogue", () => {
    const rows = new Set(
      catalogue.flatMap((family) => family.entries.map((entry) => entry.id)),
    );

    expect(Object.keys(gallerySamples).filter((id) => !rows.has(id))).toEqual(
      [],
    );
  });
});
