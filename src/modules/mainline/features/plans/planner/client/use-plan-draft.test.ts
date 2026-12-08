import { describe, expect, it } from "vitest";

import { readDraftPreviewMembers } from "./use-plan-draft";

describe("readDraftPreviewMembers", () => {
  it("keeps every type of a draft saved with all its types", () => {
    expect(
      readDraftPreviewMembers([
        {
          imageUrl: "lucario.webp",
          name: "Lucario",
          slot: 1,
          typeSlugs: ["fighting", "steel"],
        },
      ]),
    ).toEqual([
      {
        imageUrl: "lucario.webp",
        name: "Lucario",
        slot: 1,
        typeSlugs: ["fighting", "steel"],
      },
    ]);
  });

  it("reads an older draft's first type as its only type", () => {
    expect(
      readDraftPreviewMembers([
        { imageUrl: null, name: "Charmander", slot: 2, typeSlug: "fire" },
        { imageUrl: null, name: "Ditto", slot: 3, typeSlug: null },
      ]),
    ).toEqual([
      { imageUrl: null, name: "Charmander", slot: 2, typeSlugs: ["fire"] },
      { imageUrl: null, name: "Ditto", slot: 3, typeSlugs: [] },
    ]);
  });

  it("leaves out entries that are not members instead of the whole draft", () => {
    expect(
      readDraftPreviewMembers([
        null,
        "Pikachu",
        { imageUrl: null, name: "Pikachu", slot: 1, typeSlugs: ["electric"] },
      ]),
    ).toEqual([
      { imageUrl: null, name: "Pikachu", slot: 1, typeSlugs: ["electric"] },
    ]);
    expect(readDraftPreviewMembers(undefined)).toEqual([]);
  });
});
