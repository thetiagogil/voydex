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
 * Story's one Hide recorded switch: beside the Story's count on a computer,
 * in Story options on a phone. Returns the switch, still on screen on a
 * computer and inside the open options on a phone.
 */
export const openHideRecorded = async (page: Page, phone: boolean) => {
  if (!phone) {
    return page.getByRole("switch", { name: "Hide recorded" });
  }

  await page.getByRole("button", { name: "Story options" }).click();

  return page
    .getByRole("dialog", { name: "Story options" })
    .getByRole("switch", { name: "Hide recorded" });
};

/* Closes Story options on a phone; nothing to close on a computer. */
export const closeStoryOptions = async (page: Page, phone: boolean) => {
  if (!phone) {
    return;
  }

  const options = page.getByRole("dialog", { name: "Story options" });

  await options.getByRole("button", { name: "Done" }).click();
  await options.waitFor({ state: "hidden" });
};
