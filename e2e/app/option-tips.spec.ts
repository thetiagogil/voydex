import { expect, test, type Locator, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { openNewPlayOptions } from "../support/plays";

/*
 * An option in a picker's list opens its tip from its whole row
 * (`OptionTip`): the tip closes as soon as the list scrolls and a preset's
 * lists its rules, each with what it does. A phone opens the same card
 * from the faint "i" at the row's end.
 */
const hoverTip = (page: Page) => page.locator('[data-slot="tooltip-content"]');

/* New Play's last screen with the rule picker open: presets, then rules. */
const openRulePicker = async (page: Page) => {
  await page.goto("/app?new=1");
  const dialog = page.getByRole("dialog", { name: "New Play" });

  await dialog.getByRole("option", { name: "Pokémon Red, 1996" }).click();
  await dialog.getByRole("button", { name: "Next" }).click();
  await dialog.getByRole("button", { name: "Decide later" }).click();
  await openNewPlayOptions(page);
  await dialog
    .getByRole("group", { name: "Challenge rules" })
    .getByRole("combobox", { name: "Add rule" })
    .click();
  await expect(
    page.getByRole("option", { name: "Nuzlocke, 4 rules", exact: true }),
  ).toBeVisible();
};

/* The pointer at the row's far end, well clear of its name. */
const hoverRowEnd = async (page: Page, row: Locator) => {
  const box = (await row.boundingBox())!;
  const point = { x: box.x + box.width - 10, y: box.y + box.height / 2 };

  await page.mouse.move(point.x, point.y, { steps: 3 });

  return point;
};

test.describe("Option tips", () => {
  test("the whole row opens an option's tip, with no mark on its name", async ({
    isMobile,
    page,
  }) => {
    test.skip(isMobile, "A phone has no hover (below).");
    await openRulePicker(page);
    const row = page.getByRole("option", {
      name: "First catch per area",
      exact: true,
    });

    await hoverRowEnd(page, row);
    await expect(hoverTip(page)).toContainText("First catch per area");
    await expect(hoverTip(page)).toContainText(
      "Catch only the first Pokémon you meet in each area.",
    );
    /* The name is plain words, and a mouse sees no "i". */
    await expect(row.locator(".tip-words")).toHaveCount(0);
    await expect(row.locator('[data-slot="popover-trigger"]')).toBeHidden();
    await expectAccessible(page);

    /* Leaving the list closes it. */
    await page.mouse.move(8, 8);
    await expect(hoverTip(page)).toHaveCount(0);
  });

  test("a tip closes when the list scrolls and waits for the pointer to move", async ({
    isMobile,
    page,
  }) => {
    test.skip(isMobile, "A phone has no hover.");
    await openRulePicker(page);
    const point = await hoverRowEnd(
      page,
      page.getByRole("option", { name: "First catch per area", exact: true }),
    );

    await expect(hoverTip(page)).toBeVisible();
    await page.mouse.wheel(0, 150);
    await expect(hoverTip(page)).toHaveCount(0);
    await expect
      .poll(() =>
        page
          .locator('[data-slot="combobox-list"]')
          .evaluate((list) => list.scrollTop),
      )
      .toBeGreaterThan(0);
    /* Another row is under the still pointer now: it stays quiet. */
    await page.waitForTimeout(1_000);
    await expect(hoverTip(page)).toHaveCount(0);
    /* The pointer moves again: the row under it opens its own. */
    await page.mouse.move(point.x - 3, point.y + 1);
    await expect(hoverTip(page)).toBeVisible();
    await expect(hoverTip(page)).not.toContainText("First catch per area");
  });

  test("a preset's tip lists its rules and what each one does", async ({
    isMobile,
    page,
  }) => {
    test.skip(isMobile, "A phone has no hover (below).");
    await openRulePicker(page);
    await hoverRowEnd(
      page,
      page.getByRole("option", { name: "Nuzlocke, 4 rules", exact: true }),
    );
    const tip = hoverTip(page);

    await expect(tip).toContainText("4 rules");
    for (const [rule, what] of [
      [
        "First catch per area",
        "Catch only the first Pokémon you meet in each area.",
      ],
      ["Nickname everything", "Give every Pokémon you catch a nickname."],
      ["Release on faint", "A Pokémon that faints is gone"],
      ["Whiteout ends the run", "If your whole team faints, the run is over."],
    ]) {
      await expect(
        tip.getByRole("listitem").filter({ hasText: rule }),
      ).toContainText(what);
    }
    await expectAccessible(page);
  });

  test("a phone opens the same card from the row's end, and the row stays unpicked @phone", async ({
    isMobile,
    page,
  }) => {
    test.skip(!isMobile, "A mouse hovers the row (above).");
    await openRulePicker(page);
    const row = page.getByRole("option", {
      name: "Nuzlocke, 4 rules",
      exact: true,
    });

    await row.locator('[data-slot="popover-trigger"]').tap();
    const card = page.locator(
      '[data-slot="popover-content"] [data-slot="tip-card"]',
    );

    await expect(card).toContainText("4 rules");
    await expect(
      card.getByRole("listitem").filter({ hasText: "Release on faint" }),
    ).toContainText("A Pokémon that faints is gone");
    /* The list is still open and nothing was added. */
    await expect(row).toBeVisible();
    await expect(page.getByRole("button", { name: /^Remove / })).toHaveCount(0);
  });
});
