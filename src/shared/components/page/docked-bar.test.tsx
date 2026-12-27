import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DockedBar } from "./docked-bar";

describe("DockedBar", () => {
  it("ends on a thin line from edge to edge, not on a floating card's shadow", () => {
    const html = renderToStaticMarkup(
      <DockedBar scrollPadding="92px" title="Corviknight" trailing="Stats">
        Band
      </DockedBar>,
    );

    expect(html).toContain("bg-band border-dash border-b");
    expect(html).not.toContain("shadow-");
  });
});
