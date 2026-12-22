import { describe, expect, it } from "vitest";

import type { CatalogueFamily } from "@/features/system/catalogue/types";

import { catalogueNotice, renderFamilyMarkdown } from "./component-list.mjs";

const family: CatalogueFamily = {
  entries: [
    {
      id: "back-link",
      job: "The way back",
      names: ["BackLink", "Link"],
      never: ["A link reading only Back", "a bare arrow"],
      options: ["`sm | lg`", "says where it leads"],
      phone: "Same on a phone.",
    },
    {
      from: "mainline/shared",
      id: "tile",
      job: "A block",
      names: [],
      never: ["A hand-drawn fill"],
      options: ["24px corners"],
      phone: "Same on a phone.",
      use: "`tile` class",
    },
  ],
  id: "actions",
  title: "Actions",
};

describe("renderFamilyMarkdown", () => {
  const lines = renderFamilyMarkdown(family).split("\n");

  it("says it is generated, under its title", () => {
    expect(lines[0]).toBe("# Actions");
    expect(lines).toContain(catalogueNotice);
  });

  it("keeps the component in the second column, where the check reads it", () => {
    expect(lines).toContain(
      "| The way back | `BackLink`, `Link` | `sm \\| lg`; says where it leads | Same on a phone. | A link reading only Back; a bare arrow |",
    );
  });

  it("names a class in words, and where a product piece lives", () => {
    expect(lines).toContain(
      "| A block | `tile` class (`mainline/shared`) | 24px corners | Same on a phone. | A hand-drawn fill |",
    );
  });
});
