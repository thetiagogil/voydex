import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CornerRemoveButton } from "./corner-remove-button";

describe("CornerRemoveButton", () => {
  it("is the shared small icon button, outlined on white, not a drawn bubble", () => {
    const html = renderToStaticMarkup(
      <CornerRemoveButton label="Remove Nuzlocke" onClick={() => {}} />,
    );

    expect(html).toContain('data-slot="button"');
    expect(html).toContain('data-variant="secondary"');
    expect(html).toContain('data-size="icon-xs"');
    expect(html).toContain('aria-label="Remove Nuzlocke"');
    expect(html).not.toContain("bubble");
  });
});
