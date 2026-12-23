import type { Page } from "@playwright/test";

import { expect, test } from "../support/test";

import { startPlay, uniquePlayName } from "../support/plays";

/*
 * ⌘K (Ctrl+K off a Mac) opens a list's search and filters from anywhere on
 * its page, on a computer. Playwright's `ControlOrMeta` is the machine's own.
 */
const quickKey = "ControlOrMeta+k";

/*
 * Presses it until the search has the cursor: a page drawn ahead shows its
 * button a moment before it listens. A second press only focuses it again.
 */
const pressQuickKey = (page: Page) =>
  expect(async () => {
    await page.keyboard.press(quickKey);
    await expect(page.locator("input:focus")).toBeVisible({ timeout: 1000 });
  }).toPass();

test.describe("The quick key for search and filters", () => {
  test("opens a list's bar from far down the page, cursor in its search", async ({
    page,
  }) => {
    test.setTimeout(180_000);

    const playId = await startPlay(page, {
      game: "Pokémon Scarlet, 2022",
      name: uniquePlayName("Quick key"),
      partner: "Sprigatito",
    });

    for (const path of [
      "/app/plays",
      "/app/planner?vg=rb",
      "/app/collection",
      "/app/library?tab=rules",
      "/app/codex/pokemon",
      "/app/codex/games",
      `/app/plays/play/progress/pokedex?id=${playId}`,
      `/app/plays/play/progress/collectibles?id=${playId}`,
      `/app/plays/play/history?id=${playId}`,
    ]) {
      await test.step(path, async () => {
        await page.goto(path, { waitUntil: "networkidle" });
        await expect(
          page.getByRole("button", { name: "Show search and filters" }),
        ).toBeVisible();
        await page.evaluate(() => window.scrollTo(0, 2000));
        await pressQuickKey(page);
        await expect(
          page.getByRole("button", { name: "Hide search and filters" }),
        ).toBeInViewport({ ratio: 1 });

        const search = page.locator("input:focus");

        await expect(search).toBeInViewport({ ratio: 1 });
        /* Really on show: nothing pinned lies over it once it has unfolded. */
        await expect
          .poll(() =>
            search.evaluate((input) => {
              const box = input.getBoundingClientRect();

              return (
                document.elementFromPoint(
                  box.left + box.width / 2,
                  box.top + box.height / 2,
                ) === input
              );
            }),
          )
          .toBe(true);
      });
    }
  });

  test("goes back to the search when the bar is already open", async ({
    page,
  }) => {
    await page.goto("/app/codex/pokemon", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("button", { name: "Show search and filters" }),
    ).toBeVisible();
    await pressQuickKey(page);

    const search = page.locator("input:focus");

    await expect(search).toBeVisible();
    await search.evaluate((input: HTMLInputElement) => input.blur());
    await page.evaluate(() => window.scrollTo(0, 2000));
    await pressQuickKey(page);
    await expect(search).toBeInViewport({ ratio: 1 });
  });

  test("does nothing behind an open dialog, and the button's tip names it", async ({
    page,
  }) => {
    await page.goto("/app/library?tab=rules", { waitUntil: "networkidle" });

    const opener = page.getByRole("button", {
      name: "Show search and filters",
    });

    await page.getByRole("button", { name: "New rule" }).click();
    await expect(page.getByRole("dialog", { name: "New rule" })).toBeVisible();
    await page.keyboard.press(quickKey);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(opener).toHaveAttribute("aria-expanded", "false");

    await opener.hover();
    await expect(page.locator('[data-slot="tooltip-content"]')).toHaveText(
      /^Search and filter(⌘|Ctrl)K$/,
    );
  });
});
