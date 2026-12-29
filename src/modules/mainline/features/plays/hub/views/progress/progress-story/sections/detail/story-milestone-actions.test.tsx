import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { StoryMilestone } from "../../types";
import { StoryMilestoneActions } from "./story-milestone-actions";

const render = (overrides: Partial<StoryMilestone> = {}) =>
  renderToStaticMarkup(
    <StoryMilestoneActions
      inHead
      milestone={
        {
          decisionOptions: [],
          earlierToRecord: [],
          isAvailable: true,
          isCompleted: false,
          name: "Soul Badge",
          snapshotPolicySlug: "none",
          ...overrides,
        } as StoryMilestone
      }
      onAction={() => {}}
    />,
  );

describe("StoryMilestoneActions", () => {
  it("gives your next step the red Record", () => {
    const markup = render();

    expect(markup).toContain('data-variant="default"');
    expect(markup).not.toContain('data-variant="secondary"');
    expect(markup).not.toContain("More ways to record");
  });

  it("makes Record quiet where it records the ones before it too, with the way to record only this one", () => {
    const markup = render({
      earlierToRecord: [{ id: 1, name: "Marsh Badge" }],
    } as Partial<StoryMilestone>);

    expect(markup).toContain('aria-label="Record Soul Badge"');
    expect(markup).toContain("More ways to record");
    expect(markup).not.toContain('data-variant="default"');
  });
});
