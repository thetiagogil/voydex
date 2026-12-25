import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/shared/components/ui/navigation-menu";

import { PageTab, PageTabMenu, PageTabs } from "./page-tabs";

/* Each tab drawn, in order: its opening tag and its classes. */
const readTabs = (node: ReactNode) =>
  (
    renderToStaticMarkup(node)
      .replaceAll("&#x27;", "'")
      .replaceAll("&amp;", "&")
      .match(/<(?:a|button) [^>]*>/g) ?? []
  ).map((tag) => ({
    classes: (/class="([^"]*)"/.exec(tag)?.[1] ?? "").split(" "),
    tag,
  }));

const inBar = (children: ReactNode) => (
  <NavigationMenu>
    <NavigationMenuList>
      <NavigationMenuItem>{children}</NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);

/* One tab as each place draws it, picked or not. */
const places: [string, (current: boolean) => ReactNode][] = [
  [
    "a row of tabs",
    (current) => (
      <PageTabs
        ariaLabel="Library sections"
        options={[{ href: "/app/library", label: "Rules", value: "rules" }]}
        value={current ? "rules" : null}
      />
    ),
  ],
  [
    "a tab for a part of the page",
    (current) => (
      <PageTab current={current} href="#moves">
        Moves
      </PageTab>
    ),
  ],
  [
    "a tab in a menu bar",
    (current) =>
      inBar(
        <PageTab inMenuBar current={current} href="/app/plays/play">
          Overview
        </PageTab>,
      ),
  ],
  [
    "a tab with a menu",
    (current) => inBar(<PageTabMenu current={current}>Team</PageTabMenu>),
  ],
];

const look =
  /^(?:h-|px-|text-|font-|border|bg-|rounded-|hover:|transition|py-|after:|max-md:after:)/;
const lookOf = (node: ReactNode) =>
  readTabs(node)[0].classes.filter((name) => look.test(name));

describe("a page's tabs", () => {
  it.each(places)("are drawn the same as %s", (_, draw) => {
    for (const current of [true, false]) {
      const shared = lookOf(
        <PageTab current={current} href="/app/plays">
          Plays
        </PageTab>,
      );

      expect(lookOf(draw(current))).toEqual(expect.arrayContaining(shared));
      expect(readTabs(draw(current))[0].tag).toContain(
        'data-control="page-tab"',
      );
    }
  });

  it.each(places)(
    "keep one height, size and weight picked or not, never bold, as %s",
    (_, draw) => {
      for (const current of [true, false]) {
        const { classes } = readTabs(draw(current))[0];

        expect(classes).toEqual(
          expect.arrayContaining(["h-9", "text-15", "font-semibold"]),
        );
        expect(classes).not.toContain("h-10");
        expect(classes).not.toContain("font-bold");
      }
    },
  );

  it.each(places)(
    "fill the current one with the blue, also under the pointer and with its menu open, as %s",
    (_, draw) => {
      const picked = readTabs(draw(true))[0].classes;
      const other = readTabs(draw(false))[0].classes;

      expect(picked).toEqual(
        expect.arrayContaining([
          "bg-calm",
          "text-white",
          "hover:bg-calm",
          "hover:text-white",
          "data-popup-open:bg-calm",
        ]),
      );
      expect(picked).not.toContain("hover:bg-hover");
      expect(picked).not.toContain("data-popup-open:bg-hover");
      expect(other).toEqual(
        expect.arrayContaining(["bg-surface", "border-lip", "hover:bg-hover"]),
      );
      expect(other).not.toContain("bg-calm");
    },
  );

  it.each(places)("move the pick at once, never fading, as %s", (_, draw) => {
    for (const current of [true, false]) {
      const { classes } = readTabs(draw(current))[0];

      expect(classes).toContain("transition-none");
      expect(classes).not.toContain("transition-colors");
    }
  });

  it("name the page you are on, and mark a part of it as the one in view", () => {
    const tagOf = (node: ReactNode) => readTabs(node)[0].tag;

    expect(tagOf(places[0][1](true))).toContain('aria-current="page"');
    expect(tagOf(places[1][1](true))).toContain('aria-current="true"');
    expect(tagOf(places[2][1](true))).toContain('aria-current="page"');
    for (const [, draw] of places) {
      expect(tagOf(draw(false))).not.toContain("aria-current");
    }
  });
});

describe("PageTabs", () => {
  const markup = renderToStaticMarkup(
    <PageTabs
      ariaLabel="Collection views"
      className="mt-5"
      options={[
        { count: 99, href: "/pokemon", label: "Pokémon", value: "pokemon" },
        { count: 0, href: "/games", label: "Games", value: "games" },
        { href: "/tags", label: "Tags", value: "tags" },
      ]}
      value="games"
    />,
  );

  it("is one named row of links with one of them current", () => {
    expect(markup).toMatch(/^<nav[^>]*aria-label="Collection views"/);
    expect(markup.match(/<a /g)).toHaveLength(3);
    expect(markup.match(/aria-current="page"/g)).toHaveLength(1);
    expect(markup).toMatch(/<a [^>]*href="\/games"[^>]*>Games/);
  });

  it("shares a phone's row between its tabs, never scrolling sideways", () => {
    const [nav] = markup.match(/<nav[^>]*>/) ?? [];

    expect(nav).toContain("max-md:flex-nowrap");
    expect(nav).toContain("mt-5");
    expect(nav).not.toContain("overflow-x-auto");
    expect(markup.match(/max-md:flex-auto/g)).toHaveLength(3);
  });

  it("shows a count of none, and drops counts on the narrowest phones", () => {
    const counts = markup.match(/<small[^>]*>\d+<\/small>/g) ?? [];

    expect(counts).toHaveLength(2);
    expect(counts[1]).toContain(">0<");
    for (const count of counts) {
      expect(count).toContain("max-[380px]:hidden");
    }
  });
});
