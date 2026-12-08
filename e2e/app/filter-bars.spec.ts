import type { Page } from "@playwright/test";

import { expect, test } from "../support/test";

import { openSearchBar } from "../support/filters";
import { startPlay, uniquePlayName } from "../support/plays";

/*
 * Every list's filter bar is one row of 36px controls (its search, selects,
 * chips, segment switches and the Filters button), level with the 36px
 * buttons and pills around it, on every screen. Fields in a form stay 48px.
 * See the Design System, 48px form rows, 36px filter bars.
 */

type Control = { height: number; name: string };

/*
 * The controls on a page's filter bars as drawn: a segment switch counts as
 * its track, a search as its pill, never the parts inside them.
 */
const readFilterBars = (page: Page) =>
  page.evaluate(() => {
    const isControl = (element: Element) =>
      ["input-group", "select-trigger", "combobox-trigger"].includes(
        element.getAttribute("data-slot") ?? "",
      ) ||
      element.tagName === "BUTTON" ||
      (element.getAttribute("role") === "group" &&
        element.hasAttribute("aria-label"));
    const bars = [
      ...document.querySelectorAll('[data-slot="card"][aria-label]'),
    ].filter((bar) => bar.querySelector('[data-slot="input-group"]'));

    return bars.map((bar) => {
      const controls: Control[] = [];
      const visit = (element: Element) => {
        const box = element.getBoundingClientRect();

        if (!box.height || getComputedStyle(element).visibility === "hidden") {
          return;
        }

        if (isControl(element)) {
          controls.push({
            height: Math.round(box.height * 10) / 10,
            name:
              element.getAttribute("aria-label") ??
              element.textContent?.trim() ??
              element.tagName,
          });

          return;
        }

        for (const child of element.children) visit(child);
      };

      visit(bar);

      return { bar: bar.getAttribute("aria-label"), controls };
    });
  });

const expectFilterBarsAt36 = async (page: Page, label: string) => {
  await openSearchBar(page);

  const bars = await readFilterBars(page);

  expect(bars.length, `${label} has a filter bar`).toBeGreaterThan(0);

  for (const { bar, controls } of bars) {
    expect(controls.length, `${label}: ${bar} has controls`).toBeGreaterThan(1);

    for (const control of controls) {
      expect.soft(control.height, `${label}: ${bar}, ${control.name}`).toBe(36);
    }
  }
};

/* Lists that need no Play of their own. */
const lists = [
  ["Codex Pokémon", "/app/codex/pokemon"],
  ["Codex Games", "/app/codex/games"],
  ["A game's Pokédex", "/app/codex/games/rb/pokedexes/kanto"],
  ["Library", "/app/library"],
  ["Team Planner", "/app/planner?vg=rb"],
] as const;

/* Every list, the ones in a Play included, on the page's own screen. */
const expectEveryListAt36 = async (page: Page, phone = false) => {
  for (const [label, path] of lists) {
    await page.goto(path);
    await expectFilterBarsAt36(page, label);
  }

  const playId = await startPlay(page, {
    game: "Pokémon Red, 1996",
    name: uniquePlayName("Filter bars"),
    partner: "Squirtle",
  });

  for (const [label, path] of [
    /* A phone's Plays tab shows its search from nine Plays on. */
    ...(phone ? [] : ([["Plays", "/app/plays"]] as const)),
    ["Collection", "/app/collection"],
    ["A Play's Pokédex", `/app/plays/play/progress/pokedex?id=${playId}`],
  ] as const) {
    await page.goto(path);
    await expectFilterBarsAt36(page, label);
  }
};

/* From 1280px the bar holds every filter; below it, the search and Filters. */
const widths = [1440, 1024] as const;

test.describe("Filter bars", () => {
  for (const width of widths) {
    test(`every list's bar is 36px at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ height: 900, width });
      await expectEveryListAt36(page);
    });
  }

  test("every list's bar is 36px at the screen's own width, a phone's pinned one too @phone", async ({
    isMobile,
    page,
  }) => {
    await expectEveryListAt36(page, isMobile);
  });

  test("a learnset's own filter row is 36px", async ({ page }) => {
    await page.setViewportSize({ height: 900, width: 1440 });
    await page.goto("/app/codex/pokemon/pikachu");

    const search = page.getByRole("searchbox", { name: "Search moves" });
    const methods = page.getByRole("group", {
      name: "Filter moves by how they're learned",
    });

    await search.scrollIntoViewIfNeeded();

    expect(
      await search.evaluate(
        (input) =>
          input.closest('[data-slot="input-group"]')?.getBoundingClientRect()
            .height,
      ),
      "Search moves",
    ).toBe(36);
    expect((await methods.boundingBox())?.height, "How it's learned").toBe(36);
  });

  test("a form's fields stay 48px", async ({ page }) => {
    await page.goto("/login");

    for (const name of ["Email", "Password"]) {
      /* The field as drawn: a password's pill holds its input and Show. */
      const height = await page
        .getByRole("textbox", { name })
        .evaluate(
          (input) =>
            (
              input.closest('[data-slot="input-group"]') ?? input
            ).getBoundingClientRect().height,
        );

      expect(height, name).toBe(48);
    }
  });
});
