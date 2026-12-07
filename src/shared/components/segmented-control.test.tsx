import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  getSegmentedOptionState,
  SegmentedControl,
  type SegmentedControlOption,
} from "./segmented-control";
import { getTabPillClassName } from "./tab-pill";

type Section = "games" | "moves" | "pokemon";

const option = (
  overrides: Partial<SegmentedControlOption<Section>> = {},
): SegmentedControlOption<Section> => ({
  label: "Pokémon",
  value: "pokemon",
  ...overrides,
});

describe("getSegmentedOptionState", () => {
  it("marks the exact value as the page", () => {
    expect(getSegmentedOptionState(option(), "pokemon")).toEqual({
      ariaCurrent: "page",
      isActive: true,
      isDisabled: false,
      isSelected: true,
    });
  });

  it("marks the current section with aria-current true", () => {
    expect(
      getSegmentedOptionState(option({ current: true }), null),
    ).toMatchObject({ ariaCurrent: "true", isActive: true, isSelected: false });
  });

  it("prefers the exact page over the current flag", () => {
    expect(
      getSegmentedOptionState(option({ current: true }), "pokemon").ariaCurrent,
    ).toBe("page");
  });

  it("never selects a disabled option", () => {
    expect(
      getSegmentedOptionState(
        option({ current: true, disabled: true }),
        "pokemon",
      ),
    ).toEqual({
      ariaCurrent: undefined,
      isActive: false,
      isDisabled: true,
      isSelected: false,
    });
  });

  it("leaves other options plain", () => {
    expect(getSegmentedOptionState(option(), "games").isActive).toBe(false);
  });
});

describe("SegmentedControl", () => {
  it("renders links with aria-current page and true", () => {
    const html = renderToStaticMarkup(
      <SegmentedControl<Section>
        ariaLabel="Codex"
        value={null}
        options={[
          {
            href: "/app/codex/pokemon",
            label: "Pokémon",
            value: "pokemon",
            current: true,
          },
          { href: "/app/codex/games", label: "Games", value: "games" },
        ]}
      />,
    );

    expect(html).toContain("<nav");
    expect(html).toMatch(
      /<a aria-current="true"[^>]*href="\/app\/codex\/pokemon"/,
    );
    expect(html).toMatch(/<a class="[^"]*" href="\/app\/codex\/games"/);
  });

  it("renders a disabled link without an href", () => {
    const html = renderToStaticMarkup(
      <SegmentedControl<Section>
        ariaLabel="Codex"
        value="pokemon"
        options={[
          { href: "/app/codex/pokemon", label: "Pokémon", value: "pokemon" },
          {
            href: "/app/codex/moves",
            label: "Moves",
            value: "moves",
            disabled: true,
          },
        ]}
      />,
    );

    expect(html).toContain('aria-current="page"');
    expect(html).toContain('role="link" aria-disabled="true"');
    expect(html).not.toContain('href="/app/codex/moves"');
  });

  it("renders disabled buttons, counts and a colour dot in segment mode", () => {
    const html = renderToStaticMarkup(
      <SegmentedControl<Section>
        ariaLabel="Version"
        variant="segment"
        value="games"
        options={[
          { label: "Games", value: "games", count: 12, dot: { color: "red" } },
          { label: "Moves", value: "moves", count: 0, disabled: true },
        ]}
      />,
    );

    expect(html).toContain('role="group"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toMatch(/<button[^>]*disabled=""/);
    expect(html).toContain(">12</small>");
    expect(html).toContain(">0</small>");
    expect(html).toMatch(/<span aria-hidden="true" style="color:red"/);
  });

  it("keeps a disabled option with a reason focusable and names the reason", () => {
    const html = renderToStaticMarkup(
      <SegmentedControl<Section>
        ariaLabel="Reading"
        variant="segment"
        value="games"
        options={[
          { label: "Games", value: "games" },
          {
            disabled: true,
            disabledReason: "Not available yet",
            label: "Moves",
            value: "moves",
          },
        ]}
      />,
    );

    expect(html).toContain('aria-label="Moves, Not available yet"');
    expect(html).toContain('aria-disabled="true"');
    expect(html).not.toMatch(/<button[^>]*disabled=""/);
  });
});

describe("SegmentedControl selected tone", () => {
  const options = [option(), option({ label: "Moves", value: "moves" })];

  it("fills a mode switch's pick with the strong context colour", () => {
    const markup = renderToStaticMarkup(
      <SegmentedControl
        ariaLabel="Mode"
        variant="segment"
        options={options}
        value="pokemon"
        onValueChange={() => {}}
      />,
    );

    /* The strong pick is the solid blue: red is for actions only. */
    expect(markup).toContain("bg-calm");
    expect(markup).not.toContain("bg-action");
    expect(markup).not.toContain("bg-select-soft");
  });

  it("keeps filter pills on the soft tint", () => {
    const markup = renderToStaticMarkup(
      <SegmentedControl
        ariaLabel="Filter"
        options={options}
        value="pokemon"
        onValueChange={() => {}}
      />,
    );

    expect(markup).toContain("bg-select-soft");
    expect(markup).not.toContain("bg-action");
  });

  it("draws a page's tabs as a Play's tabs, the pick in the solid blue", () => {
    const markup = renderToStaticMarkup(
      <SegmentedControl
        ariaLabel="Library sections"
        variant="tabs"
        selectedTone="soft"
        options={options}
        value="pokemon"
        onValueChange={() => {}}
      />,
    );
    /* The markup writes the tap reach's quotes as entities. */
    const [picked, other] =
      markup.replaceAll("&#x27;", "'").match(/<button[^>]*>/g) ?? [];

    /* One look for every tab: the shared tab pill, at its 15px size. */
    for (const name of getTabPillClassName(true).split(" ")) {
      expect(picked).toContain(name);
    }
    for (const name of getTabPillClassName(false).split(" ")) {
      expect(other).toContain(name);
    }
    expect(markup).toContain("text-15");
    expect(markup).not.toContain("text-13");
    /* Tabs have one tone: a soft pick would read as a filter. */
    expect(markup).not.toContain("bg-select-soft");
    expect(markup).not.toContain("bg-action");
    expect(picked).toContain('aria-pressed="true"');
  });

  it("gives page tabs one size and keeps a dot's ring on the blue", () => {
    const markup = renderToStaticMarkup(
      <SegmentedControl
        ariaLabel="Library sections"
        variant="tabs"
        size="sm"
        options={[option({ dot: { color: "red" } })]}
        value="pokemon"
        onValueChange={() => {}}
      />,
    );

    expect(markup).toContain("px-4");
    expect(markup).not.toContain("min-w-9");
    expect(markup).toContain("ring-white");
  });

  it("draws link tabs the same, naming the page you are on", () => {
    const markup = renderToStaticMarkup(
      <SegmentedControl<Section>
        ariaLabel="Library sections"
        variant="tabs"
        value="pokemon"
        options={[
          { href: "/app/library", label: "Rules", value: "pokemon" },
          { href: "/app/library?tab=tags", label: "Tags", value: "moves" },
        ]}
      />,
    );
    const [picked, other] = markup.match(/<a [^>]*>/g) ?? [];

    expect(picked).toContain('aria-current="page"');
    expect(picked).toContain("bg-calm");
    expect(other).toContain("border-lip");
    expect(other).toContain("font-semibold");
    expect(other).not.toContain("font-bold");
  });

  it("leaves a switched-off tab still under the pointer", () => {
    const markup = renderToStaticMarkup(
      <SegmentedControl<Section>
        ariaLabel="Library sections"
        variant="tabs"
        value="pokemon"
        onValueChange={() => {}}
        options={[option(), option({ disabled: true, value: "moves" })]}
      />,
    );
    const [, off] = markup.match(/<button[^>]*>/g) ?? [];

    expect(off).toContain('disabled=""');
    expect(off).toContain("opacity-45");
    expect(off).toContain("hover:bg-surface");
    expect(off).toContain("hover:text-ink-2");
    expect(off).not.toContain("hover:bg-hover");
  });

  it("keeps an icon-only option's label for screen readers", () => {
    const html = renderToStaticMarkup(
      <SegmentedControl<Section>
        ariaLabel="Display"
        iconOnly
        variant="segment"
        value="games"
        options={[
          { icon: <svg />, label: "Games", value: "games" },
          { icon: <svg />, label: "Moves", value: "moves" },
        ]}
      />,
    );

    expect(html).toContain('<span class="sr-only">Games</span>');
    expect(html).toContain('aria-pressed="true"');
    expect(html).not.toMatch(/>Moves<\/button>/);
  });

  it("shares a phone's row between a few tabs, never scrolling sideways", () => {
    const markup = renderToStaticMarkup(
      <SegmentedControl<Section>
        ariaLabel="Collection"
        phoneFit
        variant="tabs"
        value="pokemon"
        options={[
          option({ count: 99, href: "/pokemon" }),
          option({ count: 38, href: "/games", label: "Games", value: "games" }),
        ]}
      />,
    );
    const [nav] = markup.match(/<nav[^>]*>/) ?? [];

    expect(nav).toContain("max-md:flex-nowrap");
    expect(nav).toContain("max-md:w-full");
    expect(nav).not.toContain("overflow-x-auto");
    /* Each tab grows to fill the row, and counts step aside on the narrowest. */
    expect(markup.match(/max-md:flex-auto/g)).toHaveLength(2);
    expect(markup.match(/<small[^>]*max-\[380px\]:hidden/g)).toHaveLength(2);
  });
});
