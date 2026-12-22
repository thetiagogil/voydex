import { describe, expect, it } from "vitest";

import { catalogue } from "@/features/system/catalogue/data/catalogue";
import { searchCatalogue } from "@/features/system/catalogue/utils/search-catalogue";

import { describeSearch, shownMatches } from "./component-finder.mjs";

const search = (query: string) =>
  describeSearch({
    catalogue,
    fileOf: (name) =>
      name === "BackLink" ? "src/shared/back-link.tsx" : undefined,
    matches: searchCatalogue(catalogue, query),
    query,
  });

describe("describeSearch", () => {
  it("prints the job, the options, the phone note and the file", () => {
    const [first] = search("BackLink").split("\n\n");

    expect(first).toContain("`BackLink`  [Actions and links]");
    expect(first).toContain("Job      The way back");
    expect(first).toContain("Options  Outlined button with the back arrow");
    expect(first).toContain("Phone    Drawn the same");
    expect(first).toContain('Never    A link reading only "Back"');
    expect(first).toContain("File     src/shared/back-link.tsx");
  });

  it("says when a piece is a part no screen uses", () => {
    expect(search("LoadingBandRoom")).toContain(
      "Part     Another piece draws it.",
    );
    expect(search("BackLink").split("\n\n")[0]).not.toContain("Part  ");
  });

  it("prints only the best few and counts the rest", () => {
    const blocks = search("list").split("\n\n");

    expect(blocks).toHaveLength(shownMatches + 1);
    expect(blocks.at(-1)).toMatch(/^\d+ weaker matches not shown\.$/);
  });

  it("says when nothing fits and points to the families", () => {
    const text = search("zebra");

    expect(text).toContain('No component found for "zebra".');
    for (const family of catalogue) {
      expect(text).toContain(`references/${family.id}.md`);
    }
  });
});
