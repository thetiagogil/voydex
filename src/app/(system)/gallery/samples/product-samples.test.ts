import { describe, expect, it } from "vitest";

import { catalogue } from "@/features/system/catalogue/data/catalogue";
import { gallerySamples } from "@/features/system/components/gallery/samples/gallery-samples";

import { productSamples } from "./product-samples";

describe("product samples", () => {
  it("each show a row of the catalogue", () => {
    const rows = new Set(
      catalogue.flatMap((family) => family.entries.map((entry) => entry.id)),
    );

    expect(Object.keys(productSamples).filter((id) => !rows.has(id))).toEqual(
      [],
    );
  });

  it("leave no row of the catalogue without a picture", () => {
    const missing = catalogue
      .flatMap((family) => family.entries.map((entry) => entry.id))
      .filter((id) => !(id in productSamples) && !(id in gallerySamples));

    expect(missing).toEqual([]);
  });
});
