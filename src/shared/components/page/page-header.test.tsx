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

  it("keeps only the title and the action on a phone where the page asks for quiet", () => {
    const markup = renderToStaticMarkup(
      <PageHeader
        quietOnPhones
        title="Library"
        description="Your rules, presets and tags"
        action={<button type="button">New rule</button>}
      />,
    );

    expect(markup).toMatch(/max-md:hidden[^"]*">Your rules, presets and tags/);
    expect(markup).toMatch(/<h1 class="title-page">Library<\/h1>/);
    expect(markup).toContain("New rule");
    /* The line is there from 768px: only a phone leaves it out. */
    expect(
      renderToStaticMarkup(
        <PageHeader title="Library" description="Your rules" />,
      ),
    ).not.toContain("max-md:hidden");
  });

  it("leaves no gap over the action when a tab names a quiet page", () => {
    expect(
      renderToStaticMarkup(
        <PageHeader
          namedByTab
          quietOnPhones
          title="Your Pokémon"
          description="99 Pokémon"
        />,
      ),
    ).toContain("max-md:gap-y-0");
  });
});
