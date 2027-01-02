import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TooltipProvider } from "@/shared/components/ui/tooltip";

import {
  StoryListWay,
  StoryStepWalk,
  type StoryStepWay,
} from "./story-map-steps";

const way = (name: string): StoryStepWay => ({ name, onOpen: () => {} });

const renderWay = (before: StoryStepWay | null, after: StoryStepWay | null) =>
  renderToStaticMarkup(
    <TooltipProvider>
      <StoryListWay after={after} before={before} onBack={() => {}} />
    </TooltipProvider>,
  );

describe("StoryListWay", () => {
  it("leads back to all steps and names the steps before and after", () => {
    const markup = renderWay(way("Route 7"), way("Rainbow Badge"));

    expect(markup).toContain("All steps");
    expect(markup).toContain('aria-label="Step before: Route 7"');
    expect(markup).toContain('aria-label="Step after: Rainbow Badge"');
  });

  it("has no arrow past either end of the story", () => {
    expect(renderWay(null, way("Route 1"))).not.toContain("Step before");
    expect(renderWay(way("Champion"), null)).not.toContain("Step after");
  });

  it("has only the way back on a place the map opened", () => {
    const markup = renderWay(null, null);

    expect(markup).toContain("All steps");
    expect(markup).not.toContain("Step before");
    expect(markup).not.toContain("Step after");
  });
});

describe("StoryStepWalk", () => {
  const render = (props: Parameters<typeof StoryStepWalk>[0]) =>
    renderToStaticMarkup(<StoryStepWalk {...props} />);

  it("names the steps before and after", () => {
    const markup = render({
      after: way("Rainbow Badge"),
      before: way("Route 7"),
    });

    expect(markup).toMatch(/Step before: <\/span>Route 7/);
    expect(markup).toMatch(/Step after: <\/span>Rainbow Badge/);
  });

  it("says a way back from a place is one", () => {
    const markup = render({
      after: null,
      before: { ...way("Rainbow Badge"), back: true },
    });

    expect(markup).toMatch(/Back to <\/span>Rainbow Badge/);
    expect(markup).not.toContain("Step after");
  });

  it("keeps each way on its side at a sheet's foot, at the first step and the last", () => {
    const first = render({ after: way("Route 1"), before: null, foot: true });
    const last = render({ after: null, before: way("Route 23"), foot: true });

    /* An empty half stands where the missing way would. */
    expect(first).toMatch(/^<div[^>]*><span class="flex-1"><\/span><button/);
    expect(last).toMatch(/<\/button><span class="flex-1"><\/span><\/div>$/);
  });

  it("is nothing with no way at all", () => {
    expect(render({ after: null, before: null })).toBe("");
  });
});
