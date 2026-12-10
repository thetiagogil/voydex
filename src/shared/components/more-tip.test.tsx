import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MoreTip } from "./more-tip";
import { TipCard } from "./tip-parts";

const render = (props: Partial<Parameters<typeof MoreTip>[0]> = {}) =>
  renderToStaticMarkup(
    <MoreTip count={4} content={<TipCard>Route 4</TipCard>} {...props} />,
  );

describe("MoreTip", () => {
  it("makes the words a button that opens a tip, on a tap as on hover", () => {
    const markup = render();

    expect(markup).toMatch(/^<button type="button"/);
    expect(markup).toContain('data-slot="popover-trigger"');
    expect(markup).toContain('data-more-tip=""');
    expect(markup).toContain('aria-haspopup="dialog"');
    expect(markup).toContain('aria-expanded="false"');
    expect(markup).toContain(">4 more</button>");
  });

  it("shows it can be opened before any hover: bold, with a dotted line", () => {
    const markup = render();

    expect(markup).toContain("font-bold");
    expect(markup).toContain("underline decoration-dotted");
    expect(markup).toContain("focus-ring");
  });

  it("keeps the rest closed until it is opened", () => {
    expect(render()).not.toContain("Route 4");
  });

  it("takes its own words, and a name that starts with them", () => {
    const markup = render({
      children: "12 other types",
      count: 12,
      label: "12 other types that hit normally",
    });

    expect(markup).toContain(">12 other types</button>");
    expect(markup).toContain('aria-label="12 other types that hit normally"');
  });
});
