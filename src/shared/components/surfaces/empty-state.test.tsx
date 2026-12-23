import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { EmptyState } from "./empty-state";

describe("EmptyState", () => {
  it("stands a hidden picture over a search that finds nothing", () => {
    const html = renderToStaticMarkup(
      <EmptyState variant="no-match" title="No Plays match." />,
    );

    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(html).toContain("No Plays match.");
  });

  it("keeps a bare one to its sentence", () => {
    const html = renderToStaticMarkup(
      <EmptyState variant="bare" title="No changes left to review." />,
    );

    expect(html).not.toContain("<svg");
  });
});
