import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import {
  measureCollectorGrid,
  measureCollectorLevel,
  measureSheetTitle,
} from "../support/boxes";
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

  test("shows the team three across from a 360px phone, two on a smaller one, every name whole, and nothing drags @phone", async ({
    page,
  }) => {
    /* Five Pokémon join the partner first, one sheet each. */
    test.setTimeout(120_000);

    for (const [search, choice] of [
      ["pidgey", "Pidgey"],
      ["rattata", "Rattata"],
      /* One of the game's longest names, to hold whole on a small phone. */
      ["butterfree", "Butterfree"],
      ["weedle", "Weedle"],
      ["spearow", "Spearow"],
    ]) {
      await addFromPlus(page, search, choice);
    }

    await expect(
      activeTeam(page).getByRole("button", { name: /, Active slot \d$/ }),
    ).toHaveCount(6, forTheAnswer);

    /*
     * Measured from the cards' own boxes at every phone size: two rows of
     * three from 360px wide (three rows of two on a smaller phone), every
     * card one size (the reserve's add card too), every name drawn whole
     * and the first row whole on the first screen.
     */
    for (const [width, height] of [
      /* An iPhone in Safari, the size the plan measured. */
      [390, 664],
      [375, 667],
      [360, 640],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.scrollTo(0, 0));
      const team = await measureCollectorGrid(activeTeam(page));
      const spare = await measureCollectorGrid(reserve(page));
      const barTop = (await page
        .getByRole("navigation", { name: "Play sections" })
        .boundingBox())!.y;
      const size = `at ${width}px`;

      const across = width >= 360 ? 3 : 2;

      expect(team, size).toHaveLength(6);
      expect(
        [...new Set(team.map((card) => Math.round(card.top)))].map(
          (top) => team.filter((card) => Math.round(card.top) === top).length,
        ),
        size,
      ).toEqual(across === 3 ? [3, 3] : [2, 2, 2]);
      expect(
        team
          .slice(0, across)
          .filter((card) => card.top < 0 || card.bottom > barTop),
        size,
      ).toEqual([]);
      expect(
        team.filter((card) => card.nameCut).map((card) => card.name),
        size,
      ).toEqual([]);
      expect(team.map((card) => card.name)).toContain("Butterfree");
      /* One add card in the reserve, the size of the cards over it. */
      expect(spare, size).toHaveLength(1);
      for (const card of [...team, ...spare]) {
        expect(Math.abs(card.width - team[0].width), size).toBeLessThan(0.5);
        expect(Math.abs(card.height - team[0].height), size).toBeLessThan(0.5);
      }
      /*
       * A card on a phone is too narrow for its types in words: it shows
       * them as marks, which name themselves.
       */
      await expect(
        activeTeam(page).getByRole("img", { name: "Water" }),
        size,
      ).toBeVisible();
      expect(await findSmallTaps(page), size).toEqual([]);
    }

    /* Nothing on the roster drags. */
    await expect(page.locator("main [draggable=true]")).toHaveCount(0);
    await expectAccessible(page);
  });

  test("starts a blank team on one place to tap, and keeps the reserve away until it has a Pokémon @phone", async ({
    page,
  }) => {
    const blankId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Blank team run"),
      partner: null,
    });

    await page.goto(`/app/plays/play/team?id=${blankId}`, {
      waitUntil: "networkidle",
    });
    const add = activeTeam(page).getByRole("button", { name: "Add Pokémon" });

    /* The first place adds, the other five are outlines, all one size. */
    await expect(add).toBeVisible(forTheAnswer);
    await expect(
      activeTeam(page).getByRole("img", { name: /^Empty active slot [2-6]$/ }),
    ).toHaveCount(5);
    await expect(reserve(page)).toHaveCount(0);
    const places = await measureCollectorGrid(activeTeam(page));

    expect(places).toHaveLength(6);
    for (const place of places) {
      expect(Math.abs(place.width - places[0].width)).toBeLessThan(0.5);
      expect(Math.abs(place.height - places[0].height)).toBeLessThan(0.5);
    }
    expect(await findSmallTaps(page)).toEqual([]);
    await expectAccessible(page);

    /* It opens Add Pokémon on the team. */
    await add.click();
    const picker = page.getByRole("dialog", { name: "Which Pokémon?" });

    await picker
      .getByRole("searchbox", { name: "Search Pokémon" })
      .fill("pidgey");
    await picker.getByRole("button", { name: /^Pidgey,/ }).click();
    const details = page.getByRole("dialog", { name: "Pidgey" });

    await expect(details.getByRole("button", { name: "Team" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const added = waitForAction(page);
    await details.getByRole("button", { name: "Add Pidgey" }).click();
    await added;

    /* Pidgey takes the first place, the next one adds, and the reserve shows. */
    await expect(
      activeTeam(page).getByRole("button", {
        name: /^Pidgey\b.*, Active slot 1$/,
      }),
    ).toBeVisible(forTheAnswer);
    await expect(add).toBeVisible();
    await expect(
      activeTeam(page).getByRole("img", { name: /^Empty active slot [3-6]$/ }),
    ).toHaveCount(4);
    await expect(
      reserve(page).getByRole("button", { name: "Add to reserve" }),
    ).toBeVisible();
  });

  test("says a Pokémon's name once, beside the close of its sheet @phone", async ({
    page,
  }) => {
    let sheet = await openSheet(page, "Squirtle", /Active slot 1/);

    /* Its name is the sheet's title, and its card doesn't say it again. */
    await expect(
      sheet.getByRole("heading", { name: "Squirtle" }),
    ).toBeVisible();
    await expect(sheet.getByText("Squirtle", { exact: true })).toHaveCount(1);
    await expect(sheet.getByText("Team slot 1")).toBeVisible();

    /* Level with the close, over the card and in line with its edge. */
    const title = await measureSheetTitle(sheet);

    expect(Math.abs(title.middle - title.closeMiddle)).toBeLessThan(0.5);
    expect(title.titleBottom).toBeLessThanOrEqual(title.headTop);
    expect(Math.abs(title.leftOfHead)).toBeLessThan(0.5);

    /* Under a nickname the card says the species the name leaves out. */
    const named = waitForAction(page);
    await sheet.getByRole("textbox", { name: "Nickname" }).fill("Squirty");
    await sheet.getByRole("textbox", { name: "Nickname" }).press("Enter");
    await named;
    sheet = page.getByRole("dialog", { name: "Squirty" });
    await expect(sheet.getByRole("heading", { name: "Squirty" })).toBeVisible(
      forTheAnswer,
    );
    await expect(sheet.getByText("Squirtle", { exact: true })).toHaveCount(1);
    const renamed = await measureSheetTitle(sheet);

    expect(Math.abs(renamed.middle - renamed.closeMiddle)).toBeLessThan(0.5);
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

  test("saves a met place the moment it is picked, and a typed one once its field is left @phone", async ({
    page,
  }) => {
    const sheet = await openSheet(page, "Squirtle", /Active slot 1/);
    const met = sheet.getByRole("combobox", { name: "Met location" });

    /* A place of the game saves at once, like any other pick. */
    const picked = waitForAction(page);
    await met.click();
    await page.getByRole("combobox", { name: "Search places" }).fill("pallet");
    await page.getByRole("option", { name: /^Pallet Town/ }).click();
    await picked;
    await expect(lastChange(page).getByText("Met at Pallet Town")).toBeVisible(
      forTheAnswer,
    );

    /* "Somewhere else" takes the place off and opens a field to type one. */
    const cleared = waitForAction(page);
    await met.click();
    await page.getByRole("option", { name: /^Somewhere else/ }).click();
    await cleared;
    await expect(lastChange(page).getByText("Met at cleared")).toBeVisible(
      forTheAnswer,
    );

    const typed = waitForAction(page);
    await sheet
      .getByRole("textbox", { name: "Place name" })
      .fill("Poké Transfer");
    await sheet.getByRole("textbox", { name: "Place name" }).press("Enter");
    await typed;
    await expect(
      lastChange(page).getByText("Met at Poké Transfer"),
    ).toBeVisible(forTheAnswer);

    await page.keyboard.press("Escape");
    await page.reload({ waitUntil: "networkidle" });
    const again = await openSheet(page, "Squirtle", /Active slot 1/);

    await expect(
      again.getByRole("combobox", { name: "Met location" }),
    ).toContainText("Somewhere else");
    await expect(
      again.getByRole("textbox", { name: "Place name" }),
    ).toHaveValue("Poké Transfer");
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
    const level = details.getByRole("spinbutton", {
      exact: true,
      name: "Level",
    });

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
    await expect(sheet).toContainText("Team slot 3");

    /* Undo moves it back. */
    const back = waitForAction(page);
    await lastChange(page).getByRole("button", { name: "Undo" }).click();
    await back;
    await expect(sheet).toContainText("Team slot 1", forTheAnswer);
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

    await page.getByRole("button", { name: /^Past members 1/ }).click();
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

  test("keeps a level whole in its corner, with a warning and the shiny mark at the other end @phone", async ({
    page,
  }) => {
    /* Squirtle breaks a Fire-only Play's rule. Shiny and at level 100, its top line is at its tightest. */
    const ruleId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Fire only run"),
      partner: "Squirtle",
      rules: [{ name: "Monotype", type: "Fire" }],
    });

    await page.goto(`/app/plays/play/team?id=${ruleId}`, {
      waitUntil: "networkidle",
    });
    const sheet = await openSheet(page, "Squirtle", /Active slot 1/);
    const shiny = waitForAction(page);
    await sheet.getByRole("checkbox", { name: "Shiny" }).click();
    await shiny;
    const level = sheet.getByRole("spinbutton", { name: "Level", exact: true });
    const typed = waitForAction(page);
    await level.fill("100");
    await level.press("Enter");
    await typed;
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    const card = activeTeam(page).getByRole("button", {
      name: /^Squirtle Lv\. 100\b.*Shiny.*, Active slot 1$/,
    });

    await expect(card).toBeVisible(forTheAnswer);

    /*
     * On every phone: "Lv. 100" whole in the right corner, 7px in (three
     * across, "100" alone, "Lv." still read), and the two marks at the left
     * end of its line, each the bare 14px icon, the first on the centre of
     * the panel's corner, level with the letters.
     */
    for (const width of [402, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 664 });
      await expect(card).toBeVisible();
      const line = await measureCollectorLevel(card);
      const size = `at ${width}px`;

      expect(line.cut, size).toBe(false);
      expect(line.prefixDrawn, size).toBe(width < 360);
      expect(line.underMark, size).toBe(false);
      expect(Math.abs(line.fromPanelSide - 7), size).toBeLessThan(0.5);
      expect(line.marks, size).toHaveLength(2);
      expect(line.firstMarkFromCornerCentre, size).toBeLessThan(0.5);
      for (const mark of line.marks) {
        expect(mark.size, size).toBe(14);
        expect(Math.abs(mark.offLine), size).toBeLessThan(0.6);
      }
      /* The warning 7px in, the shiny mark 4px after it. */
      expect(
        line.marks.map((mark) => Math.round(mark.fromPanelSide)),
        size,
      ).toEqual([7, 25]);
    }
    await expectAccessible(page);
  });
});
