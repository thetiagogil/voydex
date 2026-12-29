import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { StoryMilestone } from "../../types";
import { StoryChapter } from "./story-chapter";

const stop = (isCompleted: boolean, optional = false) => ({
  milestone: { isCompleted } as StoryMilestone,
  optional,
});

const render = (props: Partial<ComponentProps<typeof StoryChapter>> = {}) =>
  renderToStaticMarkup(
    <StoryChapter
      name="Post Game"
      onToggle={() => {}}
      open={false}
      stops={[stop(true), stop(false), stop(false, true)]}
      {...props}
    >
      <p>its route</p>
    </StoryChapter>,
  );

describe("StoryChapter", () => {
  it("is a sign that names its chapter and folds or opens it", () => {
    const folded = render();

    expect(folded).toContain('aria-label="Post Game"');
    expect(folded).toContain('aria-expanded="false"');
    expect(folded).toContain("1 of 2");
    /* Folded, it says how far along it is and counts its optional ones. */
    expect(folded).toContain("50%");
    expect(folded).toContain("0 of 1 optional recorded");
    expect(folded).not.toContain("its route");

    const open = render({ open: true });

    expect(open).toContain('aria-expanded="true"');
    expect(open).toContain("its route");
    expect(open).not.toContain("50%");
    expect(open).not.toContain("optional recorded");
  });

  it("carries the line through it, from the chapter above and on", () => {
    expect(render()).not.toContain("<line");
    expect(render({ lineIn: "done" })).toContain("stroke-progress");
    expect(
      render({ lineIn: "ahead", lineOut: "ahead" }).match(/<line /g),
    ).toHaveLength(2);
  });

  it("steps back when it comes after your next objective's chapter", () => {
    expect(render()).not.toContain("grayscale");

    const later = render({ later: true, lineIn: "later" });

    expect(later).toContain("grayscale transition-[filter]");
    expect(later).toContain("text-ink-3 group-hover:text-ink");
  });
});
