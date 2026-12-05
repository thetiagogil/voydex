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
  it("is a ring unless told otherwise", () => {
    const markup = renderToStaticMarkup(
      <PlayCardProgress progress={progress} />,
    );

    expect(markup).toContain("<circle");
    expect(markup).toContain("Overall progress");
    expect(markup).not.toContain('role="progressbar"');
  });

  it("is the thick bar with the average inside as `bar`", () => {
    const markup = renderToStaticMarkup(
      <PlayCardProgress form="bar" progress={progress} className="w-28" />,
    );

    expect(markup).toContain('role="progressbar"');
    expect(markup).toContain('aria-label="Overall progress"');
    expect(markup).toContain('aria-valuenow="40"');
    expect(markup).toContain("40%");
    expect(markup).toContain("w-28");
    expect(markup).not.toContain("<circle");
  });

  it("says why there is no figure, in either form", () => {
    for (const form of ["bar", "ring"] as const) {
      const markup = renderToStaticMarkup(
        <PlayCardProgress form={form} progress={{ state: "unavailable" }} />,
      );

      expect(markup).toMatch(/^<p /);
      expect(markup).not.toContain('role="progressbar"');
      expect(markup).not.toContain("<circle");
    }
  });
});
