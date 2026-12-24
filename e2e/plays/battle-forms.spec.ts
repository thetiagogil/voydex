import { expect, test, type Locator, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { findOffCentreIcons } from "../support/icon-centres";
import { openAllChapters } from "../support/story";
import { forTheAnswer, waitForAction } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";

test.describe("Battle forms", () => {
  test("an opponent's Mega shows in its Story battle", async ({ page }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Omega Ruby, 2014",
      name: uniquePlayName("Hoenn run"),
      partner: "Treecko",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await openAllChapters(page);
    /* The milestone, not the place of the same name before it. */
    await page
      .getByRole("button", { name: /^Pokémon League.*Not recorded/ })
      .click();
    /* The panel beside the route (the sheet on a phone) holds the report. */
    const sheet = page
      .getByRole("dialog")
      .or(page.locator("[data-story-panel]"));
    await sheet.getByRole("button", { name: /^Steven/ }).click();

    /* Steven holds Metagrossite, so his ace is read as Mega Metagross. */
    const report = page.getByRole("region", { exact: true, name: "Steven" });
    await expect(report).toContainText("Mega Metagross", forTheAnswer);
  });

  test("a link can't add a Pokémon in its Mega form", async ({ page }) => {
    const playId = await startPlay(page, {
      game: "Pokémon X, 2013",
      name: uniquePlayName("Kalos run"),
      partner: "Froakie",
    });

    await page.goto(
      `/app/plays/play/team?id=${playId}&add=charizard&form=mega-charizard-x`,
      { waitUntil: "networkidle" },
    );

    /* The Mega isn't a form a Pokémon is kept in: plain Charizard opens. */
    const details = page.getByRole("dialog", { name: "Charizard" });
    await expect(details).toBeVisible(forTheAnswer);
    await expect(details).toContainText("Fire");
    await expect(details).toContainText("Flying");
    await expect(details).not.toContainText("Dragon");
    await expect(page.getByRole("dialog", { name: /Mega/ })).toHaveCount(0);
  });

  /* Adds a Pokémon through the "Add to a Play" link and opens its profile. */
  const addFromLink = async (page: Page, playId: string, name: string) => {
    await page.goto(
      `/app/plays/play/team?id=${playId}&add=${name.toLowerCase()}`,
      { waitUntil: "networkidle" },
    );
    const details = page.getByRole("dialog", { name });

    await details.getByRole("button", { name: `Add ${name}` }).click();
    await expect(details).toBeHidden(forTheAnswer);
    await page
      .getByRole("region", { name: /^Active team/ })
      .getByRole("button", { name: new RegExp(`^${name}\\b`) })
      .click();

    return page.getByRole("region", { name });
  };

  /* Picks a form in a form menu; an option's name starts with its label. */
  const pickForm = async (page: Page, menu: Locator, label: string) => {
    await menu.click();
    await page
      .getByRole("option", { name: new RegExp(`^${label}\\b`) })
      .click();
    await expect(menu).toContainText(label);
  };

  test("a member shows its Mega form and warns about its Mega Stone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon X, 2013",
      name: uniquePlayName("Kalos Megas"),
      partner: null,
    });
    const profile = await addFromLink(page, playId, "Charizard");
    const menu = profile.getByRole("combobox", { name: "Battle form" });

    await pickForm(page, menu, "Mega X");
    await expect(profile).toContainText("Mega Charizard X");
    await expect(profile).toContainText("Dragon");
    await expect(profile.getByRole("status")).toContainText(
      "Needs to hold Charizardite X to Mega Evolve.",
    );
    /* The warning's icon sits on the middle of its words. */
    expect(await findOffCentreIcons(profile.getByRole("status"))).toEqual([]);

    await pickForm(page, menu, "Base");
    await expect(profile).not.toContainText("Dragon");
    await expect(profile.getByRole("status")).toHaveCount(0);
  });

  test("a phone's sheet shows a battle form over the same fields @phone", async ({
    isMobile,
    page,
  }) => {
    test.skip(!isMobile, "A wider screen opens on the view (team.spec.ts).");
    const playId = await startPlay(page, {
      game: "Pokémon X, 2013",
      name: uniquePlayName("Kalos phone Megas"),
      partner: null,
    });

    await page.goto(`/app/plays/play/team?id=${playId}&add=charizard`, {
      waitUntil: "networkidle",
    });
    const details = page.getByRole("dialog", { name: "Charizard" });

    await details.getByRole("button", { name: "Add Charizard" }).click();
    await expect(details).toBeHidden(forTheAnswer);
    await page
      .getByRole("button", { name: /\bCharizard\b.*, Active slot 1$/ })
      .click();
    const sheet = page.getByRole("dialog", { name: "Charizard" });
    const level = sheet.getByRole("spinbutton", { exact: true, name: "Level" });

    await expect(level).toBeVisible();
    /* The form menu is in the head: only the picture and types change. */
    const menu = sheet.getByRole("combobox", { name: "Battle form" });

    await expect(menu).toBeVisible();
    await pickForm(page, menu, "Mega X");
    await expect(sheet).toContainText("In battle as Mega Charizard X");
    await expect(sheet).toContainText("Tough Claws");
    expect(
      await findOffCentreIcons(
        sheet.getByRole("status").filter({ hasText: "Needs to hold" }),
      ),
    ).toEqual([]);
    await expect(sheet).toContainText("Dragon");
    await expect(level).toBeVisible();
    await expect(sheet.getByRole("combobox", { name: "Nature" })).toBeVisible(
      forTheAnswer,
    );
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expectAccessible(page);

    /* Base goes back to the Pokémon as it is kept. */
    await pickForm(page, menu, "Base");
    await expect(sheet).not.toContainText("In battle as");
    await expect(level).toBeVisible();
  });

  test("Gigantamax needs the Factor, which the editor saves", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Sword, 2019",
      name: uniquePlayName("Galar Gigantamax"),
      partner: null,
    });
    const profile = await addFromLink(page, playId, "Charizard");
    const menu = profile.getByRole("combobox", { name: "Battle form" });

    /* No Megas in Sword: only Gigantamax, which needs the Factor first. */
    await menu.click();
    await expect(page.getByRole("option")).toHaveCount(2);
    const gigantamax = page.getByRole("option").nth(1);
    await expect(gigantamax).toContainText("Gigantamax");
    await expect(gigantamax).toContainText("Needs the Gigantamax Factor");
    await expect(gigantamax).toHaveAttribute("aria-disabled", "true");
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Edit Charizard" }).click();
    const editor = page.getByRole("dialog", { name: "Charizard" });
    const canGigantamax = editor.getByRole("checkbox", {
      name: "Can Gigantamax",
    });

    await expect(canGigantamax).toBeVisible(forTheAnswer);
    /* Only the items Sword has: no Gen II Berry, no Mega Stones. */
    await editor.getByRole("combobox", { name: "Held item" }).click();
    const search = page.getByRole("combobox", { name: "Search held item" });
    await search.fill("Berry (Gen II)");
    await expect(page.getByText("Nothing matches.")).toBeVisible();
    await search.fill("mega stones");
    await expect(page.getByText("Nothing matches.")).toBeVisible();
    await search.fill("leftovers");
    await expect(page.getByRole("option", { name: "Leftovers" })).toBeVisible();
    await page.keyboard.press("Escape");
    /* And only Sword's own Poké Balls: no Hisuian Feather Ball. */
    await editor.getByRole("combobox", { name: "Poké Ball" }).click();
    const ballSearch = page.getByRole("combobox", { name: "Search poké ball" });
    await ballSearch.fill("feather");
    await expect(page.getByText("Nothing matches.")).toBeVisible();
    await ballSearch.fill("dream");
    await expect(
      page.getByRole("option", { name: "Dream Ball" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await canGigantamax.click();
    const saved = waitForAction(page);
    await editor.getByRole("button", { name: "Save", exact: true }).click();
    await saved;
    await expect(editor).toBeHidden(forTheAnswer);

    await pickForm(page, menu, "Gigantamax");
    await expect(profile.getByRole("status")).toHaveCount(0, forTheAnswer);
    await expect(profile).toContainText("Gigantamax Charizard");
  });

  test("a Tera Type is recorded only where the game has Terastal", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Scarlet, 2022",
      name: uniquePlayName("Paldea Tera"),
      partner: "Fuecoco",
    });

    await page.goto(`/app/plays/play/team?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: "Edit Fuecoco" }).click();
    const editor = page.getByRole("dialog", { name: "Fuecoco" });

    /* Each ability says what it does from its row, read aloud with it. */
    await editor.getByRole("combobox", { name: "Ability" }).click();
    const blaze = page.getByRole("option", {
      name: /Blaze.*Powers up Fire-type moves/,
    });
    await expect(blaze).toBeVisible();
    await expectAccessible(page);
    /* Anywhere on the row, not only on the name. */
    const row = (await blaze.boundingBox())!;

    await page.mouse.move(row.x + row.width - 10, row.y + row.height / 2, {
      steps: 3,
    });
    await expect(page.locator('[data-slot="tooltip-content"]')).toContainText(
      "Powers up Fire-type moves",
    );
    await blaze.click();
    await expect(page.locator('[data-slot="tooltip-content"]')).toHaveCount(0);
    /* The field reads what the picked one does, and shows it on hover. */
    const abilityField = editor.getByRole("combobox", { name: "Ability" });
    await expect(abilityField).toHaveAccessibleDescription(
      /Powers up Fire-type moves/,
    );
    await abilityField.hover();
    await expect(page.locator('[data-slot="tooltip-content"]')).toContainText(
      "Powers up Fire-type moves",
    );
    /* By keyboard too, and it steps aside as the list opens. */
    await page.mouse.move(8, 8);
    await expect(page.locator('[data-slot="tooltip-content"]')).toHaveCount(0);
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(abilityField).toBeFocused();
    await expect(page.locator('[data-slot="tooltip-content"]')).toContainText(
      "Powers up Fire-type moves",
    );
    await page.keyboard.press("Enter");
    await expect(blaze).toBeVisible();
    await expect(page.locator('[data-slot="tooltip-content"]')).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(blaze).toBeHidden();
    /* Every nature says what it does, the neutral ones too. */
    await editor.getByRole("combobox", { name: "Nature" }).click();
    await expect(
      page.getByRole("option", { name: /Hardy.*Neutral/ }),
    ).toBeVisible();
    await page
      .getByRole("option", {
        name: /Adamant.*Raises Attack, lowers Special Attack/,
      })
      .click();
    await editor.getByRole("combobox", { name: "Tera Type" }).click();
    await page.getByRole("option", { name: "Ghost", exact: true }).click();
    /* A long list, so it opens with a search field. */
    await editor.getByRole("combobox", { name: "Held item" }).click();
    await page
      .getByRole("combobox", { name: "Search held item" })
      .fill("Leftovers");
    /* An item's tip shows its picture with what it does. */
    const leftovers = page.getByRole("option", { name: "Leftovers" });

    await leftovers.hover();
    await expect(
      page.locator('[data-slot="tooltip-content"] [data-slot="tip-head"]'),
    ).toContainText("Leftovers");
    await expect(
      page.locator('[data-slot="tooltip-content"] [data-item="Leftovers"]'),
    ).toBeVisible();
    await leftovers.click();
    const saved = waitForAction(page);
    await editor.getByRole("button", { name: "Save", exact: true }).click();
    await saved;
    await expect(editor).toBeHidden(forTheAnswer);

    const profile = page.getByRole("region", { name: "Fuecoco" });

    await expect(profile).toContainText("Tera Type");
    await expect(profile).toContainText("Ghost");
    await expect(profile).toContainText("Leftovers");
    await expect(profile).toContainText("Adamant");
    /* Scarlet has no battle forms to switch to. */
    await expect(
      profile.getByRole("combobox", { name: "Battle form" }),
    ).toHaveCount(0);
  });
});
