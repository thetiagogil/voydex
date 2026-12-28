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

  test("shows towns as pictures, and a badge on its town once Milestones is on", async ({
    page,
  }) => {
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
    const drawn = page.locator('[data-slot="region-map"]');

    /* A town is a picture until the milestones are asked for. */
    await expect(
      drawn.locator('[data-map-town="kanto-pewter-city"]'),
    ).toHaveCount(1, forTheAnswer);
    await expect(
      map.getByRole("button", { name: /^Boulder Badge,/ }),
    ).toHaveCount(0);
    await drawn.getByRole("button", { name: "Milestones" }).click();
    await expect(
      drawn.locator('[data-map-town="kanto-pewter-city"]'),
    ).toHaveCount(0);
    await map.getByRole("button", { name: /^Boulder Badge,/ }).click();

    await expect(
      page
        .getByRole("dialog", { name: "Boulder Badge" })
        .or(page.locator("[data-story-panel]"))
        .getByRole("heading", { name: "Boulder Badge" }),
    ).toBeVisible(forTheAnswer);
  });

  test("lists what a town gives access to, and comes back from it @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Map access run"),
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
    const drawn = page.locator('[data-slot="region-map"]');

    await expect(map).toBeVisible(forTheAnswer);
    /* The Safari Zone is entered through Fuchsia City, so it has no mark of its own. */
    await expect(
      drawn.locator('[data-map-place="kanto-safari-zone"]'),
    ).toHaveCount(0);
    await map.getByRole("button", { name: /^Fuchsia City(,|$)/ }).click();

    /* The sheet below 1024px, the panel beside the map above it. */
    const detail = page
      .getByRole("dialog")
      .or(page.locator("[data-story-panel]"));

    await expect(detail.getByText("Access to")).toBeVisible(forTheAnswer);
    await detail.getByRole("button", { name: /^Safari Zone/ }).click();
    await expect(
      detail.getByRole("heading", { name: "Safari Zone" }),
    ).toBeVisible(forTheAnswer);
    await expect(detail.getByText("In Fuchsia City")).toBeVisible();
    /* The town stays the open place on the map. */
    await expect(
      drawn.locator(
        '[data-map-place="kanto-fuchsia-city"] [aria-current="true"]',
      ),
    ).toHaveCount(1);
    await expectAccessible(page);

    const back = detail.getByRole("button", { name: "Back to Fuchsia City" });

    await expect(back).toBeFocused();
    await back.click();
    await expect(
      detail.getByRole("heading", { name: "Fuchsia City" }),
    ).toBeVisible(forTheAnswer);
    await expect(
      detail.getByRole("button", { name: /^Safari Zone/ }),
    ).toBeFocused();
  });

  test("draws a Johto journey with Kanto beside it @phone", async ({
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
    const map = page.getByRole("group", { name: "Johto map", exact: true });
    const regions = page.getByRole("group", { name: "Johto map, its regions" });
    /* How far across the two regions the window is. */
    const getPlace = () =>
      map.evaluate(
        (frame) =>
          (frame.scrollLeft + frame.clientWidth / 2) / frame.scrollWidth,
      );

    /* It opens on the region you are in: Johto, where the journey starts. */
    await expect(map).toBeVisible(forTheAnswer);
    await expect(drawn.locator("[data-map-here]")).toHaveCount(1);

    if (isMobile) {
      await expect(drawn.locator("[data-map-here]")).toBeInViewport();
    }

    await expect(
      regions.getByRole("button", { name: "Johto" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(await getPlace()).toBeLessThan(0.5);

    /*
     * With your partner chosen you stand on Route 30, where Mr. Pokémon
     * lives. Names are off until asked for.
     */
    await expect(drawn.locator("[data-map-here]")).toHaveAttribute(
      "data-map-here",
      "johto-route-30",
    );
    await expect(map.getByText("Violet City")).toHaveClass(/sr-only/);
    await drawn.getByRole("button", { name: "Names" }).click();
    await expect(map.getByText("Violet City")).not.toHaveClass(/sr-only/);
    await drawn.getByRole("button", { name: "Names" }).click();
    await expect(map.getByText("Violet City")).toHaveClass(/sr-only/);

    /* The switch slides to Kanto, on the same drawing, and you stay in Johto. */
    await regions.getByRole("button", { name: "Kanto" }).click();
    await expect(
      regions.getByRole("button", { name: "Kanto" }),
    ).toHaveAttribute("aria-pressed", "true");
    /*
     * Kanto's own middle, where the slide ends: on the way there the page is
     * checked with Johto's roads half out of the window.
     */
    await expect.poll(getPlace).toBeCloseTo(0.75, 3);
    await expect(drawn.locator("[data-map-here]")).toHaveCount(1);
    await expect(
      drawn.locator('[data-map-place="kanto-tohjo-falls"]'),
    ).toHaveCount(1);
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
