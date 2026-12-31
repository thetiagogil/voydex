import { expect, type Locator, type Page, test } from "../support/test";

import { forTheAnswer, waitForAction } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";
import { showRecorded, storyDetail } from "../support/story";

/*
 * A choice (Choose Starter, Choose Fossil) keeps its own mark once you pick:
 * the Pokémon you chose shows on the stop's right, never in its marker, so
 * it is never drawn twice.
 */
test.describe("Story choices", () => {
  const stop = (page: Page) =>
    page.getByRole("button", { name: /^Choose Starter/ });

  /* The mark a marker draws: its icon's drawing, and whether it holds a picture. */
  const markOf = async (marker: Locator) =>
    marker.evaluate((node) => ({
      drawing: node.querySelector("svg")?.innerHTML ?? null,
      pictures: node.querySelectorAll("img").length,
    }));

  /* Totodile's pictures inside a part of the page. */
  const totodile = (part: Locator) => part.locator('img[src*="totodile" i]');

  const routeMark = (page: Page) =>
    markOf(stop(page).locator("[data-route-node]"));

  test("keep their own mark once you pick, with the Pokémon on the right @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Gold, 1999",
      name: uniquePlayName("Choice mark"),
      partner: null,
    });
    const storyPath = `/app/plays/play/progress/story?id=${playId}`;

    await page.goto(storyPath);
    await expect(stop(page)).toBeVisible(forTheAnswer);
    const undecided = await routeMark(page);

    expect(undecided.drawing).not.toBeNull();
    expect(undecided.pictures).toBe(0);

    /* Pick the partner on the Overview, where the objective asks for it. */
    await page.goto(`/app/plays/play?id=${playId}`);
    const picked = waitForAction(page);

    await page
      .getByRole("region", { name: "Choose Starter" })
      .getByRole("button", { name: "Totodile is my partner" })
      .click();
    await picked;

    /* Recorded, it is rolled up as you come back. */
    await page.goto(storyPath);
    await expect(page.locator("[data-route-roll]").first()).toBeVisible(
      forTheAnswer,
    );
    await showRecorded(page);
    await expect(stop(page)).toBeVisible();
    /* Totodile shows once, on the stop's right, and the marker is unchanged. */
    await expect(totodile(stop(page))).toHaveCount(1);
    expect(await routeMark(page)).toEqual(undecided);

    /* Its detail names Totodile once, under Decision, not in its head too. */
    await stop(page).click();
    const detail = storyDetail(page, "Choose Starter");

    await expect(
      detail.getByRole("paragraph").filter({ hasText: /^Decision$/ }),
    ).toBeVisible();
    await expect(totodile(detail)).toHaveCount(1);
  });
});
