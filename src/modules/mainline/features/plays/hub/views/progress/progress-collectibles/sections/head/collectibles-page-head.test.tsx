import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { MainlinePlayCollectibleGroup } from "../../types";
import { CollectiblesPageHead } from "./collectibles-page-head";

const group = (id: number, name: string): MainlinePlayCollectibleGroup => ({
  entries: [],
  id,
  name,
  reward: null,
  slug: name.toLowerCase().replaceAll(" ", "-"),
  sortOrder: id,
});

const render = (groups: MainlinePlayCollectibleGroup[]) =>
  renderToStaticMarkup(
    <CollectiblesPageHead
      areaCount={1}
      completeAreaCount={0}
      group={groups[0]}
      groups={groups}
      onGroupChange={vi.fn()}
      stateByEntryId={new Map()}
    />,
  );

describe("CollectiblesPageHead", () => {
  it("folds more collectibles than fit on one row into a select", () => {
    const html = render([
      group(1, "Purple Ominous Stakes"),
      group(2, "Yellow Ominous Stakes"),
      group(3, "Green Ominous Stakes"),
      group(4, "Blue Ominous Stakes"),
    ]);

    expect(html).toContain('role="combobox"');
    expect(html).not.toContain("Yellow Ominous Stakes");
  });

  it("shows two collectibles side by side", () => {
    const html = render([group(1, "Zygarde Cells"), group(2, "Zygarde Cores")]);

    expect(html).not.toContain('role="combobox"');
    expect(html).toContain("Zygarde Cores");
  });

  it("offers nothing to pick when the game has one collectible", () => {
    const html = render([group(1, "Unown")]);

    expect(html).not.toContain('role="combobox"');
    expect(html).not.toContain("<button");
  });
});
