import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import { measureSwitchKnob } from "../support/boxes";
import { openFilters } from "../support/filters";
import { startPlay, uniquePlayName } from "../support/plays";
import { confirmRecording, pickStoryList } from "../support/story";
import { findSmallTaps, measureTapArea } from "../support/taps";

/*
 * Progress on a phone (#378): the Pokédex's search pinned on top with
 * everything else behind Filters, Story on the next objective with its
 * empty places folded away and nothing over the route, and Collectibles one
 * area at a time. The computer keeps its own layout, so these run in the phone
 * project only.
 */

test.describe("Progress on a phone", () => {
  test.beforeEach(({ page }) => pickStoryList(page));

  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, "The computer keeps its layout (progress.spec.ts).");
  });

  test("finds a Pokémon by name and marks it in one tap, with the rest behind Filters @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone Pokédex run"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/progress/pokedex?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const search = page.getByRole("search").getByRole("searchbox");

    /* Only the search and Filters are pinned: no chips, no dock. */
    await expect(page.getByRole("search").getByRole("button")).toHaveCount(1);
    await expect(
      page.getByRole("region", { name: "What a tap marks" }),
    ).toHaveCount(0);
    expect(await findSmallTaps(page)).toEqual([]);
    await expectAccessible(page);

    /*
     * The Roster's grid: three across from 360px, two below, and every name
     * whole on its card (#415). Four across cut "Charmander" at 360.
     */
    const phone = page.viewportSize()!;

    for (const [width, across] of [
      [390, 3],
      [360, 3],
      [320, 2],
    ]) {
      await page.setViewportSize({ width, height: 800 });
      const cards = await page
        .getByRole("button", { name: /^Mark .+ as Caught$/ })
        .evaluateAll((buttons) =>
          buttons.map((button) => {
            const name = button.parentElement!.querySelector<HTMLElement>(
              "[data-slot=collector-name]",
            )!;

            return {
              cut:
                name.scrollWidth > name.clientWidth + 0.5 ||
                name.scrollHeight > name.clientHeight + 0.5,
              name: name.textContent,
              x: button.getBoundingClientRect().x,
            };
          }),
        );

      expect(
        new Set(cards.slice(0, 6).map((card) => card.x)).size,
        `${width}`,
      ).toBe(across);
      expect(
        cards.filter((card) => card.cut).map((card) => card.name),
        `${width}`,
      ).toEqual([]);
    }
    await page.setViewportSize(phone);

    /* Typed, then one tap marks it. */
    await search.fill("pidg");
    const caught = waitForAction(page);
    await page.getByRole("button", { name: "Mark Pidgey as Caught" }).click();
    await caught;
    await expect(
      page.getByRole("button", { name: "Clear recorded progress for Pidgey" }),
    ).toHaveAttribute("aria-pressed", "true");

    /* What a tap marks waits in Filters, and marking Seen says so until a tap ends it. */
    let sheet = await openFilters(page);
    await sheet.filters
      .getByRole("button", { name: "Seen", exact: true })
      .click();
    await sheet.close();
    const marksSeen = page.getByRole("button", { name: "A tap marks Seen" });

    await expect(marksSeen).toBeVisible();
    const seen = waitForAction(page);
    await page.getByRole("button", { name: "Mark Pidgeotto as Seen" }).click();
    await seen;
    await expect(
      page.getByRole("button", { name: "Remove Seen from Pidgeotto" }),
    ).toBeVisible();
    await marksSeen.click();
    await expect(marksSeen).toHaveCount(0);

    /* Filters holds what to show, with the counts; the search stays pinned as the list scrolls. */
    await search.fill("");
    sheet = await openFilters(page);
    await sheet.filters.getByRole("button", { name: "Caught 1" }).click();
    await sheet.close();
    await expect(page.getByText("Showing 1 of 151 Pokémon")).toBeVisible();
    await page.getByRole("button", { name: "Reset" }).click();
    await page.mouse.wheel(0, 2500);
    await expect(search).toBeInViewport();

    /* Filters is drawn 36px round, its tap reaching 44px every way (#414). */
    const filters = page.getByRole("search").getByRole("button", {
      name: /^Filters/,
    });

    for (const width of [390, 360, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const box = (await filters.boundingBox())!;
      const tap = await measureTapArea(filters);

      expect([box.width, box.height], `${width}`).toEqual([36, 36]);
      expect(tap.width, `${width}`).toBeGreaterThanOrEqual(44);
      expect(tap.height, `${width}`).toBeGreaterThanOrEqual(44);
    }
  });

  test("opens Story on the next objective with empty places folded and nothing over the route @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone Story run"),
      partner: "Charmander",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    /* Nothing over the route: no strip, no button on a row. The next objective is on screen. */
    const next = page.getByRole("button", { name: /Next objective$/ });

    await expect(page.getByRole("button", { name: /^Record / })).toHaveCount(0);
    await expect(next).toBeInViewport({ ratio: 1 });
    /* It is on the first screen, so nothing scrolls: the tabs stay in sight. */
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(
      page.getByRole("link", { name: "Story", exact: true }),
    ).toBeInViewport();

    /* Places with nothing to do there fold away; one with a battle stays. */
    await expect(page.getByRole("button", { name: /^Route 1\b/ })).toHaveCount(
      0,
    );
    await expect(
      page.getByRole("button", { name: /^Route 22\b/ }).first(),
    ).toBeVisible();
    expect(await findSmallTaps(page)).toEqual([]);
    await expectAccessible(page);
    /* Story options bring every place back. */
    await page.getByRole("button", { name: "Story options" }).click();
    const options = page.getByRole("dialog", { name: "Story options" });
    const everyPlace = options.getByRole("switch", {
      name: "Show every place on the way",
    });
    /*
     * The knob sits 2px in from the track's top, bottom and the end it's
     * at: the left off, the right on (#556).
     */
    const reachesEnd = (end: "left" | "right") =>
      /* Polled, as the knob slides over to its end. */
      expect(async () => {
        const gap = await measureSwitchKnob(everyPlace);

        for (const side of [gap.top, gap.bottom, gap[end]]) {
          expect(Math.abs(side - 2)).toBeLessThan(0.5);
        }
      }).toPass();

    await reachesEnd("left");
    await everyPlace.click();
    await expect(everyPlace).toBeChecked();
    await reachesEnd("right");
    await options.getByRole("button", { name: "Done" }).click();
    await options.waitFor({ state: "hidden" });
    await expect(
      page.getByRole("button", { name: /^Route 1\b/ }).first(),
    ).toBeVisible();

    /* The objective's sheet records it, and the route moves on. */
    await next.click();
    const sheet = page.getByRole("dialog");
    const record = sheet.getByRole("button", { name: /^Record / });
    const firstName = (await record.textContent())!.replace(/^Record /, "");
    const recorded = waitForAction(page);

    await record.click();
    await recorded;
    await expect(page.getByText(`${firstName} recorded`)).toBeVisible();
  });

  test("opens on an objective further down the route, with the stops behind it rolled up @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone long Story run"),
      partner: "Charmander",
    });
    const story = `/app/plays/play/progress/story?id=${playId}`;

    await page.goto(story, { waitUntil: "networkidle" });
    /* Three badges in, with everything on the way. */
    await page.getByRole("button", { name: /^Thunder Badge(?!,)/ }).click();
    const recorded = waitForAction(page);

    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Record Thunder Badge" })
      .click();
    await confirmRecording(page);
    await recorded;

    await page.goto(story, { waitUntil: "networkidle" });
    const next = page.getByRole("button", { name: /Next objective$/ });

    await expect(next).toBeInViewport({ ratio: 1 });

    /* What's behind it waits above, rolled up under its button, not to be pressed. */
    await expect(
      page.locator('[data-slot="route-roll"]').first(),
    ).toBeInViewport({ ratio: 1 });
    expect(
      await page
        .getByRole("region", { name: "Main Story" })
        .locator("li")
        .filter({ hasText: "Thunder Badge" })
        .first()
        .evaluate((row) => (row as HTMLElement).inert),
    ).toBe(true);
    expect(await findSmallTaps(page)).toEqual([]);
  });

  test("shows collectibles one area at a time, with big tiles to tick and its actions behind More @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Gold, 1999",
      name: uniquePlayName("Phone Unown run"),
      partner: "Cyndaquil",
    });

    await page.goto(`/app/plays/play/progress/collectibles?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const areas = page.getByRole("list", { name: "Areas" });

    await expect(areas.getByRole("button")).toHaveCount(4, forTheAnswer);
    expect(await findSmallTaps(page)).toEqual([]);
    await expectAccessible(page);

    /* An area opens on its own list; the rest stay behind Areas. */
    await areas
      .getByRole("button", { name: /^After the west chamber/ })
      .click();
    const ticks = page.getByRole("button", { name: /^Unown .+ found$/ });
    const count = await ticks.count();

    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(26);
    expect(await findSmallTaps(page)).toEqual([]);

    /* A tick marks it found with no toast over the list. */
    const found = waitForAction(page);
    await ticks.first().click();
    await found;
    await expect(ticks.first()).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);

    /* Hide collected waits behind the area's one More button, never on the page. */
    await expect(
      page.getByRole("button", { name: "Hide collected" }),
    ).toHaveCount(0);
    await page.getByRole("button", { name: /^More for / }).click();
    await page.getByRole("menuitem", { name: "Hide collected" }).click();
    await expect(ticks).toHaveCount(count - 1);
    await expect(page.getByText(/collected hidden$/)).toBeVisible();

    await page.getByRole("button", { name: "Areas" }).click();
    await expect(areas).toBeVisible();
  });

  test("shows a small set of collectibles on one page, every area at once @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Scarlet, 2022",
      name: uniquePlayName("Phone stakes run"),
      partner: "Fuecoco",
    });

    await page.goto(`/app/plays/play/progress/collectibles?id=${playId}`, {
      waitUntil: "networkidle",
    });

    /* Eight stakes in four areas: no area to open first, nothing to hide. */
    await expect(page.getByRole("heading", { level: 3 })).toHaveCount(
      4,
      forTheAnswer,
    );
    await expect(page.getByRole("list", { name: "Areas" })).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Hide collected" }),
    ).toHaveCount(0);
    const ticks = page.getByRole("button", { name: / found$/, pressed: false });

    await expect(ticks).toHaveCount(8);
    expect(await findSmallTaps(page)).toEqual([]);
    await expectAccessible(page);

    const found = waitForAction(page);
    await ticks.first().click();
    await found;
    await expect(ticks).toHaveCount(7);
    await expect(page.getByRole("button", { name: / found$/ })).toHaveCount(8);
  });
});
