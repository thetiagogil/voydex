import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";
import { findSmallTaps } from "../support/taps";

/*
 * Team on a phone (#377): the team on the first screen, a Pokémon's sheet
 * of quick edits that save at once with Undo, Move without dragging, and
 * Add Pokémon opening on its search. The computer keeps the editor, so
 * these run in the phone project only.
 */

const activeTeam = (page: Page) =>
  page.getByRole("region", { name: /^Active team/ });
const reserve = (page: Page) => page.getByRole("region", { name: /^Reserve/ });
/* How many saves the device has written (`waitForAction` counts them too). */
const countSaves = (page: Page) =>
  page.evaluate(() => Number(document.documentElement.dataset.saves ?? 0));

/* The open sheet's footer: the last change it saved, with its Undo. */
const lastChange = (page: Page) =>
  page.getByRole("dialog").locator('[data-slot="overlay-footer"]');

/* Opens a Pokémon's sheet from its card or its tile on the roster. */
const openSheet = async (page: Page, name: string, slot: RegExp) => {
  await page
    .getByRole("button", {
      name: new RegExp(`\\b${name}\\b.*, ${slot.source}$`),
    })
    .click();
  const sheet = page.getByRole("dialog", { name });

  await expect(sheet).toBeVisible();
  /* Its choices read from the device; Evolve waits for them. */
  await expect(sheet.getByRole("combobox", { name: /^Move 1/ })).toBeVisible(
    forTheAnswer,
  );

  return sheet;
};

/* The + in the Play's bar adds a Pokémon by name, to the team while it has room. */
const addFromPlus = async (page: Page, search: string, choice: string) => {
  await page.getByRole("button", { name: "Add to this Play" }).click();
  await page.getByRole("menuitem", { name: /Add a Pokémon/ }).click();
  const picker = page.getByRole("dialog", { name: "Which Pokémon?" });

  await picker.getByRole("searchbox", { name: "Search Pokémon" }).fill(search);
  await picker.getByRole("button", { name: new RegExp(`^${choice},`) }).click();
  const details = page.getByRole("dialog", { name: choice });
  const added = waitForAction(page);

  await details.getByRole("button", { name: `Add ${choice}` }).click();
  await added;
  await expect(details).toBeHidden(forTheAnswer);
};

test.describe("Team on a phone", () => {
  let playId = "";

  test.beforeEach(async ({ isMobile, page }) => {
    test.skip(!isMobile, "The computer keeps the editor (team.spec.ts).");
    playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone team run"),
      partner: "Squirtle",
    });
    await page.goto(`/app/plays/play/team?id=${playId}`, {
      waitUntil: "networkidle",
    });
  });

  test("shows the six on the first screen, three across, and nothing drags @phone", async ({
    page,
  }) => {
    /* Five Pokémon join the partner first, one sheet each. */
    test.setTimeout(120_000);

    for (const [search, choice] of [
      ["pidgey", "Pidgey"],
      ["rattata", "Rattata"],
      ["caterpie", "Caterpie"],
      ["weedle", "Weedle"],
      ["spearow", "Spearow"],
    ]) {
      await addFromPlus(page, search, choice);
    }

    /* An iPhone in Safari, the size the plan measured. */
    await page.setViewportSize({ width: 390, height: 664 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const cards = activeTeam(page).getByRole("button", {
      name: /, Active slot \d$/,
    });

    await expect(cards).toHaveCount(6, forTheAnswer);
    const bar = await page
      .getByRole("navigation", { name: "Play sections" })
      .boundingBox();
    const rows = new Map<number, number>();

    expect(bar).not.toBeNull();

    for (const card of await cards.all()) {
      const box = await card.boundingBox();

      /* Whole, above the bottom bar, with no scrolling. */
      expect(box).not.toBeNull();
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(bar!.y);
      const top = Math.round(box!.y);
      rows.set(top, (rows.get(top) ?? 0) + 1);
    }

    /* Two rows of three, and nothing on the roster drags. */
    expect([...rows.values()]).toEqual([3, 3]);
    await expect(page.locator("main [draggable=true]")).toHaveCount(0);
    expect(await findSmallTaps(page)).toEqual([]);
    await expectAccessible(page);

    /* A smaller phone shows two across, so names and pictures stay whole. */
    await page.setViewportSize({ width: 360, height: 640 });
    const tops = await Promise.all(
      (await cards.all()).map(async (card) =>
        Math.round((await card.boundingBox())!.y),
      ),
    );
    const perRow = [...new Set(tops)].map(
      (top) => tops.filter((other) => other === top).length,
    );

    expect(perRow).toEqual([2, 2, 2]);
  });

  test("changes a level with one tap, and Undo puts it back @phone", async ({
    page,
  }) => {
    const sheet = await openSheet(page, "Squirtle", /Active slot 1/);
    const level = sheet.getByRole("spinbutton", { name: "Level", exact: true });

    /* The partner starts with no level: typed, it saves on Enter. */
    await expect(level).toHaveValue("");
    const typed = waitForAction(page);
    await level.fill("5");
    await level.press("Enter");
    await typed;
    await expect(
      lastChange(page).getByText("Level 5", { exact: true }),
    ).toBeVisible(forTheAnswer);
    const before = 5;

    const saved = waitForAction(page);
    await sheet.getByRole("button", { name: "One level up" }).click();
    await expect(level).toHaveValue(String(before + 1));
    await saved;
    await expect(
      lastChange(page).getByText(`Level ${before + 1}`, { exact: true }),
    ).toBeVisible(forTheAnswer);
    await expectAccessible(page);

    /* Undo is in the sheet's footer; it saves the level it had. */
    const undone = waitForAction(page);
    await lastChange(page).getByRole("button", { name: "Undo" }).click();
    await undone;
    await expect(lastChange(page).getByText("Changed back")).toBeVisible(
      forTheAnswer,
    );
    await expect(sheet).toBeVisible();
    await expect(level).toHaveValue(String(before));

    /* Taps in a row save once, as one change. */
    const savesBefore = await countSaves(page);
    const once = waitForAction(page);
    await sheet.getByRole("button", { name: "One level up" }).click();
    await sheet.getByRole("button", { name: "One level up" }).click();
    await sheet.getByRole("button", { name: "One level up" }).click();
    await once;
    await expect(
      lastChange(page).getByText(`Level ${before + 3}`, { exact: true }),
    ).toBeVisible(forTheAnswer);
    /* Longer than the taps' wait: no second save follows. */
    await page.waitForTimeout(1200);
    expect(await countSaves(page)).toBe(savesBefore + 1);

    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await page.reload({ waitUntil: "networkidle" });
    await expect(
      activeTeam(page).getByRole("button", {
        name: new RegExp(`^Squirtle Lv\\. ${before + 3}.*, Active slot 1$`),
      }),
    ).toBeVisible(forTheAnswer);
  });

  test("changes a fact the moment it is picked or typed, each with Undo @phone", async ({
    page,
  }) => {
    let sheet = await openSheet(page, "Squirtle", /Active slot 1/);

    /* A tick saves at once. */
    const shiny = waitForAction(page);
    await sheet.getByRole("checkbox", { name: "Shiny" }).click();
    await shiny;
    await expect(
      lastChange(page).getByText("Shiny", { exact: true }),
    ).toBeVisible(forTheAnswer);

    /* A move saves once it is picked, in the sheet as its next step. */
    const move = waitForAction(page);
    await sheet.getByRole("combobox", { name: /^Move 1/ }).click();
    await page.getByRole("combobox", { name: "Search moves" }).fill("bubble");
    await page.getByRole("option", { name: /Water Bubble Special/ }).click();
    await move;
    await expect(
      sheet.getByRole("combobox", { name: "Move 1: Bubble" }),
    ).toBeVisible(forTheAnswer);
    await expect(lastChange(page).getByText(/^Moves .*Bubble/)).toBeVisible(
      forTheAnswer,
    );

    /* A typed field saves when it is left; the shiny tick stays. */
    const named = waitForAction(page);
    await sheet.getByRole("textbox", { name: "Nickname" }).fill("Squirty");
    await sheet.getByRole("textbox", { name: "Nickname" }).press("Enter");
    await named;
    await expect(lastChange(page).getByText("Nickname Squirty")).toBeVisible(
      forTheAnswer,
    );
    sheet = page.getByRole("dialog", { name: "Squirty" });
    await expect(sheet.getByRole("checkbox", { name: "Shiny" })).toBeChecked();
    await expect(
      sheet.getByRole("combobox", { name: "Move 1: Bubble" }),
    ).toBeVisible();

    /* Undo takes back that one change only. */
    const undone = waitForAction(page);
    await lastChange(page).getByRole("button", { name: "Undo" }).click();
    await undone;
    sheet = page.getByRole("dialog", { name: "Squirtle" });
    await expect(sheet).toBeVisible(forTheAnswer);
    await expect(sheet.getByRole("checkbox", { name: "Shiny" })).toBeChecked();

    await page.keyboard.press("Escape");
    await page.reload({ waitUntil: "networkidle" });
    sheet = await openSheet(page, "Squirtle", /Active slot 1/);
    await expect(sheet.getByRole("checkbox", { name: "Shiny" })).toBeChecked();
    await expect(
      sheet.getByRole("combobox", { name: "Move 1: Bubble" }),
    ).toBeVisible();
    await expect(sheet.getByRole("textbox", { name: "Nickname" })).toHaveValue(
      "",
    );
    /* No form to save: no Save, no Review changes. */
    await expect(sheet.getByRole("button", { name: "Save" })).toHaveCount(0);
  });

  test("Add Pokémon opens on its search, and the reserve's tile adds to the reserve @phone", async ({
    page,
  }) => {
    await reserve(page).getByRole("button", { name: "Add to reserve" }).click();
    const picker = page.getByRole("dialog", { name: "Which Pokémon?" });
    const search = picker.getByRole("searchbox", { name: "Search Pokémon" });

    await expect(search).toBeFocused();
    await search.fill("pidgey");
    await picker.getByRole("button", { name: /^Pidgey,/ }).click();

    /* Picked, the level is what is left to type. */
    const details = page.getByRole("dialog", { name: "Pidgey" });
    const level = details.getByRole("spinbutton", { name: "Level" });

    await expect(level).toBeFocused();
    await expect(
      details.getByRole("button", { name: "Reserve" }),
    ).toHaveAttribute("aria-pressed", "true");
    await level.fill("4");
    const added = waitForAction(page);
    await details.getByRole("button", { name: "Add Pidgey" }).click();
    await added;

    await expect(
      reserve(page).getByRole("button", {
        name: /^Pidgey Lv\. 4\b.*, Reserve slot 1$/,
      }),
    ).toBeVisible(forTheAnswer);
    await expectAccessible(page);
  });

  test("moves and swaps Pokémon from the sheet's Move, without dragging @phone", async ({
    page,
  }) => {
    let sheet = await openSheet(page, "Squirtle", /Active slot 1/);

    await sheet.getByRole("button", { name: "Move", exact: true }).click();
    let slots = sheet.getByRole("group", { name: "Move Squirtle to" });

    /* The team's only Pokémon can't leave it for an open reserve slot. */
    await expect(
      slots.getByRole("button", { name: /^Move to Reserve R1/ }),
    ).toBeDisabled();
    const moved = waitForAction(page);
    await slots.getByRole("button", { name: "Move to Team slot 3" }).click();
    await moved;
    await expect(page.getByText("Squirtle moved to Team slot 3")).toBeVisible(
      forTheAnswer,
    );
    await expect(sheet).toContainText("On the team · Slot 3");

    /* Undo moves it back. */
    const back = waitForAction(page);
    await lastChange(page).getByRole("button", { name: "Undo" }).click();
    await back;
    await expect(sheet).toContainText("On the team · Slot 1", forTheAnswer);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();

    /* With Pidgey in reserve, a taken slot swaps the two. */
    await reserve(page).getByRole("button", { name: "Add to reserve" }).click();
    await page
      .getByRole("dialog", { name: "Which Pokémon?" })
      .getByRole("button", { name: /^Pidgey,/ })
      .click();
    const added = waitForAction(page);
    await page
      .getByRole("dialog", { name: "Pidgey" })
      .getByRole("button", { name: "Add Pidgey" })
      .click();
    await added;

    sheet = await openSheet(page, "Squirtle", /Active slot 1/);
    await sheet.getByRole("button", { name: "Move", exact: true }).click();
    slots = sheet.getByRole("group", { name: "Move Squirtle to" });
    const swapped = waitForAction(page);
    await slots
      .getByRole("button", { name: "Move to Reserve R1, swapping with Pidgey" })
      .click();
    await swapped;
    await expect(page.getByText("Squirtle swapped with Pidgey")).toBeVisible(
      forTheAnswer,
    );
    await page.keyboard.press("Escape");
    await page.reload({ waitUntil: "networkidle" });
    await expect(
      activeTeam(page).getByRole("button", {
        name: /\bPidgey\b.*, Active slot 1$/,
      }),
    ).toBeVisible(forTheAnswer);
    await expect(
      reserve(page).getByRole("button", {
        name: /\bSquirtle\b.*, Reserve slot 1$/,
      }),
    ).toBeVisible();
  });

  test("evolves from the sheet and retires from More, then finds it under Past members @phone", async ({
    page,
  }) => {
    await addFromPlus(page, "pidgey", "Pidgey");
    const sheet = await openSheet(page, "Squirtle", /Active slot 1/);
    const evolve = sheet.getByRole("button", { name: "Evolve into Wartortle" });

    await expect(evolve).toBeEnabled(forTheAnswer);
    const evolved = waitForAction(page);
    await evolve.click();
    await evolved;
    await expect(page.getByText("Squirtle evolved into Wartortle")).toBeVisible(
      forTheAnswer,
    );
    /* The sheet stays, now on Wartortle. */
    const wartortle = page.getByRole("dialog", { name: "Wartortle" });

    await expect(wartortle).toBeVisible(forTheAnswer);
    /* Its latest moments are in the sheet, the evolution first. */
    await expect(
      wartortle.getByRole("list", { name: "Latest moments" }),
    ).toContainText("Wartortle", forTheAnswer);
    await expect(
      wartortle.getByRole("button", { name: "Evolve into Blastoise" }),
    ).toBeEnabled(forTheAnswer);

    await wartortle.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Retire" }).click();
    const confirm = page.getByRole("alertdialog", {
      name: "Retire Wartortle?",
    });
    const retired = waitForAction(page);
    await confirm.getByRole("button", { name: "Retire Wartortle" }).click();
    await retired;
    await expect(page.getByText("Wartortle retired")).toBeVisible(forTheAnswer);
    await expect(wartortle).toBeHidden(forTheAnswer);

    await page.getByRole("button", { name: /^Past members · 1/ }).click();
    await page
      .getByRole("region", { name: "Past members" })
      .getByRole("button", { name: /^Wartortle\b.*, Retired$/ })
      .click();
    /* Its profile, read-only: History keeps it as it was. */
    const profile = page.getByRole("dialog", { name: "Wartortle" });

    await expect(profile).toBeVisible();
    await expect(
      profile.getByRole("button", { name: "Edit Wartortle" }),
    ).toHaveCount(0);
    await expectAccessible(page);
  });
});
