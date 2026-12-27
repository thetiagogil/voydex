import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { measureCollectorGrid, measureSheetControls } from "../support/boxes";
import { openAddPokemon, startPlay, uniquePlayName } from "../support/plays";
import { forTheAnswer, waitForAction } from "../support/actions";

/* Pick it on the roster (a sheet on phones), then Edit; its choices read from the device. */
const openEditor = async (page: Page, name: string) => {
  await page
    .getByRole("button", {
      name: new RegExp(`\\b${name}\\b.*, \\w+ slot \\d$`),
    })
    .click();
  await page.getByRole("button", { name: `Edit ${name}` }).click();
  await expect(page.getByRole("dialog").last()).toBeVisible();
};

test.describe("Team", () => {
  test.beforeEach(async ({ page }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Team run"),
      partner: "Squirtle",
    });

    /* Wait for the page to finish loading, so the first tap is heard. */
    await page.goto(`/app/plays/play/team?id=${playId}`, {
      waitUntil: "networkidle",
    });
  });

  test("adds a Pokémon to the team", async ({ page }) => {
    await page.getByRole("button", { name: "Add Pokémon" }).first().click();

    const picker = page.getByRole("dialog", { name: "Which Pokémon?" });
    /* The list says which Pokédex it is, and promises nothing it lacks. */
    await expect(picker.getByText(/^The whole .+ Pokédex$/)).toBeVisible();
    await expect(picker.getByText("Not in Voydex yet")).toHaveCount(0);
    await picker
      .getByRole("searchbox", { name: "Search Pokémon" })
      .fill("pika");
    await picker.getByRole("button", { name: "Pikachu, #025" }).click();

    const details = page.getByRole("dialog", { name: "Pikachu" });
    await details.getByRole("textbox", { name: "Nickname" }).fill("Sparky");
    await details
      .getByRole("spinbutton", { exact: true, name: "Level" })
      .fill("12");
    await expectAccessible(page);
    await details.getByRole("button", { name: "Add Pikachu" }).click();
    await expect(details).toBeHidden();

    const activeTeam = page.getByRole("region", { name: /^Active team/ });
    /* The sheet closes once it's saved; the team redraws after. */
    await expect(activeTeam).toHaveAccessibleDescription("2 / 6", forTheAnswer);
    const sparky = activeTeam.getByRole("button", {
      name: /^Sparky Lv\. 12.*, Active slot 2$/,
    });
    await expect(sparky).toBeVisible();

    await page.reload();
    await expect(sparky).toBeVisible();
    await expectAccessible(page);
  });

  test("shows the picked Pokémon's own latest moments", async ({ page }) => {
    await page.getByRole("button", { name: "Add Pokémon" }).first().click();
    await page
      .getByRole("dialog", { name: "Which Pokémon?" })
      .getByRole("button", { name: "Pidgey, #016" })
      .click();
    const details = page.getByRole("dialog", { name: "Pidgey" });
    await details.getByRole("button", { name: "Add Pidgey" }).click();
    await expect(details).toBeHidden(forTheAnswer);

    /* Pidgey's add is its moment; the partner, picked with the Play, has none. */
    await page
      .getByRole("button", { name: /\bPidgey\b.*, Active slot 2$/ })
      .click(forTheAnswer);
    await expect(
      page
        .getByRole("list", { name: "Latest moments" })
        .getByText("Pidgey was added to the team."),
    ).toBeVisible(forTheAnswer);
    await expectAccessible(page);

    if (await page.getByRole("dialog", { name: "Pidgey" }).isVisible()) {
      await page.keyboard.press("Escape");
    }
    await page
      .getByRole("button", { name: /\bSquirtle\b.*, Active slot 1$/ })
      .click();
    /* On phones the wide panel stays in the page, hidden: read what shows. */
    await expect(
      page
        .getByText("Nothing recorded for Squirtle yet.")
        .filter({ visible: true }),
    ).toBeVisible(forTheAnswer);
    await expect(page.getByText("Pidgey was added to the team.")).toHaveCount(
      0,
    );
  });

  test("adds a Pokémon to the reserve", async ({ page }) => {
    await page.getByRole("button", { name: "Add Pokémon" }).first().click();
    await page
      .getByRole("dialog", { name: "Which Pokémon?" })
      .getByRole("button", { name: "Pidgey, #016" })
      .click();

    const details = page.getByRole("dialog", { name: "Pidgey" });
    await details.getByRole("button", { name: "Reserve" }).click();
    await details.getByRole("button", { name: "Add Pidgey" }).click();
    /* It checks its moves against the game before it saves. */
    await expect(details).toBeHidden(forTheAnswer);

    await expect(
      page
        .getByRole("region", { name: /^Reserve/ })
        .getByRole("button", { name: /\bPidgey\b.*, Reserve slot 1$/ }),
    ).toBeVisible(forTheAnswer);
  });

  test("adds a Pokémon with its moves from the build, which opens in place", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Add Pokémon" }).first().click();
    const picker = page.getByRole("dialog", { name: "Which Pokémon?" });
    await picker.getByRole("button", { name: "Rattata, #019" }).click();

    /* Swap Pokémon goes back to the list, as on a Plan's slot. */
    await page
      .getByRole("dialog", { name: "Rattata" })
      .getByRole("button", { name: "Swap Pokémon" })
      .click();
    await picker.getByRole("button", { name: "Pidgey, #016" }).click();

    const details = page.getByRole("dialog", { name: "Pidgey" });

    /*
     * As a Plan's slot, its Codex entry in the Play's game is a tap away, in
     * a new tab so what is typed stays (the installed app opens it in place).
     */
    const codex = details.getByRole("link", { name: /^Open in Codex/ });
    await expect(codex).toHaveAttribute(
      "href",
      /\/app\/codex\/pokemon\/pidgey\?game=rb$/,
    );
    await expect(codex).toHaveAttribute("target", "_blank");
    await expect(codex).toHaveAccessibleName(
      "Open in Codex (opens in a new tab)",
    );

    const nickname = details.getByRole("textbox", { name: "Nickname" });
    await nickname.fill("Gale");

    /* Red has no natures, abilities or held items, but it has balls and moves. */
    await expect(
      details.getByRole("combobox", { name: /^Move 1/ }),
    ).toBeVisible(forTheAnswer);
    await expect(details.getByRole("combobox", { name: "Nature" })).toHaveCount(
      0,
    );
    await expect(
      details.getByRole("combobox", { name: "Poké Ball" }),
    ).toBeVisible();

    await details.getByRole("combobox", { name: /^Move 1/ }).click();
    await page.getByRole("combobox", { name: "Search moves" }).fill("gust");
    await page.getByRole("option", { name: /Gust/ }).click();
    await expect(
      details.getByRole("combobox", { name: "Move 1: Gust" }),
    ).toBeVisible();
    await expectAccessible(page);

    /*
     * What Edit records can be recorded as you add it. Where it was met is
     * picked from Red's places, the ones that have Pidgey first.
     */
    const met = details.getByRole("combobox", { name: "Met location" });

    await met.click();
    await expect(
      page.getByRole("option", { name: /^Route 1(?!\d)/ }),
    ).toContainText(/Tall grass, Lv\. \d/);
    await page.getByRole("combobox", { name: "Search places" }).fill("route 1");
    await page.getByRole("option", { name: /^Route 1(?!\d)/ }).click();
    await expect(met).toContainText("Route 1");
    await details.getByRole("textbox", { name: "Notes" }).fill("First catch");
    await expect(nickname).toHaveValue("Gale");

    await details.getByRole("button", { name: "Add Pidgey" }).click();
    await expect(details).toBeHidden();

    await expect(
      page.getByRole("region", { name: /^Active team/ }),
    ).toHaveAccessibleDescription("2 / 6", forTheAnswer);
    await openEditor(page, "Gale");
    await expect(
      page.getByRole("combobox", { name: "Move 1: Gust" }),
    ).toBeVisible();
    await expect(
      page.getByRole("combobox", { name: "Met location" }),
    ).toContainText("Route 1");
    await expect(page.getByRole("textbox", { name: "Notes" })).toHaveValue(
      "First catch",
    );
  });

  test("draws every control of Add Pokémon round, and every select as a white field @phone", async ({
    page,
  }) => {
    await openAddPokemon(page);
    await page
      .getByRole("dialog", { name: "Which Pokémon?" })
      .getByRole("button", { name: "Pidgey, #016" })
      .click();
    const details = page.getByRole("dialog", { name: "Pidgey" });
    await expect(
      details.getByRole("combobox", { name: /^Move 4/ }),
    ).toBeAttached(forTheAnswer);

    const controls = await measureSheetControls(details);

    expect(controls.map((control) => control.name)).toEqual(
      expect.arrayContaining(["Nickname", "Move 1: Empty move slot"]),
    );

    for (const control of controls) {
      expect(control.roundness, control.name).toBeGreaterThanOrEqual(0.5);
    }

    for (const move of controls.filter(({ name }) =>
      name.startsWith("Move "),
    )) {
      expect(move.outlined && move.white, move.name).toBe(true);
    }

    /*
     * Every field, the Team or Reserve switch and the moves share the same
     * columns: two across from sm, one on a phone.
     */
    const boxes = await Promise.all(
      [
        details.getByRole("textbox", { name: "Nickname" }),
        details.getByRole("spinbutton", { exact: true, name: "Level" }),
        details.getByRole("group", { name: "Where it goes" }),
        details.getByRole("combobox", { name: /^Move 1/ }),
        details.getByRole("combobox", { name: /^Move 2/ }),
      ].map(async (locator) => {
        const box = await locator.boundingBox();

        if (!box) throw new Error("A control isn't drawn");
        return box;
      }),
    );
    const [nickname, level, placement, move1, move2] = boxes;

    for (const box of boxes) {
      expect(Math.abs(box.width - nickname.width)).toBeLessThanOrEqual(1);
    }
    expect(Math.abs(placement.x - nickname.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(move1.x - nickname.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(move2.x - level.x)).toBeLessThanOrEqual(1);
  });

  test("evolves the partner, then retires it", async ({ page }) => {
    /* The editor reads what it offers from the device; its buttons turn on once it has. */
    await page.getByRole("button", { name: "Edit Squirtle" }).click();
    const evolve = page.getByRole("button", { name: "Evolve into Wartortle" });
    await expect(evolve).toBeEnabled();
    const evolved = waitForAction(page);
    await evolve.click();
    await evolved;
    await expect(page.getByText("Squirtle evolved into Wartortle")).toBeVisible(
      forTheAnswer,
    );
    await expect(
      page
        .getByRole("region", { name: /^Active team/ })
        .getByRole("button", { name: /^Wartortle\b.*, Active slot 1$/ }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Edit Wartortle" }).click();
    await expect(
      page.getByRole("button", { name: "Evolve into Blastoise" }),
    ).toBeEnabled();
    await page.getByRole("button", { name: "Retire", exact: true }).click();
    const confirm = page.getByRole("alertdialog", {
      name: "Retire Wartortle?",
    });
    const retired = waitForAction(page);
    await confirm.getByRole("button", { name: "Retire Wartortle" }).click();
    await retired;
    await expect(page.getByText("Wartortle retired")).toBeVisible(forTheAnswer);
    await expect(
      page.getByRole("region", { name: /^Active team/ }),
    ).toHaveAccessibleDescription("0 / 6");
  });
  test("moves Pokémon between slots from the editor", async ({ page }) => {
    const activeTeam = page.getByRole("region", { name: /^Active team/ });
    const reserve = page.getByRole("region", { name: /^Reserve/ });
    const openSlots = async (name: string) => {
      await openEditor(page, name);

      return page.getByRole("group", { name: `Move ${name} to` });
    };

    /* The team's only Pokémon can't leave it for an open reserve slot. */
    let slots = await openSlots("Squirtle");
    await expect(
      slots.getByRole("button", { name: /^Team slot 1/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      slots.getByRole("button", { name: /^Move to Reserve R1/ }),
    ).toBeDisabled();
    const editor = page.getByRole("dialog", { name: "Squirtle" });
    const save = editor.getByRole("button", { name: "Save", exact: true });

    await slots.getByRole("button", { name: "Move to Team slot 3" }).click();
    /* Picking a square only marks it: nothing moves until Save (Cancel shows). */
    await expect(
      slots.getByRole("button", { name: "Move to Team slot 3" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(save).toBeEnabled();

    /* Cancel drops it. */
    await editor.getByRole("button", { name: "Cancel" }).click();
    await expect(editor).toBeHidden();
    await expect(
      activeTeam.getByRole("button", {
        name: /\bSquirtle\b.*, Active slot 1$/,
      }),
    ).toBeVisible();

    slots = await openSlots("Squirtle");
    await slots.getByRole("button", { name: "Move to Team slot 3" }).click();
    const moved = waitForAction(page);
    await save.click();
    await moved;
    await expect(page.getByText("Squirtle moved to Team slot 3")).toBeVisible(
      forTheAnswer,
    );
    await expect(
      activeTeam.getByRole("button", {
        name: /\bSquirtle\b.*, Active slot 3$/,
      }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Add Pokémon" }).first().click();
    await page
      .getByRole("dialog", { name: "Which Pokémon?" })
      .getByRole("button", { name: "Pidgey, #016" })
      .click();
    const details = page.getByRole("dialog", { name: "Pidgey" });
    await details.getByRole("button", { name: "Reserve" }).click();
    await details.getByRole("button", { name: "Add Pidgey" }).click();
    await expect(
      reserve.getByRole("button", { name: /\bPidgey\b.*, Reserve slot 1$/ }),
    ).toBeVisible(forTheAnswer);

    /* A taken slot swaps the two, across the team and the reserve. */
    slots = await openSlots("Squirtle");
    await slots
      .getByRole("button", {
        name: "Move to Reserve R1, swapping with Pidgey",
      })
      .click();
    await expect(
      page
        .getByRole("group", { name: "Move Squirtle to" })
        .getByRole("button", {
          name: "Move to Reserve R1, swapping with Pidgey",
        }),
    ).toHaveAttribute("aria-pressed", "true");
    const swapped = waitForAction(page);
    await page
      .getByRole("dialog", { name: "Squirtle" })
      .getByRole("button", { name: "Save", exact: true })
      .click();
    await swapped;
    await expect(page.getByText("Squirtle swapped with Pidgey")).toBeVisible(
      forTheAnswer,
    );
    await page.reload();
    await expect(
      activeTeam.getByRole("button", { name: /\bPidgey\b.*, Active slot 3$/ }),
    ).toBeVisible();
    await expect(
      reserve.getByRole("button", { name: /\bSquirtle\b.*, Reserve slot 1$/ }),
    ).toBeVisible();
    await expectAccessible(page);
  });

  test("swaps from view to edit in one sheet where there is no panel", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 820, height: 1180 });
    await page
      .getByRole("button", { name: /\bSquirtle\b.*, Active slot 1$/ })
      .click();
    const sheet = page.getByRole("dialog", { name: "Squirtle" });

    /* Its view first: what is recorded, and nothing to fill in. */
    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText("Team slot 1");
    await expect(sheet.getByRole("textbox")).toHaveCount(0);
    const moments = sheet.getByText("Nothing recorded for Squirtle yet.");

    await expect(moments).toBeVisible();
    await expectAccessible(page);

    /* Edit swaps it in place: still one sheet, read from its title again. */
    const element = await sheet.elementHandle();
    await sheet.getByRole("button", { name: "Edit Squirtle" }).click();
    const nickname = sheet.getByRole("textbox", { name: "Nickname" });

    await expect(nickname).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    expect(await element!.evaluate((node) => node.isConnected)).toBe(true);
    await expect(
      sheet.getByRole("heading", { name: "Squirtle" }).first(),
    ).toBeFocused();
    await expect(moments).toHaveCount(0);

    /* A form left with Cancel saves nothing, and its card opens the view again. */
    await nickname.fill("Squirty");
    await sheet.getByRole("button", { name: "Cancel" }).click();
    await expect(sheet).toBeHidden();
    await page
      .getByRole("button", { name: /\bSquirtle\b.*, Active slot 1$/ })
      .click();
    await sheet.getByRole("button", { name: "Edit Squirtle" }).click();
    await expect(nickname).toHaveValue("");
    await nickname.fill("Squirty");
    const saved = waitForAction(page);
    await sheet.getByRole("button", { name: "Save", exact: true }).click();
    await saved;
    await expect(page.getByText("Squirty saved")).toBeVisible(forTheAnswer);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("saves from a Save button that never takes the nickname", async ({
    page,
  }) => {
    await openEditor(page, "Squirtle");
    const editor = page.getByRole("dialog", { name: "Squirtle" });
    const save = editor.getByRole("button", { name: "Save", exact: true });

    await expect(save).toBeDisabled();
    await editor.getByRole("textbox", { name: "Nickname" }).fill("Squirty");
    await expect(save).toBeEnabled();
    /* The details sit together: build, items and where it was met. */
    await expect(
      editor.getByRole("combobox", { name: "Met location" }),
    ).toBeVisible();
    await expect(
      editor.getByRole("combobox", { name: "Poké Ball" }),
    ).toBeVisible();
    /* Shiny is a checkbox, unticked until it's ticked. */
    const shiny = editor.getByRole("checkbox", { name: "Shiny" });

    await expect(shiny).not.toBeChecked();
    await shiny.click();
    await expect(shiny).toBeChecked();
    await expectAccessible(page);

    const saved = waitForAction(page);
    await save.click();
    await saved;
    await expect(page.getByText("Squirty saved")).toBeVisible(forTheAnswer);
    /* Closed, the sheet hands focus back to the button that opened it. */
    await expect(
      page.getByRole("button", { name: "Edit Squirty" }),
    ).toBeFocused();
  });

  test("types where it was met when the game's places don't have it", async ({
    page,
  }) => {
    await openEditor(page, "Squirtle");
    let editor = page.getByRole("dialog", { name: "Squirtle" });
    const met = () => editor.getByRole("combobox", { name: "Met location" });
    const typed = () => editor.getByRole("textbox", { name: "Place name" });

    /* A place typed by hand has a field of its own, only once it is asked for. */
    await expect(typed()).toHaveCount(0);
    await met().click();
    await page.getByRole("option", { name: /^Somewhere else/ }).click();
    await typed().fill("Poké Transfer");
    await expectAccessible(page);

    const saved = waitForAction(page);
    await editor.getByRole("button", { name: "Save", exact: true }).click();
    await saved;
    await expect(page.getByText("Squirtle saved")).toBeVisible(forTheAnswer);

    await openEditor(page, "Squirtle");
    editor = page.getByRole("dialog", { name: "Squirtle" });
    await expect(met()).toContainText("Somewhere else");
    await expect(typed()).toHaveValue("Poké Transfer");

    /* A place picked from the list takes the typed one's place. */
    await met().click();
    await page.getByRole("combobox", { name: "Search places" }).fill("pallet");
    await page.getByRole("option", { name: /^Pallet Town/ }).click();
    await expect(typed()).toHaveCount(0);
    await editor.getByRole("button", { name: "Review 1 change" }).click();
    await expect(editor.getByText("Poké Transfer")).toBeVisible();
    await expect(editor.getByText("Pallet Town").last()).toBeVisible();
  });

  test("shows the reserve as its Pokémon and one add card, which a drag can land on", async ({
    page,
  }) => {
    const activeTeam = page.getByRole("region", { name: /^Active team/ });
    const reserve = page.getByRole("region", { name: /^Reserve/ });

    /* The team keeps its six places: the first open one adds, the rest are outlines. */
    await expect(
      activeTeam.getByRole("button", { name: "Add Pokémon" }),
    ).toBeVisible();
    await expect(
      activeTeam.getByRole("img", { name: /^Empty active slot [3-6]$/ }),
    ).toHaveCount(4);
    /* The reserve is one add card, never a row of empty places. */
    await expect(reserve.getByRole("listitem")).toHaveCount(1);
    await expect(reserve.getByRole("img")).toHaveCount(0);
    await expect(reserve.getByText("0 / 6")).toBeVisible();

    /* The team's add card opens Add Pokémon on the team. */
    await activeTeam.getByRole("button", { name: "Add Pokémon" }).click();
    await page
      .getByRole("dialog", { name: "Which Pokémon?" })
      .getByRole("button", { name: "Pidgey, #016" })
      .click();
    const details = page.getByRole("dialog", { name: "Pidgey" });

    await expect(details.getByRole("button", { name: "Team" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const added = waitForAction(page);
    await details.getByRole("button", { name: "Add Pidgey" }).click();
    await added;
    const pidgey = activeTeam.getByRole("button", {
      name: /\bPidgey\b.*, Active slot 2$/,
    });

    await expect(pidgey).toBeVisible(forTheAnswer);

    /*
     * Dropped on the reserve's add card, it takes the reserve's first slot.
     * A tall window, so the team and the reserve are on screen together and
     * the page doesn't scroll under the pointer.
     */
    await page.setViewportSize({ width: 1280, height: 1400 });
    const moved = waitForAction(page);
    await pidgey.hover();
    await page.mouse.down();
    const target = (await reserve
      .getByRole("button", { name: "Add to reserve" })
      .boundingBox())!;
    await page.mouse.move(
      target.x + target.width / 2,
      target.y + target.height / 2,
      { steps: 10 },
    );
    await page.mouse.up();
    await moved;
    await expect(page.getByText("Pidgey moved to Reserve R1")).toBeVisible(
      forTheAnswer,
    );
    await expect(
      reserve.getByRole("button", { name: /\bPidgey\b.*, Reserve slot 1$/ }),
    ).toBeVisible();

    /* Its card, then the add card, one size. */
    await expect(reserve.getByRole("listitem")).toHaveCount(2);
    await expect(reserve.getByText("1 / 6")).toBeVisible();
    const cards = await measureCollectorGrid(reserve);

    expect(Math.abs(cards[0].width - cards[1].width)).toBeLessThan(0.5);
    expect(Math.abs(cards[0].height - cards[1].height)).toBeLessThan(0.5);
    expect(Math.round(cards[0].top)).toBe(Math.round(cards[1].top));
    await expectAccessible(page);
  });

  test("keeps the reserve away until the Play has a Pokémon", async ({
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
    const activeTeam = page.getByRole("region", { name: /^Active team/ });

    await expect(
      activeTeam.getByRole("button", { name: "Add Pokémon" }),
    ).toBeVisible(forTheAnswer);
    await expect(
      activeTeam.getByRole("img", { name: /^Empty active slot [2-6]$/ }),
    ).toHaveCount(5);
    await expect(page.getByRole("region", { name: /^Reserve/ })).toHaveCount(0);
    await expectAccessible(page);
  });

  test("drags a Pokémon onto another slot", async ({ page }) => {
    const activeTeam = page.getByRole("region", { name: /^Active team/ });
    const moved = waitForAction(page);

    /*
     * A real drag: press, travel in steps, let go (`dragTo` is too quick).
     * Along the row, so the page doesn't scroll under the pointer.
     */
    await activeTeam
      .getByRole("button", { name: /\bSquirtle\b.*, Active slot 1$/ })
      .hover();
    await page.mouse.down();
    const target = (await activeTeam
      .getByRole("img", { name: "Empty active slot 3" })
      .boundingBox())!;
    await page.mouse.move(
      target.x + target.width / 2,
      target.y + target.height / 2,
      { steps: 10 },
    );
    await page.mouse.up();
    await moved;
    await expect(page.getByText("Squirtle moved to Team slot 3")).toBeVisible(
      forTheAnswer,
    );

    /* The editor opens on where it sits now: the drag is no change to save. */
    await openEditor(page, "Squirtle");
    const editor = page.getByRole("dialog", { name: "Squirtle" });

    await expect(editor.getByText("No changes yet")).toBeVisible();
    await expect(
      editor.getByRole("button", { name: "Save", exact: true }),
    ).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(editor).toBeHidden();

    await page.reload();
    await expect(
      activeTeam.getByRole("button", {
        name: /\bSquirtle\b.*, Active slot 3$/,
      }),
    ).toBeVisible();
  });

  test("shows the whole team in full in the Compact view, and remembers it", async ({
    page,
  }) => {
    const activeTeam = page.getByRole("region", { name: /^Active team/ });
    const comfortable = page.getByRole("button", { name: "Comfortable" });
    const compact = page.getByRole("button", { name: "Compact" });
    const wideCards = page.locator("[data-pokemon-wide-card]");
    const squirtle = activeTeam.getByRole("button", {
      name: /\bSquirtle\b.*, Active slot 1$/,
    });

    /* Comfortable until you choose: cards, and the picked one beside them. */
    await expect(comfortable).toHaveAttribute("aria-pressed", "true");
    await expect(wideCards).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Edit Squirtle" }),
    ).toBeVisible();

    /* The switch works from the keyboard and keeps its focus. */
    await comfortable.focus();
    await page.keyboard.press("Tab");
    await expect(compact).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(compact).toHaveAttribute("aria-pressed", "true");
    await expect(compact).toBeFocused();

    /* All of it on the card: nothing to press, and no panel beside it. */
    await expect(wideCards).toHaveCount(1);
    await expect(wideCards.first()).toContainText("Squirtle");
    await expect(
      page.getByRole("button", { name: "Edit Squirtle" }),
    ).toHaveCount(0);
    await expectAccessible(page);

    /* A card opens the Pokémon's sheet, and Escape gives the focus back. */
    await squirtle.focus();
    await page.keyboard.press("Enter");
    const sheet = page.getByRole("dialog").last();
    await expect(
      sheet.getByRole("button", { name: "Edit Squirtle" }),
    ).toBeVisible();
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(squirtle).toBeFocused();

    await page.reload();
    await expect(compact).toHaveAttribute("aria-pressed", "true");
    await expect(wideCards).toHaveCount(1);

    await comfortable.click();
    await expect(wideCards).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Edit Squirtle" }),
    ).toBeVisible();
  });

  test("has no Compact view on a phone, even when it was chosen wider @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() =>
      window.localStorage.setItem("voydex-team-roster-view", "compact"),
    );
    await page.reload();

    await expect(
      page.getByRole("button", { name: /\bSquirtle\b.*, Active slot 1$/ }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Compact" })).toHaveCount(0);
    await expect(page.locator("[data-pokemon-wide-card]")).toHaveCount(0);
  });
});
