import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LabelledFact } from "./labelled-fact";

describe("LabelledFact", () => {
  it("is a label, its value, then what the value means, in that order", () => {
    const markup = renderToStaticMarkup(
      <LabelledFact label="Growth rate" detail="Exp. at level 100" extra="More">
        Slow
      </LabelledFact>,
    );

    expect(markup.replace(/<[^>]+>/g, "|")).toMatch(
      /Growth rate\|+Slow\|+More\|+Exp\. at level 100/,
    );
    expect(markup.match(/<dt/g)).toHaveLength(1);
  });

  it("cuts its detail to one line only when asked", () => {
    const render = (detailOneLine: boolean) =>
      renderToStaticMarkup(
        <LabelledFact
          label="Ability"
          detail="Long"
          detailOneLine={detailOneLine}
        >
          Pressure
        </LabelledFact>,
      );

    expect(render(true)).toContain("truncate");
    expect(render(false)).not.toContain("truncate");
  });
});
