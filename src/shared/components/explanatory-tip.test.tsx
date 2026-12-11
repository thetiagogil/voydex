import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ExplanatoryTip } from "./explanatory-tip";

describe("ExplanatoryTip", () => {
  it("lets a name open its own tip, with a dotted line and no info icon", () => {
    const markup = renderToStaticMarkup(
      <ExplanatoryTip content="Powers up Fire-type moves in a pinch.">
        Blaze
      </ExplanatoryTip>,
    );

    expect(markup).toMatch(/^<span /);
    expect(markup).toContain('role="button"');
    expect(markup).toContain('tabindex="0"');
    expect(markup).toContain('aria-haspopup="dialog"');
    expect(markup).toContain("underline decoration-dotted");
    expect(markup).toContain(">Blaze</span>");
    expect(markup).not.toContain("aria-label");
    expect(markup).not.toContain("Powers up");
  });

  it("names the words for a screen reader only when asked", () => {
    const markup = renderToStaticMarkup(
      <ExplanatoryTip content="Reward" triggerLabel="12 of 30 found, and more">
        12 of 30 found
      </ExplanatoryTip>,
    );

    expect(markup).toContain('aria-label="12 of 30 found, and more"');
  });

  it("keeps a picker row's faint info icon for touch screens only", () => {
    const markup = renderToStaticMarkup(
      <ExplanatoryTip inert content="Effect" triggerVariant="subtle" />,
    );

    expect(markup).toContain("pointer-fine:hidden");
    expect(markup).toContain('aria-hidden="true"');
  });
});
