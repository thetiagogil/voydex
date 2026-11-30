import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Badge } from "./badge";

describe("Badge", () => {
  it("is a white pill with a thin line when it only names something", () => {
    const markup = renderToStaticMarkup(<Badge>Team</Badge>);

    expect(markup).toContain("bg-surface ");
    expect(markup).toContain("border-line");
    /* Never the grey fill or the pick's tint: a label is not a pick. */
    expect(markup).not.toContain("bg-surface-2");
    expect(markup).not.toContain("bg-select-soft");
  });

  it("keeps a soft fill for a meaning", () => {
    expect(renderToStaticMarkup(<Badge variant="ok">Done</Badge>)).toContain(
      "bg-ok-soft",
    );
  });
});
