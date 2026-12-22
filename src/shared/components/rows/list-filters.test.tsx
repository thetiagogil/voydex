import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { FoldsOpenProvider } from "@/shared/components/surfaces/fold";
import { ListBand, ListFilters } from "./list-filters";
import { PageHeader } from "@/shared/components/page/page-header";

const viewport = vi.hoisted(() => ({ phone: false }));

vi.mock("@/shared/hooks/use-mobile", () => ({
  useIsMobile: () => viewport.phone,
}));

const results = {
  hasActiveFilters: false,
  noun: "Plays",
  nounOne: "Play",
  onReset: () => {},
  shownCount: 43,
  totalCount: 43,
};
const toolbar = <input aria-label="Search Plays" />;

const render = (node: React.ReactNode) =>
  renderToStaticMarkup(node).replace(/<!-- -->/g, "");

const renderFilters = (
  props: Partial<Parameters<typeof ListFilters>[0]> = {},
) =>
  render(
    <ListFilters
      fold={{ open: false, panelId: "plays-fold" }}
      label="Search and filter Plays"
      phone
      place="page-top"
      results={results}
      toolbar={toolbar}
      {...props}
    />,
  );

beforeEach(() => {
  viewport.phone = false;
});

describe("ListFilters on a phone", () => {
  it("pins the search under the red bar, named, with no fold to open", () => {
    const markup = renderFilters();

    expect(markup).toContain('role="search"');
    expect(markup).toContain('aria-label="Search and filter Plays"');
    expect(markup).toContain("sticky");
    expect(markup).toContain('aria-label="Search Plays"');
    expect(markup).not.toContain('id="plays-fold"');
    expect(markup).not.toContain("inert");
  });

  it("counts the matches only while a search, a filter or another order is on", () => {
    expect(renderFilters()).not.toContain("Showing");
    expect(
      renderFilters({
        results: { ...results, hasActiveFilters: true, shownCount: 8 },
      }),
    ).toContain("Reset");
    expect(
      renderFilters({ results: { ...results, isReordered: true } }),
    ).toContain("Showing");
  });

  it("sits flush under whatever is above it", () => {
    expect(renderFilters({ place: "page-top" })).toContain("-mt-(--page-top)");
    expect(renderFilters({ place: "joined" })).toContain("-mt-4");
    /* A band page's column steps 16px between its parts: the row closes it. */
    expect(renderFilters({ place: "band" })).toContain("-mt-4");
  });

  it("is the same row under a section's title, where it scrolls with its list", () => {
    const markup = renderFilters({ place: "section" });

    expect(markup).toContain('role="search"');
    expect(markup).toContain('aria-label="Search and filter Plays"');
    expect(markup).not.toContain("sticky");
  });

  it("says a state the Filters sheet set under the search", () => {
    expect(renderFilters({ note: <span>A tap marks Seen</span> })).toContain(
      "A tap marks Seen",
    );
  });
});

describe("ListFilters from 768px", () => {
  it("folds the toolbar and always counts under it", () => {
    const markup = renderFilters({ phone: false });

    expect(markup).toContain('id="plays-fold"');
    expect(markup).toContain("inert");
    expect(markup).toContain("Showing all");
    expect(markup).not.toContain('role="search"');
  });

  it("opens with its fold", () => {
    expect(
      renderFilters({
        fold: { open: true, panelId: "plays-fold" },
        phone: false,
      }),
    ).not.toContain("inert");
  });
});

describe("ListBand", () => {
  const renderBand = (props: Partial<Parameters<typeof ListBand>[0]> = {}) =>
    render(
      <ListBand
        hasActiveFilters={false}
        head={<PageHeader title="Collection" />}
        label="Search and filter Pokémon"
        results={results}
        toolbar={(phone) => (
          <input aria-label={phone ? "Phone search" : "Wide search"} />
        )}
        {...props}
      >
        <nav aria-label="Views" />
      </ListBand>,
    );

  it("from 768px keeps the head, the views and the folded toolbar on one band", () => {
    const markup = renderBand();

    expect(markup).toMatch(/<h1[^>]*>Collection<\/h1>/);
    expect(markup).toContain('aria-label="Show search and filters"');
    expect(markup).toContain('aria-label="Wide search"');
    expect(markup.indexOf('aria-label="Views"')).toBeLessThan(
      markup.indexOf('aria-label="Wide search"'),
    );
  });

  it("starts open while a filter is on, or when Search and filters is Always open", () => {
    expect(renderBand({ hasActiveFilters: true })).toContain(
      'aria-label="Hide search and filters"',
    );
    expect(
      render(
        <FoldsOpenProvider open>
          <ListBand
            hasActiveFilters={false}
            head={<PageHeader title="Collection" />}
            label="Search and filter Pokémon"
            results={results}
            toolbar={() => toolbar}
          />
        </FoldsOpenProvider>,
      ),
    ).toContain('aria-label="Hide search and filters"');
  });

  it("on a phone ends the band square and pins the search under it, with no fold button", () => {
    viewport.phone = true;

    const markup = renderBand();

    expect(markup).toMatch(/<h1[^>]*>Collection<\/h1>/);
    expect(markup).toContain('aria-label="Views"');
    expect(markup).toContain('aria-label="Phone search"');
    expect(markup).toContain('role="search"');
    expect(markup).not.toContain("search and filters");
    expect(markup).not.toContain("rounded-b-2xl");
    expect(markup).not.toContain("-mt-(--page-top)");
  });

  it("on a phone whose red bar names the page, steps aside for the search and keeps the heading for screen readers", () => {
    viewport.phone = true;

    const markup = renderBand({ phoneTitle: "Pokémon" });

    expect(markup).toContain('<h1 class="sr-only">Pokémon</h1>');
    expect(markup).not.toContain("Collection");
    expect(markup).not.toContain('aria-label="Views"');
    expect(markup).toContain("-mt-(--page-top)");
  });
});
