import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { PlayBrowseProgress } from "@/modules/mainline/features/plays/shared/types";

import { PlayCardProgress } from "./play-card-progress";

const progress: PlayBrowseProgress = {
  items: [
    { label: "Story", percent: 50 },
    { label: "Pokédex", percent: 30 },
  ],
  state: "available",
};

describe("PlayCardProgress", () => {
  it("is a thin bar with the average beside it, never a ring", () => {
    const markup = renderToStaticMarkup(
      <PlayCardProgress progress={progress} className="w-28" />,
    );

    expect(markup).toContain('role="progressbar"');
    expect(markup).toContain('aria-label="Overall progress"');
    expect(markup).toContain('aria-valuenow="40"');
    /* The figure stands after the bar, not on its fill. */
    expect(markup).toMatch(/<\/div><span[^>]*>40%<\/span><\/div>$/);
    expect(markup).not.toContain("h-5");
    expect(markup).toContain("w-28");
    expect(markup).not.toContain("<circle");
  });

  it("says why there is no figure", () => {
    const markup = renderToStaticMarkup(
      <PlayCardProgress progress={{ state: "unavailable" }} />,
    );

    expect(markup).toMatch(/^<p /);
    expect(markup).not.toContain('role="progressbar"');
  });
});
