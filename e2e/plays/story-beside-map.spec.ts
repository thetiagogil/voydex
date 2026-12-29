import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";
import { showAllSteps, storyDetail } from "../support/story";

/*
 * Story's list beside its map (#702): from 1024px Red, Blue and Yellow show
 * both at once. A step or place opens where the list was, with the way back
 * to all steps, and the list and the map light each other.
 */
test.describe("Story's list beside the map", () => {
  let playId: string;

  test.beforeEach(async ({ page }) => {
    playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Beside the map run"),
      partner: "Bulbasaur",
    });
    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
  });

  test("opens a step where the list was, and comes back onto its row", async ({
    page,
  }) => {
    const route = page.getByRole("region", { name: "Main game route" });
    const map = page.getByRole("group", { name: "Kanto map" });

    /* Both at once, so there is no view to pick. */
    await expect(route).toBeVisible(forTheAnswer);
    await expect(map).toBeVisible();
    await expect(page.getByRole("group", { name: "Story view" })).toHaveCount(
      0,
    );
    await expectAccessible(page);

    /* A step takes the list's place: the map stays, and focus is on the way back. */
    await route.getByRole("button", { name: /^Boulder Badge(?!,)/ }).click();
    const badge = storyDetail(page, "Boulder Badge");
    const back = page.getByRole("button", { name: "All steps" });

    await expect(badge).toBeVisible();
    await expect(back).toBeFocused();
    await expect(route).toBeHidden();
    await expect(map).toBeVisible();
    await expectAccessible(page);

    /* The arrows walk the steps, and focus stays on the one pressed. */
    const after = page.getByRole("button", { name: /^Step after: / });

    await after.click();
    await expect(storyDetail(page, "Choose Fossil")).toBeVisible();
    await expect(after).toBeFocused();
    await expect(
      page.getByRole("button", { name: "Step before: Boulder Badge" }),
    ).toBeVisible();

    /* Back in the list, the row of the step you were on has focus. */
    await showAllSteps(page);
    await expect(route).toBeVisible();
    await expect(
      route.getByRole("button", { name: /^Choose Fossil/ }),
    ).toBeFocused();
  });

  test("records your next objective on its row, and the list stays", async ({
    page,
  }) => {
    const route = page.getByRole("region", { name: "Main game route" });

    await expect(page.getByText("1 of 19 milestones")).toBeVisible();
    const saved = waitForAction(page);

    await route.getByRole("button", { name: "Record Receive Pokédex" }).click();
    await saved;
    await expect(page.getByText("2 of 19 milestones")).toBeVisible(
      forTheAnswer,
    );
    /* No step opened, and the next one has its Record now. */
    await expect(route).toBeVisible();
    await expect(page.locator("[data-story-panel]")).toHaveCount(0);
    await expect(
      route.getByRole("button", { name: "Record Boulder Badge" }),
    ).toBeVisible();
  });

  test("lights a row's place on the map, and a place's rows in the list", async ({
    page,
  }) => {
    const route = page.getByRole("region", { name: "Main game route" });
    const map = page.getByRole("group", { name: "Kanto map" });
    const drawn = page.locator('[data-slot="region-map"]');
    /* Route 22 is on the list twice: the rival early on, and again before the League. */
    const rows = route.getByRole("button", { name: /^Route 22\b/ });

    await expect(map).toBeVisible(forTheAnswer);
    await expect(rows).toHaveCount(2);
    await expect(drawn.locator('[data-picked="kanto-route-22"]')).toHaveCount(
      0,
    );

    /* Pointed at in the list, its road is drawn as the open one. */
    await rows.first().hover();
    await expect(drawn.locator('[data-picked="kanto-route-22"]')).toHaveCount(
      1,
    );

    /* Pointed at on the map, both its rows come forward, and no other. */
    await map.getByRole("button", { name: /^Route 22(,|$)/ }).hover();
    await expect(route.locator("[data-lit]")).toHaveCount(2);
    await expect(rows.first()).toHaveAttribute("data-lit", "");
    await expect(rows.last()).toHaveAttribute("data-lit", "");
  });

  test("lists each visit to a place opened from the map", async ({ page }) => {
    const map = page.getByRole("group", { name: "Kanto map" });

    await expect(map).toBeVisible(forTheAnswer);
    /* Route 1 is walked four times, the first to Viridian City and back with the parcel. */
    await map.getByRole("button", { name: /^Route 1(,|$)/ }).click();
    const visits = storyDetail(page, "Route 1")
      .locator("ol")
      .filter({ has: page.locator('li[aria-current="step"]') });

    await expect(storyDetail(page, "Route 1").getByText("Visits")).toBeVisible(
      forTheAnswer,
    );
    /* One of them is where you go next. */
    await expect(visits).toHaveCount(1);
    await expect(visits.locator("> li")).toHaveCount(4);
    await expectAccessible(page);
  });

  test("draws every milestone on the map round and one size", async ({
    page,
  }) => {
    const drawn = page.locator('[data-slot="region-map"]');

    await drawn.getByRole("button", { name: "Milestones" }).click();
    await expect(drawn.locator("[data-map-marks] button")).not.toHaveCount(
      0,
      forTheAnswer,
    );
    const sizes = await drawn
      .locator("[data-map-marks] button")
      .evaluateAll((marks) =>
        marks.map((mark) => {
          const box = mark.getBoundingClientRect();
          const corner = Number.parseFloat(
            getComputedStyle(mark).borderTopLeftRadius,
          );

          return {
            height: Math.round(box.height),
            round: corner >= box.width / 2,
            width: Math.round(box.width),
          };
        }),
      );

    expect(sizes.length).toBeGreaterThan(5);
    expect(new Set(sizes.map(({ width }) => width)).size).toBe(1);
    expect(sizes.every(({ height, width }) => height === width)).toBe(true);
    expect(sizes.every(({ round }) => round)).toBe(true);
  });
});
