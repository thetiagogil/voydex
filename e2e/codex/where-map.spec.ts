import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer } from "../support/actions";

/*
 * See on the map in a Pokémon's Where to find (#109): a game whose map is
 * drawn opens it in a sheet with the Pokémon's places lit and, under it,
 * the places by how it is met there. These run on a computer and on a phone, where the sheet
 * comes from the bottom and the map opens on the lit places.
 */
test.describe("Where to find on the map", () => {
  test("opens a game's map with the places lit, and a place in the list and on the map pick each other @phone", async ({
    isMobile,
    page,
  }) => {
    await page.goto("/app/codex/pokemon/abra?game=yellow", {
      waitUntil: "networkidle",
    });

    const whereToFind = page.locator("#where-to-find");

    if (isMobile) {
      /* A phone lists a game's first two places until asked for all. */
      await whereToFind
        .getByRole("button", { name: /Show all 5 places/ })
        .click();
    }

    /* A prize says whose it is and what it costs. */
    await expect(
      whereToFind.getByText("Game Corner prize for 230 coins, Lv 15"),
    ).toBeVisible(forTheAnswer);

    await whereToFind
      .getByRole("button", {
        name: "See on the map where it is found in Yellow",
      })
      .click();

    const sheet = page.getByRole("dialog", { name: "Abra in Yellow" });
    const map = sheet.getByRole("group", {
      name: "Abra in Yellow, Kanto map",
    });
    const drawn = sheet.locator('[data-slot="region-map"]');

    await expect(map).toBeVisible(forTheAnswer);

    /* Yellow's Abra: four roads round Saffron City and Celadon's prize. */
    for (const slug of [
      "kanto-route-5",
      "kanto-route-6",
      "kanto-route-7",
      "kanto-route-8",
      "kanto-celadon-city",
    ]) {
      await expect(
        drawn.locator(`[data-lit="${slug}"]`).first(),
      ).toBeAttached();
    }

    await expect(drawn.locator('[data-lit="kanto-route-1"]')).toHaveCount(0);
    /* Only where it is found is a button: a town it isn't in is just drawn. */
    await expect(map.getByRole("button", { name: "Pallet Town" })).toHaveCount(
      0,
    );

    if (isMobile) {
      /* It opens on the lit places, however little of the map fits. */
      await expect(
        drawn.locator('[data-map-place="kanto-saffron-city"]'),
      ).toBeInViewport();
    }

    /* The places stand under how it is met, each way named once. */
    const grass = sheet
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Tall grass" }) });
    const prizes = sheet.locator("section").filter({
      has: page.getByRole("heading", { name: "Game Corner prize" }),
    });

    /* The chips are the count: no "4 places" beside the way. */
    await expect(grass).not.toContainText("places");
    /* Whose places these are: its small picture beside the title. */
    await expect(
      sheet.locator('[data-no-pokemon-tip="subject"]'),
    ).toBeVisible();
    await expect(grass.getByRole("button")).toHaveText([
      "Route 5Lv 7",
      "Route 6Lv 7",
      "Route 8Lv 15–19",
      "Route 7Lv 15–26",
    ]);

    /* A place in the list shows on the map. */
    const route8 = grass.getByRole("button", { name: /Route 8/ });

    await route8.click();
    await expect(route8).toHaveAttribute("aria-pressed", "true");
    await expect(drawn.locator('[data-picked="kanto-route-8"]')).toHaveCount(1);

    /* A lit place on the map marks it in the list, and the other lets go. */
    const prize = prizes.getByRole("button", { name: /Celadon City/ });

    await map.getByRole("button", { name: "Celadon City" }).click();
    await expect(prize).toHaveAttribute("aria-pressed", "true");
    await expect(route8).toHaveAttribute("aria-pressed", "false");
    await expect(prize).toContainText("230 coins");
    await expectAccessible(page);

    /* Escape closes the sheet and the focus goes back to the button. */
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);
  });

  test("lists the ways in their own order, the rods together", async ({
    page,
  }) => {
    await page.goto("/app/codex/pokemon/magikarp?game=rb", {
      waitUntil: "networkidle",
    });

    await page
      .locator("#where-to-find")
      .getByRole("button", { name: /See on the map where it is found in Red/ })
      .first()
      .click();

    const sheet = page.getByRole("dialog", { name: /Magikarp in Red/ });

    /* Not the order the story meets them in, which puts Bought between. */
    await expect(sheet.getByRole("heading", { level: 3 })).toHaveText([
      "Old Rod",
      "Super Rod",
      "Bought",
    ]);
    /* What it costs comes before the level, as it does in the list. */
    await expect(
      sheet.getByRole("button", { name: /Route 4.*500 Poké Dollars.*Lv 5/ }),
    ).toBeVisible();
  });

  test("opens Hoenn's map for Emerald with its own places, and not for Ruby", async ({
    page,
  }) => {
    await page.goto("/app/codex/pokemon/zigzagoon?game=emerald", {
      waitUntil: "networkidle",
    });

    const whereToFind = page.locator("#where-to-find");

    await whereToFind
      .getByRole("button", {
        name: /See on the map where it is found in Emerald/,
      })
      .first()
      .click();

    const emerald = page.getByRole("dialog", { name: /Zigzagoon in Emerald/ });

    await expect(
      emerald.locator('[data-lit="hoenn-route-101"]').first(),
    ).toBeAttached();
    /* Emerald's own place is drawn on Emerald's map. */
    await expect(
      emerald.locator(
        '[data-map-place="hoenn-battle-frontier-generation-iii"]',
      ),
    ).toHaveCount(1);

    await page.keyboard.press("Escape");
    await expect(emerald).toHaveCount(0);
    await whereToFind
      .getByRole("button", { name: /See on the map where it is found in Ruby/ })
      .first()
      .click();

    const ruby = page.getByRole("dialog", { name: /Zigzagoon in Ruby/ });

    await expect(
      ruby.locator('[data-lit="hoenn-route-101"]').first(),
    ).toBeAttached();
    await expect(
      ruby.locator('[data-map-place="hoenn-battle-frontier-generation-iii"]'),
    ).toHaveCount(0);
  });

  test("opens Johto's map for Gold with Kanto beside it", async ({ page }) => {
    await page.goto("/app/codex/pokemon/pidgey?game=gs", {
      waitUntil: "networkidle",
    });

    await page
      .locator("#where-to-find")
      .getByRole("button", { name: /See on the map where it is found in Gold/ })
      .first()
      .click();

    const sheet = page.getByRole("dialog", { name: "Pidgey in Gold" });
    const drawn = sheet.locator('[data-slot="region-map"]');
    const map = sheet.getByRole("group", { name: /Johto map$/ });
    const regions = sheet.getByRole("group", { name: /its regions$/ });
    /* How far across the two regions the window is. */
    const getPlace = () =>
      map.evaluate(
        (frame) =>
          (frame.scrollLeft + frame.clientWidth / 2) / frame.scrollWidth,
      );

    /* It opens on Johto, and the switch counts what is lit in each region. */
    await expect(map).toBeVisible();
    await expect(regions.getByRole("button")).toHaveText([
      /^Johto\s*\d+$/,
      /^Kanto\s*\d+$/,
    ]);
    await expect(
      regions.getByRole("button", { name: /Johto/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      drawn.locator('[data-lit="johto-route-29"]').first(),
    ).toBeAttached();
    await expect(
      drawn.locator('[data-lit="kanto-route-1"]').first(),
    ).toBeAttached();

    /* A Kanto place picked in the list slides the map to Kanto. */
    await sheet
      .getByRole("button", { name: /^Route 1 Lv/ })
      .first()
      .click();
    await expect(drawn.locator('[data-picked="kanto-route-1"]')).toHaveCount(1);
    await expect(
      regions.getByRole("button", { name: /Kanto/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect.poll(getPlace).toBeGreaterThan(0.5);

    /* And the switch slides back. */
    await regions.getByRole("button", { name: /Johto/ }).click();
    await expect.poll(getPlace).toBeLessThan(0.5);
    await expectAccessible(page);
  });

  test("offers no map for a game that has none yet", async ({ page }) => {
    await page.goto("/app/codex/pokemon/magikarp?game=swsh", {
      waitUntil: "networkidle",
    });

    const whereToFind = page.locator("#where-to-find");

    await expect(whereToFind.getByText(/Lv \d/).first()).toBeVisible(
      forTheAnswer,
    );
    await expect(
      whereToFind.getByRole("button", { name: /See on the map/ }),
    ).toHaveCount(0);
  });
});
