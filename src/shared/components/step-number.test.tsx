import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { StepNumber } from "./step-number";

describe("StepNumber", () => {
  it("is the blue disc wherever steps are counted", () => {
    const markup = renderToStaticMarkup(<StepNumber number={2} />);

    expect(markup).toContain(">2<");
    expect(markup).toContain("bg-calm");
    expect(markup).toContain("text-white");
    expect(markup).not.toContain("bg-ink");
  });

  it("stays pale for a step still ahead", () => {
    const markup = renderToStaticMarkup(<StepNumber number={3} quiet />);

    expect(markup).toContain("bg-surface-2");
    expect(markup).not.toContain("bg-calm");
  });

  it("is drawn only, so it is never read twice beside the step's words", () => {
    expect(renderToStaticMarkup(<StepNumber number={1} />)).toContain(
      'aria-hidden="true"',
    );
  });
});

describe("StepNumber marks", () => {
  it("shows a tick on the blue for a step that is done, even among quiet ones", () => {
    const markup = renderToStaticMarkup(
      <StepNumber number={2} mark="done" quiet />,
    );

    expect(markup).toContain("bg-calm");
    expect(markup).toContain("<svg");
    expect(markup).not.toContain(">2<");
  });

  it("keeps its number on the amber for a step done otherwise than asked", () => {
    const markup = renderToStaticMarkup(
      <StepNumber number={4} mark="warn" quiet />,
    );

    expect(markup).toContain(">4<");
    expect(markup).toContain("bg-warn-soft");
    expect(markup).toContain("text-warn-ink");
    expect(markup).not.toContain("bg-calm");
  });
});
