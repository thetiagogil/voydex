import type { Page } from "@playwright/test";

import { expect, test } from "../support/test";

/*
 * A button or link to a place on the same page glides there (`glideTo`), so
 * you see where you went. It ends where the browser's own jump would.
 */

/* Every place the page is drawn at, from now on. */
const watchScroll = (page: Page) =>
  page.evaluate(() => {
    const seen: { at: number; y: number }[] = [];
    const read = () => {
      const y = Math.round(window.scrollY);

      if (seen.at(-1)?.y !== y) seen.push({ at: performance.now(), y });
      requestAnimationFrame(read);
    };

    Object.assign(window, { seenPlaces: seen });
    read();
  });

const readScroll = (page: Page) =>
  page.evaluate(
    () =>
      (window as unknown as { seenPlaces: { at: number; y: number }[] })
        .seenPlaces,
  );

/* How far a place is from where the browser's own jump puts it. */
const missedBy = (page: Page, id: string) =>
  page.evaluate((placeId) => {
    const before = window.scrollY;

    document.getElementById(placeId)?.scrollIntoView();

    return Math.abs(window.scrollY - before);
  }, id);

const openCharmander = async (page: Page) => {
  await page.goto("/app/codex/pokemon/charmander?game=rb");

  const icon = page.getByRole("link", { name: "Add to a Play" });

  await expect(icon).toBeVisible();
  await page.waitForLoadState("networkidle");

  return icon;
};

test.describe("A place on the same page", () => {
  test("glides from the head's Plays icon, focus with it @phone", async ({
    page,
  }) => {
    const icon = await openCharmander(page);

    await watchScroll(page);
    await icon.click();
    await expect(page).toHaveURL(/#in-your-plays$/);
    await expect
      .poll(async () => (await readScroll(page)).length)
      .toBeGreaterThan(4);
    await expect.poll(() => missedBy(page, "in-your-plays")).toBeLessThan(2);

    const places = await readScroll(page);

    /* Only ever down, never there in one step. */
    for (const [index, { y }] of places.entries()) {
      if (index) expect(y).toBeGreaterThanOrEqual(places[index - 1].y - 1);
    }

    await expect(page.locator("#in-your-plays")).toBeFocused();

    /* Back returns to the top. */
    await page.goBack();
    await expect(page).not.toHaveURL(/#/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("goes at once when the device asks for less motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    const icon = await openCharmander(page);

    await watchScroll(page);
    await icon.click();
    await expect.poll(() => missedBy(page, "in-your-plays")).toBeLessThan(2);
    expect((await readScroll(page)).length).toBeLessThanOrEqual(2);
  });

  test("stops when you scroll yourself", async ({ page }) => {
    const icon = await openCharmander(page);

    /* A wheel turn as soon as the page has started to move. */
    await page.evaluate(() =>
      window.addEventListener(
        "scroll",
        () => window.dispatchEvent(new WheelEvent("wheel")),
        { once: true },
      ),
    );
    await icon.click();
    await expect(page).toHaveURL(/#in-your-plays$/);
    await page.waitForTimeout(600);
    expect(await missedBy(page, "in-your-plays")).toBeGreaterThan(100);
  });
});
