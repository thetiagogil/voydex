import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { startPlay, uniquePlayName } from "../support/plays";

test.describe("History", () => {
  test("draws the moments on one line from where the Play starts", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("History run"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/history?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const line = page.getByRole("list", { name: "Moments" });
    const stops = line.locator(":scope > li");

    /* Newest first: where the Play started closes the line. */
    await expect(stops.last()).toContainText(/^Started/);
    await expectAccessible(page);

    /* Each month lists its own moments, named after it. */
    await expect(
      line.getByRole("list", { name: /^\w+ \d{4}$/ }).first(),
    ).toBeVisible();

    /* Oldest first: the line starts at the top. */
    await page.getByRole("button", { name: "Show search and filters" }).click();
    await page.getByRole("combobox", { name: "Sort History" }).click();
    await page.getByRole("option", { name: "Oldest first" }).click();
    await expect(stops.first()).toContainText(/^Started/);

    /* A filter shows part of the story, so the start of it steps away. */
    await page
      .getByRole("form", { name: "Filter History" })
      .getByRole("button", { name: /^Story/ })
      .click();
    await expect(
      line.getByRole("heading", { name: "Started", exact: true }),
    ).toHaveCount(0);
  });
});
