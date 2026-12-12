import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import {
  recordShownObjective,
  startPlay,
  uniquePlayName,
} from "../support/plays";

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

  test("steps the moments down the line on a wide screen, so they read top to bottom", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "A phone has one column.");

    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("History steps"),
      partner: "Bulbasaur",
    });

    await recordShownObjective(page);
    await recordShownObjective(page);
    await page.goto(`/app/plays/play/history?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const cards = page
      .getByRole("list", { name: "Moments" })
      .getByRole("article");

    await expect(cards).toHaveCount(3);
    const boxes = await cards.evaluateAll((elements) =>
      elements.map((element) => {
        const { height, left, top } = element.getBoundingClientRect();

        return { height, left, top };
      }),
    );
    const [first, second, third] = boxes;

    /* Left, right, left: two columns either side of the line. */
    expect(second.left).toBeGreaterThan(first.left + 100);
    expect(third.left).toBe(first.left);
    /* Each starts about half a card below the last, never level with it. */
    expect(second.top - first.top).toBeGreaterThan(first.height / 3);
    expect(second.top).toBeLessThan(first.top + first.height);
    expect(third.top).toBeGreaterThan(second.top);
    expect(third.top).toBeGreaterThanOrEqual(first.top + first.height);

    /* The line runs between the two columns. */
    const line = await page
      .getByRole("list", { name: "Moments" })
      .evaluate((element) => {
        const { left, width } = element.getBoundingClientRect();

        return left + width / 2;
      });

    expect(first.left).toBeLessThan(line);
    expect(second.left).toBeGreaterThan(line);

    /* A month's name is centred on a row of its own, above its cards. */
    const month = await page
      .getByRole("list", { name: "Moments" })
      .getByRole("heading", { name: /^\w+ \d{4}$/ })
      .first()
      .evaluate((element) => {
        const { bottom, left, right } = (
          element.parentElement ?? element
        ).getBoundingClientRect();

        return { bottom, middle: (left + right) / 2 };
      });

    expect(Math.abs(month.middle - line)).toBeLessThan(2);
    expect(month.bottom).toBeLessThanOrEqual(first.top);
    await expectAccessible(page);

    /* A tablet keeps one column beside the line on the left. */
    await page.setViewportSize({ width: 820, height: 1000 });
    const narrow = await cards.evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().left),
    );

    expect(new Set(narrow).size).toBe(1);
  });
});
