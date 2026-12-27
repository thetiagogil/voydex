import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import {
  type CollectorArtBox,
  measureCollectorArt,
  measureCollectorGrid,
  measureSheetControls,
} from "../support/boxes";
import { openSearchBar } from "../support/filters";
import { savePlan } from "../support/plans";
import { openAddPokemon, startPlay, uniquePlayName } from "../support/plays";
import { findSmallTaps } from "../support/taps";

test.describe("Team Planner", () => {
  test("builds a Plan, saves it and finds it in Plans", async ({ page }) => {
    await page.goto("/app/planner?vg=rb");
    await expectAccessible(page);

    const name = uniquePlayName("Kanto starters");
    const planId = await savePlan(page, name, [
      "Venusaur",
      "Charizard",
      "Blastoise",
    ]);

    await page.reload();
    await expect(
      page.getByRole("heading", { level: 1, name: new RegExp(name) }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("region", { name: "Your team" })
        .getByRole("button", { name: /^Charizard\b.*slot 2\. Edit$/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Save changes" }),
    ).toBeDisabled();

    await page.goto("/app/plans");
    await expect(
      page.getByRole("link", { name: new RegExp(name) }),
    ).toHaveAttribute("href", `/app/plans/plan?id=${planId}`);
    await expectAccessible(page);
  });

  test("puts a card's ⋯ in a corner: a Play's at the top, a Plan's at the foot @phone", async ({
    page,
  }) => {
    const playName = uniquePlayName("Menu place run");
    const planName = uniquePlayName("Menu place plan");

    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: playName,
      partner: "Squirtle",
    });
    await page.goto("/app/planner?vg=rb");
    await savePlan(page, planName, ["Venusaur", "Charizard", "Blastoise"]);

    /* The ⋯ against its card's edges. */
    const measure = async (path: string, name: string) => {
      await page.goto(path, { waitUntil: "networkidle" });
      const menu = page.getByRole("button", { name: `${name}: more actions` });

      await expect(menu).toBeVisible();

      return menu.evaluate((button) => {
        const card = button.closest('[data-slot="card"]')!;
        const box = button.getBoundingClientRect();
        const edge = card.getBoundingClientRect();
        const team = card.querySelector("ul")!.getBoundingClientRect();

        return {
          clearOfTeam: box.bottom <= team.top || box.top >= team.bottom,
          fromBottom: edge.bottom - box.bottom,
          fromRight: edge.right - box.right,
          fromTop: box.top - edge.top,
        };
      });
    };

    const play = await measure("/app/plays", playName);
    const plan = await measure("/app/plans", planName);

    /* With room round it: 14px in from the card's edges. */
    expect(play.fromRight).toBe(14);
    expect(plan.fromRight).toBe(14);
    /* A Play's card opens with its words: the top corner. */
    expect(play.fromTop).toBe(14);
    /* A Plan's opens with its six Pokémon: the foot, never over one. */
    expect(plan.fromBottom).toBe(14);
    expect(play.clearOfTeam).toBe(true);
    expect(plan.clearOfTeam).toBe(true);
  });

  test("opens from its game's file, before the game downloads, and draws its Pokémon as you scroll", async ({
    page,
  }) => {
    /* The game never reaches the device: the Planner shows from its file. */
    await page.route(/\/game-data\/swsh[.-]/, (route) => route.abort());
    await page.goto("/app/planner?vg=swsh");

    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    const tiles = picker.getByRole("listitem");

    await expect(tiles.first()).toBeVisible();

    const firstBatch = await tiles.count();

    expect(firstBatch).toBeGreaterThan(0);
    expect(firstBatch).toBeLessThan(400);

    await tiles.last().scrollIntoViewIfNeeded();
    await expect.poll(() => tiles.count()).toBeGreaterThan(firstBatch);

    /* A search looks through every Pokémon, drawn yet or not. */
    await openSearchBar(page);
    await picker.getByRole("searchbox").fill("Eternatus");
    await expect(
      picker.getByRole("button", { name: /^Eternatus\b(?!:)/ }),
    ).toBeVisible();
  });

  test("checks a planned team against the game's Story battles, without a Play @phone", async ({
    page,
  }, testInfo) => {
    await savePlan(page, uniquePlayName("Battle check plan"), [
      "Charizard",
      "Gyarados",
      "Mewtwo",
    ]);
    await page
      .getByRole("button", { name: /^(Team check\b|See more$)/ })
      .first()
      .click();

    const sheet = page.getByRole("dialog", { name: "Team check" });
    await sheet.getByRole("button", { name: "Story battles" }).click();

    /* Every battle of Red's story, from the rival at the start to the Champion. */
    const which = sheet.getByRole("group", {
      name: "Which battles to show",
    });
    await expect(which).toBeVisible(forTheAnswer);
    await which.getByRole("button", { name: /^All/ }).click();
    const battles = sheet.getByRole("button", { name: /Lv\. \d/ });
    await expect(battles).toHaveCount(23);
    await expect(battles.first()).toContainText("Professor Oak's Laboratory");
    await expect(battles.last()).toContainText("Champion");

    /* Who does best where, and who is too late for all of it. */
    await expect(
      sheet.getByRole("listitem").filter({ hasText: "Mewtwo" }),
    ).toContainText("Only after the Story");
    await expect(sheet.getByText("Only after the Story")).toHaveCount(1);
    await expect(sheet.getByText(/Voydex can't tell/)).toHaveCount(0);
    await expect(sheet.getByText(/no set order/)).toHaveCount(0);

    /* How many battles each fights and how it does; a count opens who they are. */
    const charizard = sheet
      .getByRole("listitem")
      .filter({ hasText: "Fights all 23 battles" });
    await expect(charizard).toContainText("Charizard");
    const strongIn = charizard.getByRole("button", { name: /^\d+ Strong$/ });
    const strongCount = Number.parseInt(await strongIn.innerText(), 10);
    expect(strongCount).toBeGreaterThan(0);
    await strongIn.click();
    const who = page.getByRole("dialog").filter({ hasText: "Strong in " });
    await expect(who.last().getByRole("listitem")).toHaveCount(strongCount);
    await page.keyboard.press("Escape");
    await expect(page.getByText(/^Strong in \d+ battles?$/)).toHaveCount(0);
    await expect(sheet).toBeVisible();
    await expectAccessible(page);
    if (testInfo.project.name === "phone") {
      /* "See more" behind the sheet is only heard here: phones tap its card. */
      expect(
        (await findSmallTaps(page)).filter((tap) => !tap.includes("See more")),
      ).toEqual([]);
    }

    /* A battle opens in place, with that battle's team, and gives focus back. */
    await battles.first().click();
    const report = page.getByRole("region", { name: "Blue" });
    await expect(report.getByRole("heading", { name: "Blue" })).toBeFocused();
    await expect(report.getByText("Charmander")).toBeVisible();
    await expect(report.getByText("Magikarp")).toHaveCount(0);
    await expectAccessible(page);
    await page.getByRole("button", { name: "Back to the battles" }).click();
    await expect(battles.first()).toBeFocused();

    /* Higher levels only ever help. */
    const strong = async () =>
      Number(
        (
          await which.getByRole("button", { name: /^Strong/ }).innerText()
        ).replace(/\D/g, ""),
      );
    const before = await strong();
    await sheet.getByRole("button", { name: "5 above" }).click();
    await expect.poll(strong, { timeout: 30_000 }).toBeGreaterThan(before);
  });

  test("tells when a roaming Pokémon can join", async ({ page }) => {
    await page.goto("/app/planner?vg=platinum");
    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    await openSearchBar(page);
    for (const name of ["Mesprit", "Cresselia"]) {
      await picker.getByRole("searchbox").fill(name);
      await picker
        .getByRole("button", { name: new RegExp(`^${name}\\b(?!:)`) })
        .click();
    }
    await page
      .getByRole("button", { name: /^(Team check\b|See more$)/ })
      .first()
      .click();

    const sheet = page.getByRole("dialog", { name: "Team check" });
    await sheet.getByRole("button", { name: "Story battles" }).click();
    await expect(
      sheet.getByRole("group", { name: "Which battles to show" }),
    ).toBeVisible(forTheAnswer);

    /* Mesprit is home before the last Gym, Cresselia waits for the League. */
    const mesprit = sheet.getByRole("listitem").filter({ hasText: "Mesprit" });
    await expect(mesprit).toContainText(/Fights \d+ of/);
    await expect(
      sheet.getByRole("listitem").filter({ hasText: "Cresselia" }),
    ).toContainText("Only after the Story");
    await expect(sheet.getByText(/Voydex can't tell/)).toHaveCount(0);
  });

  test("says an open game's order is only Voydex's, and may be beaten", async ({
    page,
  }) => {
    await page.goto("/app/planner?vg=sv");
    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    await openSearchBar(page);
    await picker.getByRole("searchbox").fill("Gyarados");
    await picker.getByRole("button", { name: /^Gyarados\b(?!:)/ }).click();
    await page
      .getByRole("button", { name: /^(Team check\b|See more$)/ })
      .first()
      .click();

    const sheet = page.getByRole("dialog", { name: "Team check" });
    await sheet.getByRole("button", { name: "Story battles" }).click();
    await expect(
      sheet.getByRole("group", { name: "Which battles to show" }),
    ).toBeVisible(forTheAnswer);
    await expect(
      sheet.getByText("This game has no set order, so this follows Voydex's.", {
        exact: false,
      }),
    ).toBeVisible();
    await expect(
      sheet.getByRole("listitem").filter({ hasText: "Gyarados" }),
    ).toHaveCount(1);
  });

  test("saves a Plan for one version, whose exclusives follow it", async ({
    page,
  }) => {
    await page.goto("/app/planner?vg=swsh");

    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    await openSearchBar(page);
    await picker.getByRole("searchbox").fill("Sirfetch");
    const sirfetchd = picker.getByRole("button", {
      name: /^Sirfetch'd\b(?!:)/,
    });

    /* A Plan opens on the game's first version, whose own exclusive needs nothing. */
    const game = page.getByRole("combobox", { name: /^Game:/ });
    const pickGame = async (option: string) => {
      await game.click();
      await page
        .getByRole("option", { name: new RegExp(`^${option}`) })
        .click();
    };

    await expect(game).toHaveAccessibleName("Game: Sword");
    await expect(sirfetchd).not.toHaveAccessibleName(/ only/);
    await sirfetchd.click();

    /* Shield is the same game: the team stays, and Sword's exclusive is a trade. */
    await pickGame("Shield");
    await expect(game).toHaveAccessibleName("Game: Shield");
    await expect(sirfetchd).toHaveAccessibleName(/Sword only: trade for it\./);

    const name = uniquePlayName("Shield run");
    await page.getByRole("button", { name: "Save Plan" }).click();
    const details = page.getByRole("dialog", { name: "Save Plan" });
    await details.getByRole("textbox", { name: "Plan name" }).fill(name);
    const created = waitForAction(page);
    await details.getByRole("button", { name: "Save Plan" }).click();
    await page.waitForURL(/\/app\/plans\/plan\?id=[0-9a-f-]{36}/);
    await created;

    /* It reopens as a Shield Plan; moving it to Sword is a change to save. */
    await page.reload();
    await expect(game).toHaveAccessibleName("Game: Shield");
    await pickGame("Sword");
    await expect(game).toHaveAccessibleName("Game: Sword");
    const saveChanges = page.getByRole("button", { name: "Save changes" });
    await expect(saveChanges).toBeEnabled();
    /* Written to the device before the reload reads it back. */
    const saved = waitForAction(page);
    await saveChanges.click();
    await expect(
      page.getByText(`${name} saved`, { exact: true }),
    ).toBeVisible();
    await saved;
    await page.reload();
    await expect(game).toHaveAccessibleName("Game: Sword");
  });

  test("opens an older readable link as a new Plan on its version", async ({
    page,
  }) => {
    await page.goto("/app/planner?version=shield&team=corviknight,pikachu");

    /* The team is in, the address keeps only the version. */
    await expect(
      page.getByRole("combobox", { name: /^Game:/ }),
    ).toHaveAccessibleName("Game: Shield");
    await expect(
      page.getByRole("region", { name: "Your team" }).getByText("2 of 6"),
    ).toBeVisible();
    await expect(page).toHaveURL("/app/planner?version=shield");

    /* A new Plan shares as a team link, 12 characters for two Pokémon. */
    await page.getByRole("button", { name: "Share" }).click();
    const dialog = page.getByRole("dialog", { name: "Share or import a Plan" });
    await expect(dialog.getByRole("textbox", { name: "Export" })).toHaveValue(
      /\/team#[\w-]{12}$/,
    );
  });

  test("offers a Galarian bird beside its Kantonian form", async ({ page }) => {
    await page.goto("/app/planner?vg=swsh");
    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    await openSearchBar(page);
    await picker.getByRole("searchbox").fill("Articuno");

    /* Both forms are their own tile, and the Galarian one can be planned. */
    await expect(
      picker.getByRole("button", { name: /^Articuno\b(?!:)/ }),
    ).toBeVisible();
    await picker
      .getByRole("button", { name: /^Galarian Articuno\b(?!:)/ })
      .click();
    await expect(
      page
        .getByRole("region", { name: "Your team" })
        .getByRole("button", { name: /^Galarian Articuno\b.*slot 1\. Edit$/ }),
    ).toBeVisible();
  });

  test("offers what an expansion hands out beyond its Pokédex", async ({
    page,
  }) => {
    await page.goto("/app/planner?vg=sv");
    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    const extras = picker.getByRole("region", {
      name: "Also in The Indigo Disk",
    });

    /* The treat legendaries sit in no Paldean Pokédex, and still can be planned. */
    await openSearchBar(page);
    await picker.getByRole("searchbox").fill("Articuno");
    await expect(extras).toBeVisible();
    /* The treats bring the Kantonian bird; the Galarian one only by transfer. */
    await expect(
      extras.getByRole("button", { name: /^Articuno\b(?!:)/ }),
    ).toBeVisible();
    await expect(
      extras.getByRole("button", { name: /^Galarian Articuno\b(?!:)/ }),
    ).toBeVisible();
    await picker.getByRole("searchbox").fill("Raikou");
    await extras.getByRole("button", { name: /^Raikou\b(?!:)/ }).click();
    await expect(
      page
        .getByRole("region", { name: "Your team" })
        .getByRole("button", { name: /^Raikou\b.*slot 1\. Edit$/ }),
    ).toBeVisible();
  });

  test("offers what a game gives outside its regional Pokédex", async ({
    page,
  }) => {
    await page.goto("/app/planner?vg=platinum");
    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    const extras = picker.getByRole("region", { name: "Also in Platinum" });

    /* Articuno roams Sinnoh, and only Platinum's National Pokédex has it. */
    await openSearchBar(page);
    await picker.getByRole("searchbox").fill("Articuno");
    await extras.getByRole("button", { name: /^Articuno\b(?!:)/ }).click();
    await expect(
      page
        .getByRole("region", { name: "Your team" })
        .getByRole("button", { name: /^Articuno\b.*slot 1\. Edit$/ }),
    ).toBeVisible();
  });

  test("keeps the team in a docked bar while you scroll the list @phone", async ({
    page,
  }) => {
    await page.goto("/app/planner?vg=rb");
    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    await openSearchBar(page);
    const search = picker.getByRole("searchbox");
    await search.fill("Venusaur");
    await picker.getByRole("button", { name: /^Venusaur\b(?!:)/ }).click();
    await search.clear();

    /* At the top the band shows the team, so the bar stays away. */
    const docked = page.getByRole("list", { name: "Your team, 1 of 6" });
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(docked).toBeHidden();

    /* Down the list the band is gone: the team and Save dock to the top. */
    await page.evaluate(() => window.scrollTo(0, 2400));
    await expect(docked).toBeVisible();
    await expect(
      page.getByRole("button", { exact: true, name: "Save" }),
    ).toBeEnabled();

    await docked
      .getByRole("button", { name: "Venusaur, slot 1. Edit" })
      .click();
    await expect(page.getByRole("dialog", { name: "Venusaur" })).toBeVisible();
  });

  test("drags a Pokémon onto another slot to swap them", async ({ page }) => {
    await page.goto("/app/planner?vg=rb");
    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    await openSearchBar(page);
    const search = picker.getByRole("searchbox");
    for (const member of ["Venusaur", "Charizard"]) {
      await search.fill(member);
      await picker
        .getByRole("button", { name: new RegExp(`^${member}\\b(?!:)`) })
        .click();
    }

    /* A real drag: press, travel in steps, let go (`dragTo` is too quick). */
    const team = page.getByRole("region", { name: "Your team" });
    await team
      .getByRole("button", { name: /^Venusaur\b.*slot 1\. Edit$/ })
      .hover();
    await page.mouse.down();
    const target = (await team
      .getByRole("button", { name: /^Charizard\b.*slot 2\. Edit$/ })
      .boundingBox())!;
    await page.mouse.move(
      target.x + target.width / 2,
      target.y + target.height / 2,
      { steps: 10 },
    );
    await page.mouse.up();

    await expect(
      team.getByRole("button", { name: /^Charizard\b.*slot 1\. Edit$/ }),
    ).toBeVisible();
    await expect(
      team.getByRole("button", { name: /^Venusaur\b.*slot 2\. Edit$/ }),
    ).toBeVisible();
  });

  test("follows a Plan from a Play", async ({ page }) => {
    const planName = uniquePlayName("Fire plan");
    const planId = await savePlan(page, planName, ["Charizard", "Rapidash"]);

    const playName = uniquePlayName("Plan run");
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: playName,
      partner: "Charmander",
    });
    await page.goto(`/app/plays/play/team/plan?id=${playId}`);
    await page.getByRole("button", { name: "Follow a Plan" }).click();
    await page
      .getByRole("menu", { name: "Follow a Plan" })
      .getByRole("menuitem", { name: new RegExp(planName) })
      .click();

    /*
     * The cards are the Plan: Charizard's, in progress while you have
     * Charmander (its sheet says the rest), and a target not caught yet the
     * planned silhouette. Each says where it stands in one plain line.
     */
    const planned = page.getByRole("region", { name: "Planned team" });
    await expect(
      planned.getByRole("button", {
        name: /^Charizard\b.*target 1\. Charmander still has to evolve into Charizard$/,
      }),
    ).toBeVisible();
    await expect(
      planned.getByRole("button", {
        name: /^Rapidash\b.*target 2\. Catch Rapidash or one of its family to start this target$/,
      }),
    ).toBeVisible();
    await expect(planned.locator("li p").first()).toHaveText("In progress");
    await expect(planned.locator("li p").nth(1)).toHaveText("Not caught");
    /* No pill, no place line. */
    await expect(planned.getByText(/Not found|Team, slot/)).toHaveCount(0);
    await expectAccessible(page);

    /* Followed, the Plan opens locked: it reads, and Unlock comes first. */
    await page.goto(`/app/plans/plan?id=${planId}`);
    await expect(page.getByText("Locked: used by 1 Play.")).toBeVisible();
    const team = page.getByRole("region", { name: "Your team" });
    await expect(
      team.getByRole("button", { name: /^Random team$/ }),
    ).toBeHidden();
    await expect(
      page.getByRole("region", { name: "Pick your Pokémon" }),
    ).toBeHidden();
    /* A Pokémon's sheet reads while locked. */
    await team.getByRole("button", { name: /^Charizard\b(?!:)/ }).click();
    const locked = page.getByRole("dialog", { name: /Charizard/ });
    await expect(locked.getByRole("textbox", { name: "Note" })).toBeDisabled();
    await expect(
      locked.getByRole("button", { name: "Remove from Plan" }),
    ).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(locked).toBeHidden();

    await page.getByRole("button", { name: "Unlock to edit" }).click();
    const unlock = page.getByRole("alertdialog", { name: "Unlock this Plan?" });
    await expectAccessible(page);
    await unlock.getByRole("button", { name: "Keep it locked" }).click();
    await expect(
      page.getByRole("button", { name: "Unlock to edit" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Unlock to edit" }).click();
    await unlock.getByRole("button", { name: "Unlock" }).click();
    await team.getByRole("button", { name: /^Random team$/ }).click();
    await page.getByRole("menuitem", { name: /^Random team/ }).click();
    await expect(team.getByText("6 of 6")).toBeVisible();
    await expect(
      page.getByText("Used by 1 Play. Saving updates its comparison."),
    ).toBeVisible();

    /* See Plays lists the Play that follows the Plan; its card opens it. */
    await page
      .getByRole("button", { name: `${planName}: more actions` })
      .click();
    await page.getByRole("menuitem", { name: "See Plays" }).click();
    const plays = page.getByRole("dialog", {
      name: "Plays following this Plan",
    });
    await expect(plays.getByRole("img", { name: "Charmander" })).toBeVisible();
    await expectAccessible(page);
    await plays.getByRole("link", { name: new RegExp(playName) }).click();
    await page.waitForURL(`**/app/plays/play?id=${playId}`);
  });

  test("shows a followed Plan on a phone: which Plan, how it goes and the six targets as the Roster's cards @phone", async ({
    isMobile,
    page,
  }) => {
    test.skip(!isMobile, "The computer keeps its page head and its words.");
    test.setTimeout(120_000);

    const planName = uniquePlayName("Kanto dream team for the Elite Four");
    await savePlan(page, planName, [
      "Charizard",
      "Butterfree",
      "Pikachu",
      "Pidgeot",
      "Gyarados",
      "Snorlax",
    ]);
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Plan run"),
      partner: "Charmander",
    });
    await page.goto(`/app/plays/play/team/plan?id=${playId}`, {
      waitUntil: "networkidle",
    });

    /* With no Plan the pinned row is the picker alone. */
    const row = page.getByRole("group", { exact: true, name: "Plan" });
    await row.getByRole("button", { name: "Follow a Plan" }).click();
    const followed = waitForAction(page);
    await page
      .getByRole("menu", { name: "Follow a Plan" })
      .getByRole("menuitem", { name: new RegExp(planName) })
      .click();
    await followed;

    /* A Pokémon the Plan doesn't ask for, on the team. */
    await openAddPokemon(page);
    const picker = page.getByRole("dialog", { name: "Which Pokémon?" });
    await picker
      .getByRole("searchbox", { name: "Search Pokémon" })
      .fill("rattata");
    await picker.getByRole("button", { name: /^Rattata,/ }).click();
    const details = page.getByRole("dialog", { name: "Rattata" });
    const added = waitForAction(page);
    await details.getByRole("button", { name: "Add Rattata" }).click();
    await added;
    await expect(details).toBeHidden(forTheAnswer);

    /* An iPhone in Safari, the size the plan measured. */
    await page.setViewportSize({ width: 390, height: 664 });
    await page.evaluate(() => window.scrollTo(0, 0));

    /*
     * The tab names the page, so the Plan's name is no big title: it is the
     * picker's words, beside an outlined Edit, in one row of 36px controls
     * (each a 44px tap).
     */
    const title = page.getByRole("heading", { level: 2, name: planName });
    expect((await title.boundingBox())!.height).toBeLessThanOrEqual(1);
    const pickerButton = row.getByRole("button", {
      name: `Plan: ${planName}`,
    });
    const edit = row.getByLabel("Edit in Team Planner");
    const pickerBox = (await pickerButton.boundingBox())!;
    const editBox = (await edit.boundingBox())!;

    expect(pickerBox.height).toBe(36);
    expect(editBox.height).toBe(36);
    expect(editBox.y).toBe(pickerBox.y);
    /* The row's two ends stand on the page's gutters. */
    expect(pickerBox.x).toBe(16);
    expect(editBox.x + editBox.width).toBe(390 - 16);
    await expect(edit).toHaveText("Edit");
    /*
     * Then one line: how much is done. Charmander is Charizard's earlier
     * stage, so nothing is done yet: it is on its way.
     */
    await expect(page.getByText(/^0 of 6\s+done, 1 on its way$/)).toBeVisible();
    await expect(
      page.getByRole("progressbar", { name: "Targets done" }),
    ).toBeVisible();
    await expect(page.getByText("Following with changes")).toHaveCount(0);

    const planned = page.getByRole("region", { name: "Planned team" });
    const barOf = async () =>
      (await page
        .getByRole("navigation", { name: "Play sections" })
        .boundingBox())!.y;

    for (const [width, height] of [
      [390, 664],
      [375, 667],
      [360, 640],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.scrollTo(0, 0));
      const targets = await measureCollectorGrid(planned);
      const barTop = await barOf();
      const size = `at ${width}px`;

      /*
       * The Roster's grid: two rows of three from 360px wide, three rows
       * of two on a smaller phone, one size, names whole, and the first row
       * whole above the bar.
       */
      const across = width >= 360 ? 3 : 2;
      expect(targets, size).toHaveLength(6);
      expect(
        [...new Set(targets.map((card) => Math.round(card.top)))].map(
          (top) =>
            targets.filter((card) => Math.round(card.top) === top).length,
        ),
        size,
      ).toEqual(across === 3 ? [3, 3] : [2, 2, 2]);
      expect(
        targets
          .slice(0, across)
          .filter((card) => card.top < 0 || card.bottom > barTop),
        size,
      ).toEqual([]);
      expect(
        targets.filter((card) => card.nameCut).map((card) => card.name),
        size,
      ).toEqual([]);
      for (const card of targets) {
        expect(Math.abs(card.width - targets[0].width), size).toBeLessThan(0.5);
        expect(Math.abs(card.height - targets[0].height), size).toBeLessThan(
          0.5,
        );
      }
      expect(await findSmallTaps(page), size).toEqual([]);
    }

    /*
     * Charizard's card, in progress while you have Charmander, and
     * no amber mark (a species on its way is no build difference). The
     * rest stays in what a tap opens.
     */
    await expect(
      planned.getByRole("button", {
        name: /^Charizard\b.*target 1\. Charmander still has to evolve into Charizard$/,
      }),
    ).toBeVisible();
    await expect(planned.getByText("Differs from the Plan")).toHaveCount(0);
    /* Each place holds its card and its one line. */
    await expect(planned.locator("li p")).toHaveCount(6);
    await planned.getByRole("button", { name: /^Charizard\b/ }).click();
    const compare = page.getByRole("dialog", {
      name: /Target 1, Charizard, compared with this Play/,
    });
    /*
     * The head reads label, art, name on each side: no target number and
     * no place line ("Team, slot 1"), and no status pill. Still to evolve,
     * no sentence either: the Evolution line below says it.
     */
    const compareHead = compare
      .locator('[data-no-pokemon-tip="subject"]')
      .first();
    await expect(compareHead).toHaveText(
      /^In this Play\s*Charmander\s*Planned\s*Charizard$/,
    );
    /*
     * Both Pokémon are drawn the same way, bare on the white head: nothing
     * opens here, and the head takes neither one's type colour.
     */
    await expect(compareHead).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    const squares = await compareHead
      .locator('span[aria-hidden="true"].rounded-lg')
      .evaluateAll((spans) =>
        spans.map((span) => {
          const style = getComputedStyle(span);
          const box = span.getBoundingClientRect();

          return [
            style.backgroundColor,
            style.borderTopWidth,
            style.boxShadow,
            box.width,
            box.height,
          ].join(" ");
        }),
      );
    expect(squares).toHaveLength(2);
    expect(squares[0]).toBe(squares[1]);
    expect(squares[0]).toMatch(/^rgba\(0, 0, 0, 0\) 0px none /);
    /*
     * Then only Charmander's evolution line, from yours (nothing to find:
     * it's caught), each stage after its level. This Plan sets nothing
     * more (Red has no abilities or natures), so there is nothing to check.
     */
    await expect(compare.getByRole("table")).toHaveCount(0);
    await expect(compare.getByText("In progress")).toHaveCount(0);
    await expect(
      compare.getByRole("heading", { name: "Where to find it" }),
    ).toHaveCount(0);
    await expect(
      compare.getByRole("list", { name: "Evolution" }).getByRole("listitem"),
    ).toHaveText([
      /^Charmander$/,
      /^Level up to 16\s*Charmeleon$/,
      /^Level up to 36\s*Charizard$/,
    ]);
    await expect(
      compare.getByRole("heading", { name: "What the Plan sets" }),
    ).toHaveCount(0);
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await expect(compare).toBeHidden();

    /*
     * A target not caught yet, with nothing more set by the Plan: "Not
     * caught yet" shows once, then where Red has it, in plain words.
     */
    await planned.getByRole("button", { name: /^Pikachu\b/ }).click();
    const missing = page.getByRole("dialog", {
      name: /Target 3, Pikachu, compared with this Play/,
    });
    await expect(missing.getByRole("table")).toHaveCount(0);
    await expect(missing.getByText("Not caught yet")).toHaveCount(1);
    const finds = missing
      .locator("section", {
        has: page.getByRole("heading", { name: "Where to find it" }),
      })
      .getByRole("listitem");
    await expect(finds).toHaveCount(1);
    await expect(finds).toContainText(/^Pikachu: Viridian Forest/);
    /* Pikachu is the start of its line in Red: no line to show. */
    await expect(
      missing.getByRole("heading", { name: "Evolution" }),
    ).toHaveCount(0);
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await expect(missing).toBeHidden();

    /* Outside the Plan draws what it has: no box for an empty reserve. */
    const outside = page.getByRole("region", { name: "Outside the Plan" });
    await expect(
      outside.getByRole("heading", { name: /^On the team\s*1$/ }),
    ).toBeVisible();
    await expect(outside.getByText("In reserve")).toHaveCount(0);
    await expect(outside.getByText("All part of the Plan")).toHaveCount(0);
    await expectAccessible(page);

    /* Each one opens over the Plan, as a team card on the Overview does. */
    const plan = page.url();
    const own = outside.getByRole("button").first();

    await own.click();
    await expect(page.getByRole("dialog")).toContainText("Team slot 2");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(own).toBeFocused();
    expect(page.url()).toBe(plan);
  });

  test("draws a Pokémon at one place on every card of a Play's team and its Plan, with a level or without, at every width @phone", async ({
    isMobile,
    page,
  }) => {
    test.setTimeout(120_000);

    const planName = uniquePlayName("Fire plan");
    const planId = await savePlan(page, planName, [
      "Charizard",
      "Rapidash",
      "Ninetales",
    ]);
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Plan run"),
      partner: "Charmander",
    });
    /* A team card with a level, beside the partner who has none yet. */
    await page.goto(`/app/plays/play/team?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await openAddPokemon(page);
    const picker = page.getByRole("dialog", { name: "Which Pokémon?" });
    await picker
      .getByRole("searchbox", { name: "Search Pokémon" })
      .fill("ponyta");
    await picker.getByRole("button", { name: /^Ponyta,/ }).click();
    const details = page.getByRole("dialog", { name: "Ponyta" });
    await details
      .getByRole("spinbutton", { exact: true, name: "Level" })
      .fill("20");
    const added = waitForAction(page);
    await details.getByRole("button", { name: "Add Ponyta" }).click();
    await added;
    await expect(details).toBeHidden(forTheAnswer);
    /* And one the Plan doesn't have, for Outside the Plan (#416). */
    await openAddPokemon(page);
    await picker
      .getByRole("searchbox", { name: "Search Pokémon" })
      .fill("pidgey");
    await picker.getByRole("button", { name: /^Pidgey,/ }).click();
    const pidgey = page.getByRole("dialog", { name: "Pidgey" });
    const addedPidgey = waitForAction(page);
    await pidgey.getByRole("button", { name: "Add Pidgey" }).click();
    await addedPidgey;
    await expect(pidgey).toBeHidden(forTheAnswer);

    await page.goto(`/app/plays/play/team/plan?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: "Follow a Plan" }).click();
    const followed = waitForAction(page);
    await page
      .getByRole("menu", { name: "Follow a Plan" })
      .getByRole("menuitem", { name: new RegExp(planName) })
      .click();
    await followed;

    /* Phones in the phone project, a tablet and a computer in the other. */
    const widths = isMobile ? [390, 360, 320] : [768, 1440];
    const planned = page.getByRole("region", { name: "Planned team" });
    /*
     * The Plan's Charizard and Rapidash, with Charmander and Ponyta on
     * their way, and Ninetales not caught yet.
     */
    const targets = ["Charizard", "Rapidash", "Ninetales"].map((name) =>
      planned.getByRole("button", { name: new RegExp(`^${name}\\b`) }),
    );
    const outside = page
      .getByRole("region", { name: "Outside the Plan" })
      .getByRole("button", { name: /^Pidgey\b/ });
    const onPlan = new Map<number, CollectorArtBox[]>();
    const onOutside = new Map<number, CollectorArtBox[]>();

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      onPlan.set(
        width,
        await Promise.all(targets.map((card) => measureCollectorArt(card))),
      );
      onOutside.set(width, [await measureCollectorArt(outside)]);
      /* Outside the Plan is the targets' card at their size (#416). */
      const [target, own] = await Promise.all(
        [targets[0], outside].map((card) => card.boundingBox()),
      );

      expect(Math.abs(own!.width - target!.width), `${width}px`).toBeLessThan(
        0.5,
      );
      expect(Math.abs(own!.height - target!.height), `${width}px`).toBeLessThan(
        0.5,
      );
    }

    await page.goto(`/app/plays/play/team?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const charmander = page.getByRole("button", {
      name: /\bCharmander\b.*, Active slot 1$/,
    });
    const ponyta = page.getByRole("button", {
      name: /^Ponyta Lv\. 20\b.*, Active slot 2$/,
    });

    const onRoster = new Map<number, CollectorArtBox>();

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const levelled = await measureCollectorArt(ponyta);

      onRoster.set(width, levelled);
      /*
       * One card size, so one art box: the same place and size on a team
       * card with a level, one without, and every target.
       */
      for (const art of [
        await measureCollectorArt(charmander),
        ...onPlan.get(width)!,
        ...onOutside.get(width)!,
      ]) {
        for (const part of ["fromCentre", "height", "top", "width"] as const) {
          expect(
            Math.abs(art[part] - levelled[part]),
            `${part} at ${width}px`,
          ).toBeLessThan(0.5);
        }
      }
    }

    /*
     * The Team Planner's card never has a level: its Pokémon takes the
     * line's room too, so its small cards on a phone keep a big picture.
     */
    await page.goto(`/app/plans/plan?id=${planId}`, {
      waitUntil: "networkidle",
    });
    const inPlanner = page
      .getByRole("region", { name: "Your team" })
      .getByRole("button", { name: /^Charizard\b(?!:)/ });

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const art = await measureCollectorArt(inPlanner);

      expect(art.top, `at ${width}px`).toBeLessThan(onRoster.get(width)!.top);
      expect(Math.abs(art.fromCentre), `at ${width}px`).toBeLessThan(0.5);
    }
  });

  test("asks before a game switch drops Pokémon", async ({ page }) => {
    const planId = await savePlan(page, uniquePlayName("Kanto trio"), [
      "Venusaur",
      "Charizard",
      "Pikachu",
    ]);

    const pickGame = async (game: string) => {
      await page.getByRole("combobox", { name: /^Game:/ }).click();
      await page.getByRole("option", { name: new RegExp(`^${game}`) }).click();
    };

    /* Sun has Pikachu but neither Kanto starter. */
    await pickGame("Sun");
    const confirm = page.getByRole("alertdialog", { name: "Switch game?" });
    const leaving = confirm.getByRole("region", { name: "Leaves the team" });
    await expect(leaving.getByText("Venusaur")).toBeVisible();
    await expect(leaving.getByText("Charizard")).toBeVisible();
    await expect(leaving.getByText("Pikachu")).toBeHidden();
    await expectAccessible(page);
    await confirm.getByRole("button", { name: "Keep this game" }).click();
    await expect(confirm).toBeHidden();
    expect(page.url()).not.toContain("vg=sm");

    await pickGame("Sun");
    await confirm.getByRole("button", { name: "Switch game" }).click();
    await page.waitForURL(`**/app/plans/plan?id=${planId}&vg=sm`);
    await expect(
      page.getByRole("region", { name: "Your team" }).getByText("1 of 6"),
    ).toBeVisible();
    /* The switch waits on a save. */
    await expect(
      page.getByRole("button", { name: "Save changes" }),
    ).toBeEnabled();
  });

  test("archives a Plan into its own list, keeps it shut, and restores it", async ({
    page,
  }) => {
    const name = uniquePlayName("Shelved plan");
    const planId = await savePlan(page, name, ["Pikachu"]);

    await page.goto("/app/plans");
    await page.getByRole("button", { name: `${name}: more actions` }).click();

    /* Each move is written before the page loads again. */
    const archived = waitForAction(page);

    await page.getByRole("menuitem", { name: "Archive" }).click();
    await archived;

    /* Out of Plans, into Archived. */
    const card = page.getByRole("link", { name: new RegExp(name) });
    await expect(card).toBeHidden();
    await page.getByRole("link", { name: /^Archived \d+/ }).click();
    await page.waitForURL("**/app/plans?view=archived");
    await expectAccessible(page);

    /* An archived Plan doesn't open: its card stays put, its link leads back. */
    await expect(
      page.getByRole("link", { name: new RegExp(name) }),
    ).toBeHidden();
    await expect(page.getByRole("heading", { name })).toBeVisible();
    await page.goto(`/app/plans/plan?id=${planId}`);
    await page.waitForURL("**/app/plans?view=archived");

    /* Restored, it's back in Plans. */
    await page.getByRole("button", { name: `${name}: more actions` }).click();

    const restored = waitForAction(page);

    await page.getByRole("menuitem", { name: "Restore" }).click();
    await restored;
    await expect(page.getByRole("heading", { name })).toBeHidden();
    await page.goto("/app/plans");
    await expect(card).toBeVisible();
  });

  test("renames a Plan from Plans, followed or not", async ({ page }) => {
    const name = uniquePlayName("Old name");
    const renamed = uniquePlayName("New name");
    await savePlan(page, name, ["Squirtle"]);

    await page.goto("/app/plans", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: `${name}: more actions` }).click();
    await page.getByRole("menuitem", { name: "Rename" }).click();
    const dialog = page.getByRole("dialog", { name: "Rename Plan" });
    await dialog.getByRole("textbox", { name: "Plan name" }).fill(renamed);
    await expectAccessible(page);
    await dialog.getByRole("button", { name: "Rename" }).click();

    await expect(dialog).toBeHidden();
    await page.getByRole("link", { name: new RegExp(renamed) }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: new RegExp(renamed) }),
    ).toBeVisible();
  });

  test("saves a sheet's edits on Save, and asks before removing a Pokémon with a build", async ({
    page,
  }) => {
    await page.goto("/app/planner?vg=rb");
    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    await openSearchBar(page);
    await picker.getByRole("searchbox").fill("Charizard");
    await picker.getByRole("button", { name: /^Charizard\b(?!:)/ }).click();

    await page
      .getByRole("region", { name: "Your team" })
      .getByRole("button", { name: /^Charizard\b.*slot 1\. Edit$/ })
      .click();
    const sheet = page.getByRole("dialog", { name: /Charizard/ });
    await sheet
      .getByRole("textbox", { name: "Note" })
      .fill("Leads, and answers the Grass gym");

    /* Edits wait for Save; closing before it asks first. */
    await page.keyboard.press("Escape");
    const discard = page.getByRole("alertdialog", {
      name: "Discard your changes?",
    });
    await expectAccessible(page);
    await discard.getByRole("button", { name: "Keep editing" }).click();
    await sheet.getByRole("button", { name: "Save" }).click();
    await expect(sheet).toBeHidden();

    await page
      .getByRole("region", { name: "Your team" })
      .getByRole("button", { name: /^Charizard\b.*slot 1\. Edit$/ })
      .click();
    await expect(sheet.getByRole("textbox", { name: "Note" })).toHaveValue(
      "Leads, and answers the Grass gym",
    );
    await sheet.getByRole("button", { name: "Remove from Plan" }).click();

    const confirm = page.getByRole("alertdialog", {
      name: "Remove Charizard?",
    });
    await expect(confirm).toBeVisible();
    /* It keeps its words while it fades out. */
    const changes = await confirm.evaluateHandle((dialog) => {
      const seen: string[] = [];
      new MutationObserver(() => seen.push(dialog.textContent)).observe(
        dialog,
        { characterData: true, childList: true, subtree: true },
      );
      return seen;
    });
    await confirm.getByRole("button", { name: "Keep it" }).click();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    expect(await changes.jsonValue()).toEqual([]);
    await expect(
      page
        .getByRole("region", { name: "Your team" })
        .getByRole("button", { name: /^Charizard\b.*slot 1\. Edit$/ }),
    ).toBeVisible();
  });

  test("draws every control of a Plan's slot sheet round, and every select as a white field @phone", async ({
    page,
  }) => {
    await page.goto("/app/planner?vg=swsh");
    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    await openSearchBar(page);
    await picker.getByRole("searchbox").fill("Scorbunny");
    await picker.getByRole("button", { name: /^Scorbunny\b(?!:)/ }).click();

    await page
      .getByRole("region", { name: "Your team" })
      .getByRole("button", { name: /^Scorbunny\b.*slot 1\. Edit$/ })
      .click();
    const sheet = page.getByRole("dialog", { name: /Scorbunny/ });

    /* On a phone the slots wait behind Move. */
    const move = sheet.getByRole("button", { name: "Move", exact: true });
    if (await move.isVisible()) await move.click();

    await expect(sheet.getByRole("combobox", { name: /^Move 4/ })).toBeAttached(
      forTheAnswer,
    );

    const controls = await measureSheetControls(sheet);
    const names = controls.map((control) => control.name);

    expect(names).toEqual(
      expect.arrayContaining(["Slot 1", "Ability", "Move 1: Any move"]),
    );

    for (const control of controls) {
      expect(control.roundness, control.name).toBeGreaterThanOrEqual(0.5);
    }

    /* The build's selects and the move slots are one field. */
    for (const field of controls.filter(({ name }) =>
      /^(Ability|Nature|Held item|Move \d)/.test(name),
    )) {
      expect(field.outlined && field.white, field.name).toBe(true);
    }

    /*
     * Two to a row on shared columns from sm, one column on a phone: Held
     * item beside Gender, the moves on the fields' columns, every one as wide.
     */
    const boxOf = async (name: string | RegExp, role: "combobox" | "group") => {
      const box = await sheet
        .getByRole(role, { name, exact: typeof name === "string" })
        .boundingBox();

      if (!box) throw new Error(`${String(name)} isn't drawn`);
      return box;
    };
    const [ability, nature, gender, heldItem, move1, move2] = await Promise.all(
      [
        boxOf("Ability", "combobox"),
        boxOf("Nature", "combobox"),
        boxOf("Gender", "combobox"),
        boxOf("Held item", "combobox"),
        boxOf(/^Move 1/, "combobox"),
        boxOf(/^Move 2/, "combobox"),
      ],
    );
    const twoAcross = (page.viewportSize()?.width ?? 0) >= 640;

    for (const box of [nature, gender, heldItem, move1, move2]) {
      expect(Math.abs(box.width - ability.width)).toBeLessThanOrEqual(1);
    }
    expect(Math.abs(gender.x - ability.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(move1.x - ability.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(heldItem.x - nature.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(move2.x - nature.x)).toBeLessThanOrEqual(1);
    if (twoAcross) {
      expect(nature.x).toBeGreaterThan(ability.x + ability.width);
      expect(
        Math.abs(heldItem.y + heldItem.height - (gender.y + gender.height)),
      ).toBeLessThanOrEqual(1);
    } else {
      expect(heldItem.y).toBeGreaterThan(gender.y + gender.height);
    }
  });

  test("holds Archive back in the Planner while a change isn't saved", async ({
    page,
  }) => {
    const name = uniquePlayName("Half-changed plan");
    await savePlan(page, name, ["Pikachu"]);

    const menu = page.getByRole("button", { name: `${name}: more actions` });
    const archive = page.getByRole("menuitem", { name: "Archive" });

    await menu.click();
    await expect(archive).toBeEnabled();
    await page.keyboard.press("Escape");

    const team = page.getByRole("region", { name: "Your team" });
    await team.getByRole("button", { name: /^Random team$/ }).click();
    await page.getByRole("menuitem", { name: /^Random team/ }).click();
    await expect(
      page.getByRole("button", { name: "Save changes" }),
    ).toBeEnabled();

    await menu.click();
    await expect(archive).toBeDisabled();
    await archive.locator("..").hover();
    await expect(
      page.getByText("Save or undo your changes first"),
    ).toBeVisible();
  });

  test("deletes a Plan from Plans", async ({ page }) => {
    const name = uniquePlayName("Short-lived plan");
    await savePlan(page, name, ["Pikachu"]);

    await page.goto("/app/plans");
    const card = page.getByRole("link", { name: new RegExp(name) });
    await expect(card).toBeVisible();
    await page.getByRole("button", { name: `${name}: more actions` }).click();
    await page.getByRole("menuitem", { name: "Delete" }).click();

    const confirm = page.getByRole("alertdialog", { name: `Delete ${name}?` });
    await expectAccessible(page);
    await confirm.getByRole("button", { name: "Delete Plan" }).click();

    await expect(confirm).toBeHidden();
    await expect(card).toBeHidden();
    await page.reload();
    await expect(card).toBeHidden();
  });
});
