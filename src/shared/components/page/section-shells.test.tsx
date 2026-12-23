import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";
import { RangeHeading } from "@/shared/components/rows/range-heading";
import { SectionHead } from "./section-head";
import { Toolbar, ToolbarGroup } from "@/shared/components/rows/toolbar";

describe("SectionHead", () => {
  it("renders the title, aside and more link", () => {
    const html = renderToStaticMarkup(
      <SectionHead
        title="Your team"
        titleId="team"
        aside="6 active"
        more={{ href: "/team", label: "Open team" }}
      />,
    );

    expect(html).toContain('<h2 id="team"');
    expect(html).toContain("6 active");
    expect(html).toMatch(/<a[^>]*href="\/team"[^>]*>Open team/);
  });

  it("takes a page's title and a paragraph at the large size", () => {
    const html = renderToStaticMarkup(
      <SectionHead size="lg" title="Install" description="Opens offline." />,
    );

    expect(html).toContain('data-size="lg"');
    expect(html).toMatch(/<h2 class="[^"]*title-page[^"]*">Install/);
    expect(html).not.toContain("title-section");
    expect(html).toMatch(/copy-body[^"]*">Opens offline\./);
  });

  it("is the head over DetailSectionCard's card", () => {
    const html = renderToStaticMarkup(
      <DetailSectionCard title="Stats" headingLevel={3}>
        Body
      </DetailSectionCard>,
    );

    expect(html).toContain('data-slot="section-head"');
    expect(html).toMatch(
      /<section aria-labelledby="([^"]+)"[\s\S]*<h3 id="\1"/,
    );
    /* The title sits on the wall, never inside the card. */
    expect(html.indexOf("<h3")).toBeLessThan(html.indexOf('data-slot="card"'));
  });
});

describe("RangeHeading", () => {
  it("renders the heading, count and actions", () => {
    const html = renderToStaticMarkup(
      <RangeHeading
        title="Generation I"
        count="151 Pokémon"
        actions={<button type="button">Mark all</button>}
      />,
    );

    expect(html).toContain(">Generation I</h2>");
    expect(html).toContain("151 Pokémon");
    expect(html).toContain("Mark all");
  });

  it("leaves out an empty count", () => {
    const html = renderToStaticMarkup(<RangeHeading title="Kanto" />);

    expect(html).not.toContain("tabular-nums");
  });

  it("puts the count under the title for a phone's long titles", () => {
    const html = renderToStaticMarkup(
      <RangeHeading
        countBelow
        title="After the west chamber"
        count="3 of 8 found"
        actions={<button type="button">More</button>}
      />,
    );

    /* The title and its count share one column, so neither meets the button. */
    expect(html).toMatch(
      /<div class="grid[^"]*"><h2[^>]*>After the west chamber<\/h2><span[^>]*>3 of 8 found<\/span><\/div>/,
    );
    expect(html).not.toContain("flex-wrap");
  });
});

describe("Toolbar", () => {
  it("counts as a card and gives each trailing item its own group", () => {
    const html = renderToStaticMarkup(
      <Toolbar
        search={<input aria-label="Search" />}
        trailing={
          <>
            <button type="button">All</button>
            {null}
            <ToolbarGroup>
              <select aria-label="Game" />
              <select aria-label="Generation" />
            </ToolbarGroup>
            <button type="button">Sort</button>
          </>
        }
      />,
    );

    expect(html).toMatch(/^<div data-slot="card"/);
    expect(html.match(/data-slot="toolbar-group"/g)).toHaveLength(3);
  });

  it("renders as a form with no groups without a trailing slot", () => {
    const html = renderToStaticMarkup(
      <Toolbar render={<form />} search={<input aria-label="Search" />} />,
    );

    expect(html).toMatch(/^<form data-slot="card"/);
    expect(html).not.toContain("toolbar-group");
  });
});
