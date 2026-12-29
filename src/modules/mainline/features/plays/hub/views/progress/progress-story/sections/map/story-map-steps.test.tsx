import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TooltipProvider } from "@/shared/components/ui/tooltip";

import type { StoryMilestone } from "../../types";
import { StoryListWay } from "./story-map-steps";

const step = (id: number, name: string) => ({ id, name }) as StoryMilestone;

const steps = [
  step(1, "Boulder Badge"),
  step(2, "Cascade Badge"),
  step(3, "Thunder Badge"),
];

const render = (current: StoryMilestone | null) =>
  renderToStaticMarkup(
    <TooltipProvider>
      <StoryListWay
        current={current}
        milestones={steps}
        onBack={() => {}}
        onOpen={() => {}}
      />
    </TooltipProvider>,
  );

describe("StoryListWay", () => {
  it("leads back to all steps and names the steps before and after", () => {
    const markup = render(steps[1]!);

    expect(markup).toContain("All steps");
    expect(markup).toContain('aria-label="Step before: Boulder Badge"');
    expect(markup).toContain('aria-label="Step after: Thunder Badge"');
  });

  it("has no arrow past either end of the story", () => {
    expect(render(steps[0]!)).not.toContain("Step before");
    expect(render(steps[2]!)).not.toContain("Step after");
  });

  it("has only the way back on a place", () => {
    const markup = render(null);

    expect(markup).toContain("All steps");
    expect(markup).not.toContain("Step before");
    expect(markup).not.toContain("Step after");
  });
});
