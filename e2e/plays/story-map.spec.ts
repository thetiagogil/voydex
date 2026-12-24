import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";

/*
 * Story on its region's map (#109): the same journey as the list, drawn
 * where it happens. These run on a computer and on a phone, where the map
 * opens on where you are and a place opens in a sheet.
 */
test.describe("Story map", () => {
  test("draws a Kanto journey and opens a road @phone", async ({
    isMobile,
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Map run"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page
      .getByRole("group", { name: "Story view" })
      .getByRole("button", { name: "Map" })
      .click();

    const map = page.getByRole("group", { name: "Kanto map" });
    /* The drawing itself, which an open sheet hides from the roles. */
    const drawn = page.locator('[data-slot="region-map"]');

    await expect(map).toBeVisible(forTheAnswer);

    if (isMobile) {
      /* It opens on where you are, however little of the map fits. */
      await expect(drawn.locator("[data-map-here]")).toBeInViewport();
    }

    await map.getByRole("button", { name: /^Route 1(,|$)/ }).click();

    /* The sheet below 1024px, the panel beside the map above it. */
    const detail = page
      .getByRole("dialog", { name: "Route 1" })
      .or(page.locator("[data-story-panel]"));

    await expect(detail.getByText("Pokémon found here")).toBeVisible(
      forTheAnswer,
    );
    await expect(drawn.locator('[data-picked="kanto-route-1"]')).toHaveCount(1);
    await expectAccessible(page);

    /* The view you picked is the one Story opens on next time. */
    await page.reload({ waitUntil: "networkidle" });
    await expect(map).toBeVisible(forTheAnswer);
  });

  test("opens a badge from its mark on its town", async ({ page }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Map badge run"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page
      .getByRole("group", { name: "Story view" })
      .getByRole("button", { name: "Map" })
      .click();

    const map = page.getByRole("group", { name: "Kanto map" });

    await map.getByRole("button", { name: /^Boulder Badge,/ }).click();

    await expect(
      page
        .getByRole("dialog", { name: "Boulder Badge" })
        .or(page.locator("[data-story-panel]"))
        .getByRole("heading", { name: "Boulder Badge" }),
    ).toBeVisible(forTheAnswer);
  });

  test("draws a Johto journey with Kanto as its second page @phone", async ({
    isMobile,
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Gold, 1999",
      name: uniquePlayName("Two region run"),
      partner: "Totodile",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page
      .getByRole("group", { name: "Story view" })
      .getByRole("button", { name: "Map" })
      .click();

    const drawn = page.locator('[data-slot="region-map"]');

    /* It opens on the page you are on: Johto, where the journey starts. */
    await expect(
      page.getByRole("group", { name: "Johto map, Johto" }),
    ).toBeVisible(forTheAnswer);
    await expect(drawn.locator("[data-map-here]")).toHaveCount(1);

    if (isMobile) {
      await expect(drawn.locator("[data-map-here]")).toBeInViewport();
    }

    await expect(
      drawn.locator('[data-map-place="kanto-pallet-town"]'),
    ).toHaveCount(0);

    await page
      .getByRole("group", { name: "Johto map, its regions" })
      .getByRole("button", { name: "Kanto" })
      .click();

    const kanto = page.getByRole("group", { name: "Johto map, Kanto" });

    /* Kanto as Gold walks it: in from Tohjo Falls, and you are not on it. */
    await expect(kanto).toBeVisible();
    await expect(kanto.getByText("Tohjo Falls")).toBeVisible();
    await expect(drawn.locator("[data-map-here]")).toHaveCount(0);
    await expect(
      drawn.locator('[data-map-place="johto-new-bark-town"]'),
    ).toHaveCount(0);
    await expectAccessible(page);
  });

  test("keeps the list for a game whose places no map has yet", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon FireRed, 2004",
      name: uniquePlayName("No map run"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await expect(
      page.getByRole("heading", { name: /Story/ }).first(),
    ).toBeAttached(forTheAnswer);
    await expect(page.getByRole("group", { name: "Story view" })).toHaveCount(
      0,
    );
  });
});
