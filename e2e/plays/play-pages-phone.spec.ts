import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";
import { findSidewaysScrollers } from "../support/sideways";
import { findSmallTaps } from "../support/taps";

/*
 * A Play's pages you open now and then, on a phone (#382): History, Team
 * analysis and Play settings each have a phone layout, nothing scrolls
 * sideways and every tap is a whole one. The computer keeps its layouts
 * (`history.spec.ts`, `team-analysis.spec.ts`, `settings.spec.ts`).
 */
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

test.describe("A Play's other pages on a phone", () => {
  let playId = "";

  test.beforeEach(async ({ isMobile, page }) => {
    test.skip(!isMobile, "The computer keeps its own layouts.");
    playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone pages"),
      partner: "Squirtle",
    });
  });

  test("Play settings is a list of its cards, each a page of its own @phone", async ({
    page,
  }) => {
    await page.goto(`/app/plays/play/settings?id=${playId}`, {
      waitUntil: "networkidle",
    });

    const rows = page.getByRole("navigation", {
      name: "Play settings sections",
    });

    for (const row of [
      "General",
      "Tracking",
      "Challenge rules",
      "Tags",
      "Archive or delete",
    ]) {
      await expect(
        rows.getByRole("link", { name: new RegExp(`^${row}`) }),
      ).toBeVisible();
    }
    /* Red has no expansions, so no row for them. */
    await expect(rows.getByRole("link", { name: /^Expansions/ })).toHaveCount(
      0,
    );
    /* The cards wait behind their rows. */
    await expect(page.getByRole("region", { name: "General" })).toBeHidden();
    await expectAccessible(page);

    await rows.getByRole("link", { name: /^Tracking/ }).click();
    await page.waitForURL(/section=tracking/);
    await expect(page.getByRole("region", { name: "Tracking" })).toBeVisible();
    await expect(page.getByRole("region", { name: "General" })).toBeHidden();
    await expectAccessible(page);

    /* The way back is on the band. */
    await page
      .getByRole("group", { name: "Play settings" })
      .getByRole("link", { name: "Play settings" })
      .click();
    await expect(rows).toBeVisible();

    await expectFitsEveryPhone(page, `/app/plays/play/settings?id=${playId}`);
    await expectFitsEveryPhone(
      page,
      `/app/plays/play/settings?id=${playId}&section=general`,
    );

    /* With a change waiting, its Save row still fits the card, and the card the screen. */
    const general = page.getByRole("region", { name: "General" });

    /* A row each on a phone, the whole row a tap. */
    await general.getByRole("radio", { name: "Paused" }).click();
    await general
      .getByRole("button", { name: "Save" })
      .scrollIntoViewIfNeeded();
    await expect(general.getByRole("button", { name: "Save" })).toBeInViewport({
      ratio: 1,
    });
    expect(
      await general.evaluate(
        (card) => card.getBoundingClientRect().right <= window.innerWidth,
      ),
    ).toBe(true);
  });

  test("Team analysis shows only the types to watch until See all @phone", async ({
    page,
  }) => {
    await page.goto(`/app/plays/play/team/analysis?id=${playId}`, {
      waitUntil: "networkidle",
    });

    const matchups = page.getByRole("region", { name: "Defensive matchups" });

    /* One Squirtle: no type hits two of the team hard, so none to watch. */
    await expect(matchups).toContainText("No type to watch", forTheAnswer);
    await expect(
      matchups.getByRole("heading", { name: /^Electric/ }),
    ).toHaveCount(0);

    const seeAll = matchups.getByRole("button", { name: /^See all \d+ types/ });

    await seeAll.click();
    await expect(
      matchups.getByRole("heading", { name: /^Electric/ }),
    ).toBeVisible();
    await matchups
      .getByRole("button", { name: "Only the types to watch" })
      .click();
    await expect(
      matchups.getByRole("heading", { name: /^Electric/ }),
    ).toHaveCount(0);
    /* Back at the top, so no chip sits under the red bar as axe reads it. */
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectAccessible(page);

    await expectFitsEveryPhone(
      page,
      `/app/plays/play/team/analysis?id=${playId}`,
    );
  });

  test("History has no button of its own, as the red + adds a note @phone", async ({
    page,
  }) => {
    await page.goto(`/app/plays/play/history?id=${playId}`, {
      waitUntil: "networkidle",
    });

    await expect(
      page.getByRole("heading", { name: "History", level: 2 }),
    ).toBeVisible();
    await expect(
      page.getByRole("main").getByRole("button", { name: "Add a note" }),
    ).toHaveCount(0);
    await expectAccessible(page);
    await expectFitsEveryPhone(page, `/app/plays/play/history?id=${playId}`);
  });
});
