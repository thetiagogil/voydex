import { describe, expect, it } from "vitest";

import type { CatalogueFamily } from "@/features/system/catalogue/types";

import { findMisplaced } from "./component-homes.mjs";

const toFamily = (...names: string[]): CatalogueFamily => ({
  entries: names.map((name) => ({
    id: name,
    job: name,
    names: [name],
    never: ["Another"],
    options: ["One"],
    phone: "Same on a phone.",
  })),
  home: "src/shared/components/tips",
  id: "tips",
  title: "Tips",
});

describe("findMisplaced", () => {
  it("finds a row whose component lives in another family's folder", () => {
    const files = new Map([
      ["IconTip", "src/shared/components/tips/icon-tip.tsx"],
      ["PokemonTip", "src/modules/reference/pokemon-tip.tsx"],
      ["TipsyCard", "src/shared/components/tips-old/tipsy-card.tsx"],
    ]);

    expect(
      findMisplaced(
        [toFamily("IconTip", "PokemonTip", "TipsyCard")],
        files,
      ).map(({ name }) => name),
    ).toEqual(["PokemonTip", "TipsyCard"]);
  });

  it("lets a primitive sit in any family", () => {
    const files = new Map([
      ["Tooltip", "src/shared/components/ui/tooltip.tsx"],
    ]);

    expect(findMisplaced([toFamily("Tooltip")], files)).toEqual([]);
  });
});
