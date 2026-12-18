import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PartnerTile } from "./partner-tile";

const render = (picked?: boolean, layout?: "row" | "stack", tap = true) =>
  renderToStaticMarkup(
    <PartnerTile
      onClick={tap ? () => undefined : undefined}
      imageUrl={null}
      layout={layout}
      name="Sprigatito"
      picked={picked}
      primaryType={{ name: "Grass", slug: "grass" }}
      secondaryType={null}
    />,
  );

const checkSlot =
  /<span aria-hidden="true" class="text-select-ink flex size-4 shrink-0[^"]*">(.*?)<\/span>/;

describe("PartnerTile", () => {
  it("keeps the check's slot whether picked or not, so the types never move", () => {
    const picked = render(true, "row").match(checkSlot);
    const unpicked = render(false, "row").match(checkSlot);

    expect(picked?.[1]).toContain("<svg");
    expect(picked?.[1]).toContain("size-4");
    expect(unpicked).not.toBeNull();
    expect(unpicked?.[1]).toBe("");
  });

  it("says it is picked", () => {
    expect(render(true)).toContain('aria-pressed="true"');
    expect(render(false)).toContain('aria-pressed="false"');
  });

  it("has no pick or check where a tap records it at once", () => {
    const markup = render();

    expect(markup).not.toContain(`aria-pressed="`);
    expect(markup).not.toMatch(checkSlot);
  });

  it("stacks on a phone only in the stack layout", () => {
    expect(render(undefined, "stack")).toContain("flex-col");
    expect(render(undefined, "row")).not.toContain("flex-col");
  });
  it("only stands there without a tap: no button, still picked", () => {
    const markup = render(true, "row", false);

    expect(markup).not.toContain("<button");
    expect(markup).not.toContain(`aria-pressed="`);
    expect(markup).toContain("bg-select-soft");
    expect(markup).toMatch(checkSlot);
  });
});
