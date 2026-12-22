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
      id: "tile",
      level: "inside",
      job: "A block",
      names: [],
      never: ["A hand-drawn fill"],
      options: ["24px corners"],
      phone: "Same on a phone.",
      use: "`tile` class",
    },
  ],
  guides: [
    {
      picks: [
        { id: "back-link", when: "Back" },
        { id: "date-picker", use: "`Calendar`", when: "A day" },
      ],
      question: "Which one?",
    },
  ],
  home: "src/shared/components/actions",
  id: "actions",
  seeAlso: ["date-picker"],
  title: "Actions",
};
const other: CatalogueFamily = {
  entries: [
    {
      id: "date-picker",
      job: "A day",
      names: ["DatePicker"],
      never: ["A raw date input"],
      options: ["Clearable"],
      phone: "Same on a phone.",
    },
  ],
  home: "src/shared/components/fields",
  id: "fields",
  title: "Fields",
};

describe("renderFamilyMarkdown", () => {
  const lines = renderFamilyMarkdown(family, [family, other]).split("\n");

  it("says it is generated, under its title", () => {
    expect(lines[0]).toBe("# Actions");
    expect(lines).toContain(catalogueNotice);
  });

  it("keeps the component in the second column, where the check reads it", () => {
    expect(lines).toContain(
      "| The way back | `BackLink`, `Link` | `sm \\| lg`; says where it leads | Same on a phone. | A link reading only Back; a bare arrow |",
    );
  });

  it("names a class in words", () => {
    expect(lines).toContain(
      "| A block | `tile` class | 24px corners | Same on a phone. | A hand-drawn fill |",
    );
  });

  it("says which piece to pick, and whose family another one's is", () => {
    expect(lines).toContain("**Which one?**");
    expect(lines).toContain("- Back: `BackLink`");
    expect(lines).toContain("- A day: `Calendar` (Fields)");
    expect(lines).toContain(
      "See also, in another family: `DatePicker` (Fields).",
    );
  });

  it("keeps the parts no screen uses in a table of their own, last", () => {
    const first = lines.indexOf("## Use these first");
    const inside = lines.indexOf("## Inside parts");

    expect(first).toBeGreaterThan(0);
    expect(inside).toBeGreaterThan(first);
    expect(
      lines.findIndex((line) => line.startsWith("| A block")),
    ).toBeGreaterThan(inside);
  });
});
