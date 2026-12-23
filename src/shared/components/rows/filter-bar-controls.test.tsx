import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { FilterBarControls } from "./filter-bar-controls";
import { FilterToolbar } from "./filter-toolbar";
import { SearchControl } from "@/shared/components/fields/search-control";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SelectControl } from "@/shared/components/fields/select-control";

const sortOptions = [
  { label: "National number", value: "national" },
  { label: "Name", value: "name" },
];

/* Long enough that the select opens with a search: the combobox trigger. */
const gameOptions = Array.from({ length: 12 }, (_, index) => ({
  label: `Game ${index + 1}`,
  value: `game-${index + 1}`,
}));

type Tag = { attributes: Record<string, string>; text: string };

/*
 * The markup's opening tags with their attributes, in order, and the words
 * up to the next tag (the tests run without a DOM).
 */
const parse = (markup: string): Tag[] =>
  [...markup.matchAll(/<([a-z]+)((?:\s[^>]*)?)>([^<]*)/g)].map(
    ([, , attributes = "", text = ""]) => ({
      attributes: Object.fromEntries(
        [...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(
          ([, name = "", value = ""]) => [name, value],
        ),
      ),
      text,
    }),
  );

const classesOf = (tag: Tag | undefined) =>
  (tag?.attributes.class ?? "").split(/\s+/);

/* Every control a filter bar holds, as a list renders them. */
const controls = (size?: "default" | "sm") => (
  <>
    <SearchControl ariaLabel="Search Pokémon" />
    <SelectControl
      ariaLabel="Sort Pokémon"
      options={sortOptions}
      placeholder="National number"
      size={size}
      value="national"
      variant="ghost"
    />
    <SelectControl
      ariaLabel="Filter by game"
      options={gameOptions}
      placeholder="All games"
      size={size}
      value=""
      variant="ghost"
    />
    <SegmentedControl
      ariaLabel="Filter by progress"
      onValueChange={() => {}}
      options={[
        { label: "All", value: "all" },
        { label: "Caught", value: "caught" },
      ]}
      size={size === "default" ? "md" : size}
      value="all"
      variant="segment"
    />
  </>
);

const measure = (node: ReactNode) => {
  const tags = parse(renderToStaticMarkup(node));
  const segment = tags.findIndex(
    (tag) => tag.attributes["aria-label"] === "Filter by progress",
  );

  return {
    search: classesOf(
      tags.find((tag) => tag.attributes["data-slot"] === "input-group"),
    ),
    selects: tags
      .filter((tag) =>
        ["Sort Pokémon", "Filter by game"].includes(
          tag.attributes["aria-label"] ?? "",
        ),
      )
      .map((tag) => tag.attributes["data-size"]),
    /* The switch's first option. */
    segment: classesOf(
      tags.slice(segment + 1).find((tag) => tag.attributes.type === "button"),
    ),
  };
};

describe("FilterBarControls", () => {
  it("makes a toolbar's search, selects and segment switch 36px", () => {
    const { search, selects, segment } = measure(
      <FilterToolbar
        activeCount={0}
        ariaLabel="Filter Pokémon"
        search={controls()}
      />,
    );

    expect(search).toContain("h-9");
    expect(search).not.toContain("max-md:h-9");
    expect(selects).toEqual(["sm", "sm"]);
    /* A 36px track: 28px options inside its 4px padding. */
    expect(segment).toContain("h-7");
  });

  it("does the same for a list's own filter row", () => {
    const { search, selects, segment } = measure(
      <FilterBarControls>{controls()}</FilterBarControls>,
    );

    expect(search).toContain("h-9");
    expect(selects).toEqual(["sm", "sm"]);
    expect(segment).toContain("h-7");
  });

  it("leaves a form's fields at 48px, 36px only on a phone's search", () => {
    const { search, selects, segment } = measure(controls());

    expect(search).toContain("max-md:h-9");
    expect(search).not.toContain("h-9");
    expect(selects).toEqual(["default", "default"]);
    expect(segment).toContain("h-10");
  });

  it("keeps a size a control was given", () => {
    const { selects, segment } = measure(
      <FilterToolbar
        activeCount={0}
        ariaLabel="Filter Pokémon"
        search={controls("default")}
      />,
    );

    expect(selects).toEqual(["default", "default"]);
    expect(segment).toContain("h-10");
  });

  it("draws the Filters button 36px beside the search", () => {
    const tags = parse(
      renderToStaticMarkup(
        <FilterToolbar
          activeCount={2}
          ariaLabel="Filter Pokémon"
          filters={() => <span>Generation</span>}
          search={<SearchControl ariaLabel="Search Pokémon" />}
        />,
      ),
    );
    /* The button that opens the Filters sheet. */
    const filters = tags.find(
      (tag) => tag.attributes["aria-haspopup"] === "dialog",
    );

    expect(filters).toBeDefined();
    expect(classesOf(filters)).toContain("h-9");
    expect(classesOf(filters)).not.toContain("h-12");
  });

  it("keeps a pinned control on the line below 1280px, after the Filters button", () => {
    const markup = renderToStaticMarkup(
      <FilterToolbar
        activeCount={0}
        ariaLabel="Filter Pokémon"
        filters={() => <span>Generation</span>}
        pinned={<span id="marks">Caught or Seen</span>}
        search={<SearchControl ariaLabel="Search Pokémon" />}
      />,
    );
    const tags = parse(markup);
    const pinned = tags.findIndex((tag) => tag.attributes.id === "marks");
    const filters = tags.findIndex(
      (tag) => tag.attributes["aria-haspopup"] === "dialog",
    );

    expect(pinned).toBeGreaterThan(filters);
    /* Its own box hides from 1280px, where `controls` puts it at the end. */
    expect(classesOf(tags[pinned - 1])).toContain("xl:hidden");
    expect(markup.match(/Caught or Seen/g)).toHaveLength(1);
  });
});
