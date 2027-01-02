import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";
import { switchStoryView } from "../support/story";

/*
 * Story on its region's map (#109): the same journey as the list, drawn
 * where it happens. These run on a computer and on a phone, where the map
 * opens on where you are and a place opens in a sheet. Red, Blue and Yellow
 * open on it (#698), the other games once you pick Map.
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
  });

  test("opens on the map until you pick List, which it keeps @phone", async ({
    isMobile,
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: uniquePlayName("First view run"),
      partner: "Squirtle",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });

    const map = page.getByRole("group", { name: "Kanto map" });

    /* The next badge waits on its town. */
    await expect(
      map.getByRole("button", { name: /^Pewter City.*your next badge/ }),
    ).toBeVisible(forTheAnswer);

    /* No name runs out of the map. */
    const drawn = page.locator('[data-slot="region-map"]');

    await drawn.getByRole("button", { name: "Names" }).click();
    expect(
      await map.evaluate((frame) => {
        const { left } = frame.getBoundingClientRect();

        return [...frame.querySelectorAll("[data-map-name]")].flatMap(
          (name) => {
            const box = name.getBoundingClientRect();
            const start = box.left - left + frame.scrollLeft;

            return start < 0 || start + box.width > frame.scrollWidth
              ? [name.textContent]
              : [];
          },
        );
      }),
    ).toEqual([]);

    /* On a computer the list stands beside it, so there is nothing to pick (#702). */
    if (!isMobile) {
      await expect(
        page.locator('[data-slot="chapter-toggle"]').first(),
      ).toBeVisible();
      await expect(page.getByRole("group", { name: "Story view" })).toHaveCount(
        0,
      );

      return;
    }

    await switchStoryView(page, "List", isMobile);
    await expect(map).toHaveCount(0);
    await page.reload({ waitUntil: "networkidle" });
    await expect(
      page.locator('[data-slot="chapter-toggle"]').first(),
    ).toBeVisible(forTheAnswer);
    await expect(map).toHaveCount(0);
  });

  /* A map still behind the switch: Red, Blue and Yellow have the list there (#702). */
  test("walks the story's steps in the panel beside the map", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Gold, 1999",
      name: uniquePlayName("Map walk run"),
      partner: "Totodile",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await switchStoryView(page, "Map", false);

    const panel = page.locator("[data-story-panel]");
    const before = panel.getByRole("button", { name: /^Step before: / });
    const after = panel.getByRole("button", { name: /^Step after: / });

    /* It opens on your next objective, the steps round it named, places too. */
    await expect(panel).toHaveAccessibleName("Receive Pokédex", forTheAnswer);
    await expect(before).toHaveAccessibleName(/Route 30/);
    await expect(after).toHaveAccessibleName(/Route 30/);
    await expectAccessible(page);

    /* Recorded, it stays in the panel, and the ways still go from it. */
    await panel.getByRole("button", { name: "Record Receive Pokédex" }).click();
    await expect(panel.getByText(/^Recorded /)).toBeVisible(forTheAnswer);
    await expect(panel).toHaveAccessibleName("Receive Pokédex");
    await expect(after).toHaveAccessibleName(/Route 30/);

    /* A step on keeps focus on the same way, so it can be pressed again. */
    await after.click();
    await expect(panel).toHaveAccessibleName("Route 30");
    await expect(after).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(panel).toHaveAccessibleName("Cherrygrove City");

    /* From a place the map opened there is one way: back to the step you were on. */
    await page
      .getByRole("group", { name: "Johto map", exact: true })
      .getByRole("button", { name: /^Violet City/ })
      .click();
    await expect(panel).toHaveAccessibleName("Violet City");
    await expect(after).toHaveCount(0);
    await panel
      .getByRole("button", { name: "Back to Cherrygrove City" })
      .click();
    await expect(panel).toHaveAccessibleName("Cherrygrove City");

    /* At the first step focus goes to the only way left. */
    for (let step = 0; step < 12 && (await before.count()) > 0; step += 1) {
      await before.click();
    }

    await expect(before).toHaveCount(0);
    await expect(after).toBeFocused();
  });

  test("walks the story's steps under the map on a phone @phone", async ({
    isMobile,
    page,
  }) => {
    test.skip(!isMobile, "Beside the map the panel says what comes next.");
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Map steps run"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });

    const steps = page.getByRole("list", { name: "Story steps" });
    const current = steps.locator('[aria-current="step"]');
    const drawn = page.locator('[data-slot="region-map"]');

    /* Your next objective stands under the map, on the first screen. */
    await expect(current).toContainText("Next objective", forTheAnswer);
    await expect(current).toContainText("Receive Pokédex");
    await expect(current).toBeInViewport({ ratio: 1 });

    /* A choice is one of the steps, and the map moves to where it happens. */
    await steps
      .getByRole("button", { name: /^Choose Fossil/ })
      .evaluate((card) =>
        card.scrollIntoView({ block: "nearest", inline: "center" }),
      );
    await expect(current).toContainText("Choose Fossil");
    await expect(
      drawn.locator('[data-map-place="kanto-mt-moon"]'),
    ).toBeInViewport();
    await expectAccessible(page);

    /* Its card opens it, and closing it comes back to the card. */
    await current.click();
    const sheet = page.getByRole("dialog", { name: "Choose Fossil" });

    await expect(sheet).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(current).toBeFocused();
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

  /* A focused road was lifted over the towns at its ends, and took their clicks (#734). */
  test("opens a town while a road beside it has the keyboard's focus @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Focused road run"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });

    const map = page.getByRole("group", { name: "Kanto map" });
    const detail = page
      .getByRole("dialog")
      .or(page.locator("[data-story-panel]"));

    await expect(map).toBeVisible(forTheAnswer);

    for (const [road, town] of [
      ["Route 6", "Vermilion City"],
      ["Route 1", "Viridian City"],
    ]) {
      const roadButton = map.getByRole("button", {
        name: new RegExp(`^${road}(,|$)`),
      });

      /* Reached with the keyboard, so its ring shows: whole, over the towns. */
      await roadButton.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(roadButton).toBeFocused();
      await expect(roadButton.locator("[data-focus-ring]")).toHaveCSS(
        "outline-width",
        "3px",
      );
      await expect(roadButton.locator("[data-focus-ring]")).toHaveCSS(
        "z-index",
        "20",
      );

      /* The middle of the town is the town's. */
      await map
        .getByRole("button", { name: new RegExp(`^${town}(,|$)`) })
        .click({ timeout: 5_000 });
      await expect(detail.getByRole("heading", { name: town })).toBeVisible(
        forTheAnswer,
      );
      await page.keyboard.press("Escape");
    }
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

  test("opens an Underground Path from both its routes, and goes back to yours @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Two ways in run"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });

    const map = page.getByRole("group", { name: "Kanto map" });
    const drawn = page.locator('[data-slot="region-map"]');
    const detail = page
      .getByRole("dialog")
      .or(page.locator("[data-story-panel]"));

    await expect(map).toBeVisible(forTheAnswer);
    /* Route 6 had no way into it: it was Route 5's alone. */
    await map.getByRole("button", { name: /^Route 6(,|$)/ }).click();
    await detail.getByRole("button", { name: /^Underground Path/ }).click();
    await expect(
      detail.getByRole("heading", { name: "Underground Path", exact: true }),
    ).toBeVisible(forTheAnswer);
    await expect(detail.getByText("In Routes 5 and 6")).toBeVisible();

    for (const slug of ["kanto-route-5", "kanto-route-6"]) {
      await expect(drawn.locator(`[data-picked="${slug}"]`)).toHaveCount(1);
    }

    /* Back goes to the route you came from. */
    await detail.getByRole("button", { name: "Back to Route 6" }).click();
    await expect(detail.getByRole("heading", { name: "Route 6" })).toBeVisible(
      forTheAnswer,
    );
    await expect(
      detail.getByRole("button", { name: /^Underground Path/ }),
    ).toBeFocused();
  });

  test("opens the S.S. Anne from Vermilion City, and comes back @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Harbour run"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });

    const map = page.getByRole("group", { name: "Kanto map" });
    const detail = page
      .getByRole("dialog")
      .or(page.locator("[data-story-panel]"));

    await expect(map).toBeVisible(forTheAnswer);
    /* No wild Pokémon aboard: it opens the captain's milestone. */
    await map.getByRole("button", { name: /^Vermilion City(,|$)/ }).click();
    await detail.getByRole("button", { name: /^S\.S\. Anne/ }).click();
    await expect(
      detail.getByRole("heading", { name: "S.S. Anne", exact: true }),
    ).toBeVisible(forTheAnswer);
    await expect(
      detail.getByText("In Vermilion City", { exact: true }),
    ).toBeVisible();
    await expectAccessible(page);

    const back = detail.getByRole("button", { name: "Back to Vermilion City" });

    await expect(back).toBeFocused();
    await back.click();
    await expect(
      detail.getByRole("button", { name: /^S\.S\. Anne/ }),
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
    await switchStoryView(page, "Map", isMobile);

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
