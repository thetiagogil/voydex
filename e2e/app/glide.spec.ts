import type { Page } from "@playwright/test";

import { expect, test } from "../support/test";

/*
 * A button or link to a place on the same page glides there (`glideTo`), so
 * you see where you went. It ends where the browser's own jump would.
 */

/*
 * Every place the page is drawn at from the next click on. Not from now:
 * Playwright scrolls about by itself until it can press.
 */
const watchScroll = (page: Page) =>
  page.evaluate(() => {
    const seen: { at: number; y: number }[] = [];
    const read = () => {
      const y = Math.round(window.scrollY);

      if (seen.at(-1)?.y !== y) seen.push({ at: performance.now(), y });
      requestAnimationFrame(read);
    };

    Object.assign(window, { seenPlaces: seen });
    window.addEventListener("click", read, { capture: true, once: true });
  });

const readScroll = (page: Page) =>
  page.evaluate(
    () =>
      (window as unknown as { seenPlaces: { at: number; y: number }[] })
        .seenPlaces,
  );

/* The places drawn, once the page has stood still for a moment. */
const readGlide = async (page: Page) => {
  await expect
    .poll(async () => {
      const last = (await readScroll(page)).at(-1);

      return last && last.y > 0
        ? (await page.evaluate(() => performance.now())) - last.at
        : 0;
    })
    .toBeGreaterThan(500);

  return readScroll(page);
};

/* How far a place is from where the browser's own jump puts it. */
const missedBy = (page: Page, id: string) =>
  page.evaluate((placeId) => {
    const before = window.scrollY;

    document.getElementById(placeId)?.scrollIntoView();

    return Math.abs(window.scrollY - before);
  }, id);

/*
 * Opens a page past the trainer step. The step draws the page anew as it
 * closes, which puts it back at its top, so it is over before anything moves.
 */
const openPage = async (page: Page, address: string) => {
  await page.goto(address);

  const step = page.getByRole("form", { name: "Your trainer" });

  await step.getByRole("button", { name: "Continue" }).click();
  await expect(step).toHaveCount(0);
};

const openCharmander = async (page: Page) => {
  await openPage(page, "/app/codex/pokemon/charmander?game=rb");

  const icon = page.getByRole("link", { name: "Add to a Play" });

  await expect(icon).toBeVisible();
  await page.waitForLoadState("networkidle");

  return icon;
};

test.describe("A place on the same page", () => {
  test.use({ trainerStep: "stop" });

  test("glides from the head's Plays icon, focus with it @phone", async ({
    page,
  }) => {
    const icon = await openCharmander(page);

    /* A little down the page, so Back has a place to return to. */
    await page.evaluate(() => window.scrollTo(0, 100));
    await watchScroll(page);
    await icon.click();
    await expect(page).toHaveURL(/#in-your-plays$/);

    const places = await readGlide(page);

    /* Only ever down, never there in one step. */
    expect(places.length).toBeGreaterThan(4);
    for (const [index, { y }] of places.entries()) {
      if (index) expect(y).toBeGreaterThanOrEqual(places[index - 1].y - 1);
    }

    await expect(page.locator("#in-your-plays")).toBeFocused();
    expect(await missedBy(page, "in-your-plays")).toBeLessThan(2);

    /* Back returns to where the click was. */
    await page.goBack();
    await expect(page).not.toHaveURL(/#/);
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBe(places[0].y);
  });

  for (const [asked, still] of [
    ["the device asks for less motion", "device"],
    ["Motion is None", "setting"],
  ] as const) {
    test(`goes at once when ${asked}`, async ({ page }) => {
      if (still === "device") {
        await page.emulateMedia({ reducedMotion: "reduce" });
      }

      const icon = await openCharmander(page);

      if (still === "setting") {
        await page.evaluate(() => {
          document.documentElement.dataset.motion = "none";
        });
      }

      await watchScroll(page);
      await icon.click();
      expect(await readGlide(page)).toHaveLength(2);
      expect(await missedBy(page, "in-your-plays")).toBeLessThan(2);
    });
  }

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

  /* The full team's title changes as it asks, so the place is drawn anew. */
  test("goes to a full team that asks which to replace @phone", async ({
    page,
  }) => {
    await openPage(page, "/app/planner?vg=rb");

    const team = page.getByRole("region", { name: "Your team" });

    await team.getByRole("button", { name: /^Random team$/ }).click();
    await page.getByRole("menuitem", { name: /^Random team/ }).click();
    await expect(team.getByText("6 of 6")).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, 2000));

    /* The first card not on the team, whole on the screen, clear of the bars. */
    const cards = page
      .getByRole("region", { name: "Pick your Pokémon" })
      .getByRole("button", { name: /^[A-Z][a-z]+/, pressed: false });
    const onScreen = () =>
      cards.evaluateAll((all) =>
        all.findIndex((card) => {
          const { bottom, height, top } = card.getBoundingClientRect();

          return height > 60 && top > 200 && bottom < window.innerHeight - 100;
        }),
      );

    await expect.poll(onScreen).toBeGreaterThan(-1);
    await cards.nth(await onScreen()).click();
    await expect(page.locator("#planner-team")).toBeInViewport();
  });
});
