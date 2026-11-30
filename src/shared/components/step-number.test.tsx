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
