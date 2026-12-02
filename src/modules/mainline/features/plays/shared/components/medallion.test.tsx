import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Medallion } from "./medallion";

describe("Medallion", () => {
  it("centres a Pokémon's art on its ring, standing out evenly all round", () => {
    const markup = renderToStaticMarkup(
      <Medallion
        content={{
          imageUrl: "https://assets.test/rillaboom.webp",
          kind: "pokemon",
          name: "Rillaboom",
          type: "grass",
        }}
      />,
    );
    const art = /<img[^>]*class="([^"]*)"/.exec(markup)?.[1] ?? "";

    /* Larger than the ring, so the ring's grid would set it off to one side. */
    expect(art).toContain("size-14.5");
    expect(art).toContain("absolute");
    expect(art).toContain("top-1/2");
    expect(art).toContain("left-1/2");
    expect(art).toContain("-translate-1/2");
  });
});
