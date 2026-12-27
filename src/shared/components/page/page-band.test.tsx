import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PageBand } from "./page-band";

describe("PageBand", () => {
  it("ends on a straight edge, with a mark or without", () => {
    for (const mark of [undefined, <span key="mark" />]) {
      expect(
        renderToStaticMarkup(
          <PageBand mark={mark}>
            <h1>Plays</h1>
          </PageBand>,
        ),
      ).not.toContain("rounded");
    }
  });

  it("carries no faint mark unless the page gives one", () => {
    const html = renderToStaticMarkup(
      <PageBand>
        <h1>Plays</h1>
      </PageBand>,
    );

    expect(html).not.toContain("<svg");
    expect(html).not.toContain("aria-hidden");
  });

  it("draws the page's own mark at its right edge", () => {
    const html = renderToStaticMarkup(
      <PageBand mark={<span data-mark />}>
        <h1>Voydex</h1>
      </PageBand>,
    );

    expect(html).toContain("data-mark");
    expect(html).toContain('aria-hidden="true"');
  });
});
