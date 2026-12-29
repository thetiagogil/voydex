import type { Page } from "@playwright/test";

/*
 * Story's detail for a milestone or place: the panel beside the route from
 * 1024px, the bottom sheet below it.
 */
export const storyDetail = (page: Page, name: string) =>
  page
    .getByRole("dialog", { name })
    .or(page.getByRole("region", { exact: true, name }));

/*
 * Opens every folded chapter on the Story route, so any stop can be reached.
 * The chapters are drawn together once the Story is read: before that none
 * is there to open.
 */
export const openAllChapters = async (page: Page) => {
  await page.locator('[data-slot="chapter-toggle"]').first().waitFor();

  const folded = page.locator(
    '[data-slot="chapter-toggle"][aria-expanded="false"]',
  );

  while ((await folded.count()) > 0) {
    await folded.first().click();
  }
};

/*
 * A phone folds the places with nothing to do there, and its Story options
 * (the button at the end of the views' row) bring every place back.
 */
export const showEveryPlace = async (page: Page) => {
  await page.getByRole("button", { name: "Story options" }).click();
  const options = page.getByRole("dialog", { name: "Story options" });

  await options
    .getByRole("switch", { name: "Show every place on the way" })
    .click();
  await options.getByRole("button", { name: "Done" }).click();
  await options.waitFor({ state: "hidden" });
};

/*
 * The list opens at your next step, with what you had recorded when you came
 * rolled up above it. This unrolls it, so a recorded stop can be pressed.
 */
export const showRecorded = async (page: Page) => {
  const roll = page.locator('[data-route-roll][aria-expanded="false"]');

  while ((await roll.count()) > 0) {
    await roll.first().click();
  }
};

/*
 * Record on a milestone further on records the ones before it too, so it
 * asks first: this says yes.
 */
export const confirmRecording = (page: Page) =>
  page
    .getByRole("alertdialog", { name: /^Record \d+ milestones\?$/ })
    .getByRole("button", { name: /^Record \d+$/ })
    .click();

/*
 * Red, Blue and Yellow open Story on the map (#698). A test about the list
 * starts on a device that picked List, which wins over it below 1024px. From
 * 1024px those games have the list beside the map whatever was picked (#702).
 */
export const pickStoryList = (page: Page) =>
  page.addInitScript(() => {
    window.localStorage.setItem("voydex-story-view", "list");
  });

/*
 * Beside the map (#702) a step or place opens where the list was: this is the
 * way back to the list.
 */
export const showAllSteps = (page: Page) =>
  page.getByRole("button", { name: "All steps" }).click();

/*
 * Story on its map or as a list: the switch beside its head on a computer, in
 * Story options on a phone, which close once you pick.
 */
export const switchStoryView = async (
  page: Page,
  view: "List" | "Map",
  phone: boolean,
) => {
  if (phone) {
    await page.getByRole("button", { name: "Story options" }).click();
  }

  await page
    .getByRole("group", { name: "Story view" })
    .getByRole("button", { name: view })
    .click();

  if (phone) {
    await page
      .getByRole("dialog", { name: "Story options" })
      .waitFor({ state: "hidden" });
  }
};
