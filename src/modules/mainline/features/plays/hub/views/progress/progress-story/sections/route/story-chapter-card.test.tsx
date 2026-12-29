import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { StoryMilestone } from "../../types";
import { StoryChapterCard } from "./story-chapter-card";

const stops = [
  { milestone: { isCompleted: false } as StoryMilestone, optional: false },
];

const render = (later: boolean) =>
  renderToStaticMarkup(
    <StoryChapterCard
      later={later}
      name="Post Game"
      onToggle={() => {}}
      open={false}
      stops={stops}
    >
      {null}
    </StoryChapterCard>,
  );

describe("StoryChapterCard", () => {
  it("steps back when it comes after your next objective's chapter", () => {
    expect(render(false)).not.toContain("grayscale");

    const markup = render(true);

    /* Its head and its folded bar both lose their colour. */
    expect(markup.match(/grayscale /g)?.length).toBeGreaterThanOrEqual(1);
    expect(markup).toContain("text-ink-3 group-hover:text-ink");
    expect(markup).toContain('class="grid gap-1.5 grayscale"');
  });
});
