import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SheetSection } from "./sheet-section";

describe("SheetSection", () => {
  it("heads a part of a sheet with a title", () => {
    const markup = renderToStaticMarkup(
      <SheetSection title="Moves">four of them</SheetSection>,
    );

    expect(markup).toMatch(/<h3 class="title-card">Moves<\/h3>/);
  });

  it("heads a part inside a card with a small label, never a section title", () => {
    const markup = renderToStaticMarkup(
      <SheetSection heading="label" title="The battle here">
        Erika
      </SheetSection>,
    );

    expect(markup).toMatch(/<h3 class="[^"]*copy-label[^"]*">The battle here</);
    expect(markup).not.toContain("title-card");
    /* In Nunito: an h3 is Baloo 2 by default, and a label is under 16px. */
    expect(markup).toMatch(/<h3 class="[^"]*font-sans[^"]*">The battle here</);
  });
});
