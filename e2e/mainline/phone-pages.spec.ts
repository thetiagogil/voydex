import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import { openFilters } from "../support/filters";
import { startPlay, uniquePlayName } from "../support/plays";
import { findSidewaysScrollers } from "../support/sideways";
import { findSmallTaps } from "../support/taps";

/*
 * The pages outside a Play you open now and then, on a phone (#382):
 * Settings is a list of rows, each a page of its own, the Library's New
 * button is the + on the red bar and a preset is a list to tick, and the
 * Collection is two across. The computer keeps its layouts.
 */
const titleBar = (page: Page) => page.locator("[data-phone-title-bar]");

const hideDevMark = (page: Page) =>
  page.addStyleTag({ content: "nextjs-portal{display:none!important}" });

const expectFitsEveryPhone = async (page: Page, path: string) => {
  for (const width of [390, 360, 320]) {
    await page.setViewportSize({ width, height: 664 });
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.locator("main")).toBeVisible();
    await hideDevMark(page);

    expect
      .soft(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
        `${path} at ${width}`,
      )
      .toBe(0);
    expect
      .soft(await findSidewaysScrollers(page), `${path} at ${width}`)
      .toEqual([]);
    /* A card wider than the screen is cut off, not scrolled, so measure it. */
    expect
      .soft(
        await page.evaluate(() =>
          [...document.querySelectorAll("main section")]
            .filter((section) => section.getClientRects().length)
            .filter(
              (section) =>
                section.getBoundingClientRect().right > window.innerWidth + 1,
            )
            .map((section) => section.getAttribute("aria-label") ?? section.id),
        ),
        `${path} cards at ${width}`,
      )
      .toEqual([]);
    expect
      .soft(
        await findSmallTaps(page, { hitTest: true }),
        `${path} taps at ${width}`,
      )
      .toEqual([]);
  }
};

test.describe("Pages outside a Play on a phone", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, "The computer keeps its own layouts.");
  });

  test("Settings is a list of rows, Your data first, each a page of its own @phone", async ({
    page,
  }) => {
    await page.goto("/app/settings", { waitUntil: "networkidle" });
    const rows = page.getByRole("navigation", { name: "Settings" });

    await expect(rows.getByRole("link")).toHaveText([
      /^Your data/,
      /^Profile/,
      /^Look and feel/,
      /^New Play defaults/,
      /^Account/,
      /^About Voydex/,
    ]);
    /* The cards wait behind their rows. */
    await expect(page.getByRole("region", { name: "Your data" })).toBeHidden();
    await expectAccessible(page);

    /* Your data opens with Install, the row that keeps the data. */
    await rows.getByRole("link", { name: /^Your data/ }).click();
    await page.waitForURL(/section=data/);
    const data = page.getByRole("region", { name: "Your data" });

    await expect(data).toBeVisible();
    await expect(data.getByText(/^Install/).first()).toBeVisible();
    const order = await data.evaluate((section) => {
      const top = (text: string) =>
        [...section.querySelectorAll("*")]
          .find((element) => element.textContent?.trim() === text)!
          .getBoundingClientRect().top;

      return { export: top("Export"), install: top("Install Voydex") };
    });

    expect(order.install).toBeLessThan(order.export);
    await expect(page.getByRole("region", { name: "Account" })).toBeHidden();
    await expectAccessible(page);

    /* The way back is the bar's arrow. */
    await titleBar(page)
      .getByRole("link", { name: "Back to Settings" })
      .click();
    await expect(rows).toBeVisible();

    /* Look and feel keeps Motion, and Search and filters stays on the computer. */
    await page.goto("/app/settings?section=look", { waitUntil: "networkidle" });
    const look = page.getByRole("region", { name: "Look and feel" });

    await expect(look.getByText("Motion", { exact: true })).toBeVisible();
    await expect(
      look.getByText("Search and filters", { exact: true }),
    ).toBeHidden();
    await expect(titleBar(page)).toContainText("Look and feel");

    await expectFitsEveryPhone(page, "/app/settings");
    for (const section of ["data", "profile", "look", "defaults"]) {
      await expectFitsEveryPhone(page, `/app/settings?section=${section}`);
    }
  });

  test("a preset is a list to tick, from the + on the red bar @phone", async ({
    page,
  }) => {
    const name = `Phone run ${Math.random().toString(36).slice(2, 7)}`;

    await page.goto("/app/library?tab=presets", { waitUntil: "networkidle" });
    /* The page's New button is the bar's +. */
    await expect(
      page.getByRole("main").getByRole("button", { name: "New preset" }),
    ).toHaveCount(0);
    await titleBar(page).getByRole("button", { name: "New preset" }).click();
    const sheet = page.getByRole("dialog", { name: "New preset" });

    await sheet.getByRole("textbox", { name: "Preset name" }).fill(name);
    await expect(sheet).toContainText("No rules in this preset yet");
    await sheet.getByRole("checkbox", { name: /^Level caps/ }).check();
    await sheet.getByRole("checkbox", { name: /^Shiny only/ }).check();
    await expect(sheet).toContainText("2 rules in this preset");
    await expectAccessible(page);

    const saved = waitForAction(page);

    await sheet.getByRole("button", { name: "Add preset" }).click();
    await saved;
    const card = page
      .getByRole("region", { name: "Presets" })
      .getByRole("button", { name: `${name}, 2 rules` });

    await expect(card).toBeVisible(forTheAnswer);

    /* Tidy up: it deletes for good. */
    await card.click();
    await page
      .getByRole("dialog", { name })
      .getByRole("button", { name: "Delete" })
      .click();
    const deleted = waitForAction(page);

    await page
      .getByRole("alertdialog", { name: `Delete ${name}?` })
      .getByRole("button", { name: /Delete/ })
      .click();
    await deleted;
    await expect(card).toBeHidden(forTheAnswer);

    await expectFitsEveryPhone(page, "/app/library?tab=presets");
    await expectFitsEveryPhone(page, "/app/library?tab=rules");
  });

  test("the Collection is two across, and Statistics fits @phone", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone collection"),
      partner: "Bulbasaur",
    });
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app/collection", { waitUntil: "networkidle" });
    const bulbasaur = page.getByRole("button", { name: /Bulbasaur/ }).first();

    await expect(bulbasaur).toBeVisible();
    expect(
      await bulbasaur.evaluate(
        (card) =>
          getComputedStyle(card.closest("ul")!).gridTemplateColumns.split(" ")
            .length,
      ),
    ).toBe(2);

    await expectFitsEveryPhone(page, "/app/collection");
    await expectFitsEveryPhone(page, "/app/statistics");

    // The four figures stay two across, each label on one line: a narrow
    // tile lets its icon go rather than wrap its words.
    for (const width of [320, 375, 390, 430]) {
      await page.setViewportSize({ width, height: 664 });
      await page.goto("/app/statistics", { waitUntil: "networkidle" });
      const label = page.getByText("Pokémon met", { exact: true });

      await expect(label).toBeVisible();
      const lines = await label
        .locator("xpath=ancestor::div[contains(@class,'tile')][1]")
        .evaluate((tile) =>
          [...tile.querySelectorAll("p")].map((line) =>
            Math.round(
              line.getBoundingClientRect().height /
                parseFloat(getComputedStyle(line).lineHeight),
            ),
          ),
        );

      expect(lines, `at ${width}px`).toEqual([1, 1]);
    }
  });

  test("the Filters sheet's Show switch keeps every word whole @phone", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone filters"),
      partner: "Bulbasaur",
    });

    for (const width of [390, 360, 320]) {
      await page.setViewportSize({ width, height: 664 });
      await page.goto("/app/collection", { waitUntil: "networkidle" });
      const { close, filters } = await openFilters(page);
      const show = filters.getByRole("group", { name: "Show" });

      await expect(show.getByRole("button", { name: /Shiny/ })).toBeAttached();
      // Each option is as wide as its words, and the next starts after it.
      const clashes = await show.evaluate((track) =>
        [...track.querySelectorAll("button")].flatMap((option, index, all) => {
          const next = all[index + 1];
          const squeezed = option.scrollWidth > option.clientWidth + 1;
          const overlaps =
            next !== undefined &&
            option.getBoundingClientRect().right >
              next.getBoundingClientRect().left + 0.5;

          return squeezed || overlaps ? [option.textContent ?? ""] : [];
        }),
      );

      expect(clashes, `at ${width}px`).toEqual([]);
      await close();
    }
  });
});
