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
/* A saved change's toast, with its Undo. */
const toasts = (page: Page) =>
  page.getByRole("region", { name: /^Notifications/ });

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
    await page.setViewportSize({ width: 390, height: 664 });

    for (const [search, choice] of [
      ["pidgey", "Pidgey"],
      ["rattata", "Rattata"],
      ["caterpie", "Caterpie"],
      ["weedle", "Weedle"],
      ["spearow", "Spearow"],
    ]) {
      await addFromPlus(page, search, choice);
    }

    await page.evaluate(() => window.scrollTo(0, 0));
    const cards = activeTeam(page).getByRole("button", {
      name: /, Active slot \d$/,
    });

    await expect(cards).toHaveCount(6, forTheAnswer);
    const bar = await page
      .getByRole("navigation", { name: /./ })
      .last()
      .boundingBox();
    const tops = new Set<number>();

    for (const card of await cards.all()) {
      const box = (await card.boundingBox())!;

      /* Whole, above the bottom bar, with no scrolling. */
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(bar!.y);
      tops.add(Math.round(box.y));
      await expect(card).not.toHaveAttribute("draggable", "true");
    }

    /* Two rows of three. */
    expect(tops.size).toBe(2);
    expect(await findSmallTaps(page)).toEqual([]);
    await expectAccessible(page);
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
      toasts(page).getByText("Level 5", { exact: true }),
    ).toBeVisible(forTheAnswer);
    const before = 5;

    const saved = waitForAction(page);
    await sheet.getByRole("button", { name: "One level up" }).click();
    await expect(level).toHaveValue(String(before + 1));
    await saved;
    await expect(
      toasts(page).getByText(`Level ${before + 1}`, { exact: true }),
    ).toBeVisible(forTheAnswer);
    await expectAccessible(page);

    /* Undo is in the toast, over the sheet; it saves the level it had. */
    const undone = waitForAction(page);
    await toasts(page).getByRole("button", { name: "Undo" }).click();
    await undone;
    await expect(toasts(page).getByText("Changed back")).toBeVisible(
      forTheAnswer,
    );
    await expect(sheet).toBeVisible();
    await expect(level).toHaveValue(String(before));

    /* Taps in a row save once, as one change. */
    const once = waitForAction(page);
    await sheet.getByRole("button", { name: "One level up" }).click();
    await sheet.getByRole("button", { name: "One level up" }).click();
    await sheet.getByRole("button", { name: "One level up" }).click();
    await once;
    await expect(
      toasts(page).getByText(`Level ${before + 3}`, { exact: true }),
    ).toBeVisible(forTheAnswer);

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
    await expect(toasts(page).getByText("Shiny", { exact: true })).toBeVisible(
      forTheAnswer,
    );

    /* A move saves once it is picked, in the sheet as its next step. */
    const move = waitForAction(page);
    await sheet.getByRole("combobox", { name: /^Move 1/ }).click();
    await page.getByRole("combobox", { name: "Search moves" }).fill("bubble");
    await page.getByRole("option", { name: /Water Bubble Special/ }).click();
    await move;
    await expect(
      sheet.getByRole("combobox", { name: "Move 1: Bubble" }),
    ).toBeVisible(forTheAnswer);
    await expect(toasts(page).getByText(/^Moves .*Bubble/)).toBeVisible(
      forTheAnswer,
    );

    /* A typed field saves when it is left; the shiny tick stays. */
    const named = waitForAction(page);
    await sheet.getByRole("textbox", { name: "Nickname" }).fill("Squirty");
    await sheet.getByRole("textbox", { name: "Nickname" }).press("Enter");
    await named;
    await expect(toasts(page).getByText("Nickname Squirty")).toBeVisible(
      forTheAnswer,
    );
    sheet = page.getByRole("dialog", { name: "Squirty" });
    await expect(sheet.getByRole("checkbox", { name: "Shiny" })).toBeChecked();
    await expect(
      sheet.getByRole("combobox", { name: "Move 1: Bubble" }),
    ).toBeVisible();

    /* Undo takes back that one change only. */
    const undone = waitForAction(page);
    await toasts(page)
      .getByRole("listitem")
      .filter({ hasText: "Nickname Squirty" })
      .getByRole("button", { name: "Undo" })
      .click();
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
    await reserve(page)
      .getByRole("button", { name: "Add Pokémon to the reserve" })
      .click();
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
    await toasts(page).getByRole("button", { name: "Undo" }).click();
    await back;
    await expect(sheet).toContainText("On the team · Slot 1", forTheAnswer);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();

    /* With Pidgey in reserve, a taken slot swaps the two. */
    await reserve(page)
      .getByRole("button", { name: "Add Pokémon to the reserve" })
      .click();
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
