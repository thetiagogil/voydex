import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { catalogue } from "../../catalogue/data/catalogue";
import { GalleryPiece } from "./gallery-piece";

describe("GalleryPiece", () => {
  it("opens a piece nobody has drawn on its words", () => {
    const family = catalogue[0]!;
    const entry = family.entries[0]!;

    /* No samples around it, so nothing is drawn. */
    const markup = renderToStaticMarkup(
      <GalleryPiece entry={entry} family={family} />,
    );

    expect(markup).toContain("No picture yet");
    expect(markup).toMatch(/aria-expanded="true"[^>]*>[^]*Options/);
    expect(markup).not.toContain('aria-expanded="false"');
  });
});
