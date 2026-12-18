import { expect, test } from "../support/test";

/*
 * Cards of a long list fade in as they scroll into view, once each (#35):
 * the first ones show at once, later ones wait unseen until they come into
 * view, and a device that asks for reduced motion never waits.
 */
const cards = (page: import("@playwright/test").Page) =>
  page.locator('[data-reveal="waiting"], [data-reveal="in"]');

test("Pokémon below the window fade in as they come into view", async ({
  page,
}) => {
  await page.goto("/app/codex/pokemon", { waitUntil: "networkidle" });

  const first = page.locator('a[href*="/app/codex/pokemon/"]').first();

  await expect(first).toBeVisible();
  /* What is in view on arrival never fades. */
  await expect(
    first.locator("xpath=ancestor-or-self::*[@data-reveal]"),
  ).toHaveCount(0);

  /* A card below the window waits unseen, and fades in once it comes into view. */
  const later = page.locator('[data-reveal="waiting"]').first();

  await expect(later).toHaveCSS("opacity", "0");
  const id = await later.evaluate((card) => {
    card.id = "later-card";
    return card.id;
  });
  const card = page.locator(`#${id}`);

  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute("data-reveal", "in");
  await expect(card).toHaveCSS("opacity", "1");
});

test("nothing waits when the device asks for reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/app/codex/pokemon", { waitUntil: "networkidle" });
  await expect(
    page.locator('a[href*="/app/codex/pokemon/"]').first(),
  ).toBeVisible();
  await page.mouse.wheel(0, 1200);
  await expect(cards(page)).toHaveCount(0);
});
