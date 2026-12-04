import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PageHeader } from "./page-header";

describe("PageHeader", () => {
  it("shows its title and the line under it", () => {
    const markup = renderToStaticMarkup(
      <PageHeader title="Team analysis" description="Active team" />,
    );

    expect(markup).toMatch(/<h1 class="title-page">Team analysis<\/h1>/);
    expect(markup).toMatch(/mt-1\.5[^"]*">Active team<\/p>/);
    expect(markup).not.toContain("max-md:sr-only");
  });

  it("steps the title out of sight on a phone where a tab names the page, and keeps the line", () => {
    const markup = renderToStaticMarkup(
      <PageHeader
        headingLevel="h2"
        namedByTab
        title="Team analysis"
        description="Active team"
      />,
    );

    /* Still the page's heading for a screen reader. */
    expect(markup).toMatch(
      /<h2 class="title-page max-md:sr-only">Team analysis<\/h2>/,
    );
    /* The line starts where the title did. */
    expect(markup).toMatch(/max-md:mt-0">Active team<\/p>/);
  });
});
