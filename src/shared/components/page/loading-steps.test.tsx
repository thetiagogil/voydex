import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LoadingSteps } from "@/shared/components/page/loading-steps";

describe("LoadingSteps", () => {
  it("is one bar for the whole wait, with its figure and what it is doing", () => {
    const markup = renderToStaticMarkup(
      <LoadingSteps
        title="Opening your Plays"
        step="Downloading Voydex, 2.4 of 5.6 MB"
        percent={43}
        showFigure
        detail="This happens once."
      />,
    );

    expect(markup.match(/role="progressbar"/g)).toHaveLength(1);
    expect(markup).toContain('aria-label="Opening your Plays"');
    expect(markup).toContain('aria-valuenow="43"');
    expect(markup).toContain(">43%<");
    expect(markup).toContain("Downloading Voydex, 2.4 of 5.6 MB");
    expect(markup).toContain("This happens once.");
    expect(markup).not.toContain("Step ");
  });

  it("shows the bar alone for a wait too short to read a figure", () => {
    const markup = renderToStaticMarkup(
      <LoadingSteps
        title="Opening your Plays"
        step="Getting your pages ready"
        percent={60}
      />,
    );

    expect(markup).toContain('aria-valuenow="60"');
    expect(markup).not.toContain("60%<");
    /* As thick as with its figure, so nothing moves if one comes. */
    expect(markup).toContain("h-5");
  });
});
