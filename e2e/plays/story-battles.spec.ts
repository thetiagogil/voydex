import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { openAllChapters, pickStoryList } from "../support/story";
import { forTheAnswer } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";

/* Opens a milestone's stop on the route, then one of its battles' reports. */
const openBattle = async (
  page: Page,
  playId: string,
  stop: RegExp,
  battle: RegExp,
  reportName: string,
) => {
  await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
    waitUntil: "networkidle",
  });
  await openAllChapters(page);
  const stopButton = page.getByRole("button", { name: stop }).first();
  await expect(stopButton).toBeVisible(forTheAnswer);
  await stopButton.click();
  /* The sheet below 1024px, the panel beside the route above it. */
  const sheet = page.getByRole("dialog").or(page.locator("[data-story-panel]"));
  const row = sheet.getByRole("button", { name: battle }).first();
  await expect(row).toBeVisible(forTheAnswer);
  await row.click();

  return {
    /* Beside the route the report opens in a sheet of its own. */
    report: page.getByRole("region", { exact: true, name: reportName }),
    /* Back to the milestone: the sheet's way back, or closing the report's sheet. */
    back: async () => {
      const backButton = page.getByRole("button", { name: /^Back to / });

      if (await backButton.count()) {
        await backButton.click();
      } else {
        await page.keyboard.press("Escape");
        await expect(page.getByRole("dialog")).toHaveCount(0);
      }
    },
    row,
    sheet,
  };
};

test.describe("Story battles", () => {
  test.beforeEach(({ page }) => pickStoryList(page));

  test("reads a legendary as one Pokémon, apart from the battles won", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Gold, 1999",
      name: uniquePlayName("Johto run"),
      partner: "Totodile",
    });

    /* Roaming Raikou is optional Side Content: a legendary, not a Boss. */
    const { back, report, sheet } = await openBattle(
      page,
      playId,
      /^Roaming Raikou/,
      /^Raikou/,
      "Raikou",
    );
    await expect(report.getByText("Legendary", { exact: true })).toBeVisible();
    await expect(report.getByText("Optional", { exact: true })).toBeVisible();
    await expect(report).not.toContainText("Boss");
    /* One Pokémon has no team's cards: its moves stand in for them. */
    await expect(
      report.getByRole("heading", { name: "Their team" }),
    ).toHaveCount(0);
    /* Gold's own data gives Raikou its moves for its level. */
    await expect(
      report.getByRole("list", { name: "Its moves" }).getByRole("listitem"),
    ).not.toHaveCount(0);
    await expect(report).not.toContainText("aren't in Voydex");
    await expect(report).not.toContainText("Their");
    await expectAccessible(page);

    /* Back to the milestone, where it sits as side content after the Burned Tower. */
    await back();
    await expect(sheet).toContainText("Opens after Burned Tower");
  });

  test("reads a Gen 5 legendary's moves from its encounter", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Black, 2010",
      name: uniquePlayName("Unova run"),
      partner: "Snivy",
    });

    const { report } = await openBattle(
      page,
      playId,
      /^Kyurem/,
      /^Kyurem/,
      "Kyurem",
    );

    /* The Kyurem of the Giant Chasm knows Glaciate at Lv. 75. */
    await expect(report).not.toContainText("aren't in Voydex");
    await expect(
      report
        .getByRole("list", { name: "Its moves" })
        .getByRole("listitem")
        .filter({ hasText: "Glaciate" }),
    ).toBeVisible();
    await expectAccessible(page);
  });

  test("lists Legends: Z-A's promotion matches in the game's order", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Legends: Z-A, 2025",
      name: uniquePlayName("Royale run"),
      partner: "Chikorita",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await openAllChapters(page);

    /* Ranks Y to V come before Mega Evolution, F to B after it, A in the Finale. */
    const route = page.getByRole("region", { name: "Main game route" });
    const stops = route.getByRole("button", { name: /^Reach Rank/ });
    /* The route draws once the device database has read the Play. */
    await expect(stops).toHaveCount(10);
    const stopNames = await stops.allTextContents();
    expect(
      /* A stop's text opens with its marker's number, then its name. */
      stopNames.map((text) => text.match(/Reach Rank [A-Z]/)?.[0]),
    ).toEqual([
      "Reach Rank Y",
      "Reach Rank X",
      "Reach Rank W",
      "Reach Rank V",
      "Reach Rank F",
      "Reach Rank E",
      "Reach Rank D",
      "Reach Rank C",
      "Reach Rank B",
      "Reach Rank A",
    ]);

    /* Jacinthe's tournament: Canari, Ivor and Corbeau again, then the final. */
    const { back, report, sheet } = await openBattle(
      page,
      playId,
      /^Reach Rank B/,
      /^Jacinthe/,
      "Jacinthe",
    );
    await expect(report).toContainText("Z-A Royale");
    await expect(report).toContainText("Clefable");
    await expect(report).toContainText("Hotel Richissime");
    await back();
    /* Each row's name, whatever its avatar shows (a portrait or initials). */
    const battleNames = (
      await sheet
        .getByRole("list")
        .last()
        .getByRole("button")
        .locator("b")
        .allTextContents()
    ).map((text) => text.match(/^[A-Z][a-z]+/)?.[0]);
    expect(battleNames).toEqual([
      "Canari",
      "Ivor",
      "Corbeau",
      "Zygarde",
      "Jacinthe",
    ]);
    await expectAccessible(page);
  });

  test("marks how their Pokémon power up and what they hold", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Scarlet, 2022",
      name: uniquePlayName("Paldea run"),
      partner: "Sprigatito",
    });

    /* Geeta closes the Pokémon League, and her Glimmora Terastallizes into Rock. */
    const { report } = await openBattle(
      page,
      playId,
      /^Pokémon League.*Not recorded/,
      /^Geeta/,
      "Geeta",
    );
    const glimmora = report.getByRole("listitem").filter({
      hasText: "Glimmora",
    });
    await expect(
      glimmora.getByRole("img", { name: "Tera Rock" }),
    ).toBeVisible();
    await expect(report).toContainText("Glimmora Terastallizes into Rock.");
    await expectAccessible(page);
  });

  test("shows what their Pokémon know and reads their moves", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Kanto run"),
      partner: "Squirtle",
    });

    const { report } = await openBattle(
      page,
      playId,
      /^Boulder Badge/,
      /^Brock/,
      "Brock",
    );
    /* Their moves are known, so no footnote says what it reads them by. */
    await expect(report).not.toContainText("reads their types");

    /* Show moves turns each card over; Onix's Gym Leader move is Bide. */
    const bide = report.getByRole("listitem").filter({ hasText: /^Bide$/ });
    await expect(bide).toHaveCount(0);
    const showMoves = report.getByRole("button", { name: "Show moves" });
    await showMoves.click();
    await expect(showMoves).toHaveAttribute("aria-pressed", "true");
    await expect(bide).toBeVisible();
    /* Geodude and Onix both know Tackle. */
    await expect(
      report.getByRole("listitem").filter({ hasText: /^Tackle$/ }),
    ).toHaveCount(2);
    await showMoves.click();
    await expect(bide).toHaveCount(0);
    await expectAccessible(page);
  });

  test("shows which move a held Z-Crystal turns into a Z-Move", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Ultra Sun, 2017",
      name: uniquePlayName("Alola Z-Moves"),
      partner: "Rowlet",
    });

    /* Hau stops you in Paniola Town, on the way to Lana's trial. */
    const { report } = await openBattle(
      page,
      playId,
      /^Paniola Town/,
      /^Hau/,
      "Hau",
    );

    /* Hau's Brionne holds Normalium Z: the sentence names the Z-Move. */
    await expect(report).toContainText(
      "Brionne holds Normalium Z: its Pound becomes Breakneck Blitz.",
    );
    /* Its sprite opens what the crystal is. */
    await expect(
      report.getByRole("button", { name: "Holds Normalium Z" }),
    ).toBeVisible();

    /* Show moves puts the crystal on the move it upgrades, and only that one. */
    await report.getByRole("button", { name: "Show moves" }).click();
    await expect(
      report.getByRole("listitem").filter({ hasText: /^Pound$/ }),
    ).toBeVisible();
    await expect(
      report.getByRole("img", {
        name: "Becomes Breakneck Blitz with Normalium Z",
      }),
    ).toHaveCount(1);
    await expectAccessible(page);
  });

  test("reads your Pokémon by type while their moves aren't recorded", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Kanto types"),
      partner: "Squirtle",
    });

    const { report } = await openBattle(
      page,
      playId,
      /^Boulder Badge/,
      /^Brock/,
      "Brock",
    );

    /* A new partner has no moves recorded, so Squirtle hits with Water. */
    await expect(report.getByRole("status")).toContainText(
      "By type, you have an answer to each of Brock's two Pokémon",
    );
    const squirtle = report.getByRole("row", { name: /Squirtle/ });
    await expect(squirtle).toContainText("Strong");
    await expect(squirtle).toContainText(
      "Strong against two of theirs: Geodude 4× by Water type, Onix 4× by Water type",
    );
    await expectAccessible(page);
  });

  test("plays a battle turn by turn @phone", async ({ page }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Kanto replay"),
      partner: "Squirtle",
    });

    const { report } = await openBattle(
      page,
      playId,
      /^Boulder Badge/,
      /^Brock/,
      "Brock",
    );
    const watch = report.getByRole("button", { name: "Watch the battle" });
    /* Each battle draws its own luck: hold it still, so this one is always won. */
    await page.evaluate(() => {
      Math.random = () => 0.5;
    });
    await watch.click();
    /* Beside the route it opens in a dialog of its own; on a phone it takes the sheet. */
    const back = page.getByRole("button", { name: "Back to Brock" });
    const replay = page
      .getByRole("dialog")
      .filter({ has: page.getByRole("heading", { name: "Against Brock" }) });

    /* It opens with the win chance and waits for you to start it. */
    await expect(replay).toContainText("You nearly always win");
    const start = replay.getByRole("button", { name: "Start the battle" });
    await expect(start).toBeVisible();
    await expect(replay).not.toContainText("Turn 1");
    await start.click();
    await expect(replay.getByRole("button", { name: "Pause" })).toBeVisible();
    await expect(replay).toContainText("Turn 1");

    /* A step of yours stops it: Squirtle has no moves recorded, so it hits by type. */
    await replay.getByRole("button", { name: "Next step" }).click();
    await expect(replay.getByRole("button", { name: "Play" })).toBeVisible();
    await expectAccessible(page);

    /* The end: Brock's two are out, and yours is still standing. */
    await replay.getByRole("button", { name: "Skip to the end" }).click();
    await expect(replay).toContainText(
      /Squirtle uses Water move\s*4×\s*Onix\s*−\d+% HP/,
    );
    await expect(replay).toContainText("Onix faints.");
    await expect(replay).toContainText(
      /You win\. Squirtle has \d+% of its HP left\./,
    );
    /* A screen reader hears the step you land on and the ending, not every step skipped. */
    const heard = replay.locator('[role="status"].sr-only');
    await expect(heard).toContainText("Onix faints.");
    await expect(heard).toContainText(/You win\. Squirtle has/);
    await expect(heard).not.toContainText("Geodude faints.");
    await expect(
      replay.getByRole("meter", { name: "Onix's HP" }),
    ).toHaveAttribute("aria-valuetext", "0%");
    await expect(
      replay.getByRole("button", { name: "Skip to the end" }),
    ).toBeDisabled();

    /* Both sides and the controls stay put: only what happened scrolls. */
    await expect(
      replay.getByRole("region", { name: "Their side" }),
    ).toBeInViewport({ ratio: 1 });

    /* The turn opens all that happened, and a press there goes back to it. */
    await replay
      .getByRole("button", { name: /^Turn \d+ of \d+, see the full history$/ })
      .click();
    await expect(
      replay.getByRole("region", { name: "Their side" }),
    ).toBeHidden();
    await expectAccessible(page);
    await replay.getByRole("button", { name: /Geodude faints/ }).click();
    /* Back at the battle, the keyboard is on the turn that opens the history again. */
    await expect(
      replay.getByRole("button", { name: /see the full history$/ }),
    ).toBeFocused();
    await expect(
      replay.getByRole("meter", { name: "Geodude's HP" }),
    ).toHaveAttribute("aria-valuetext", "0%");

    /* Watching again is another battle, which waits for you too. */
    await replay.getByRole("button", { name: "Skip to the end" }).click();
    await replay.getByRole("button", { name: "Watch again" }).click();
    await expect(start).toBeVisible();
    await expect(
      replay.getByRole("meter", { name: "Geodude's HP" }),
    ).toHaveAttribute("aria-valuetext", "100%");

    /* A Pokémon opens its moves; Squirtle has none recorded, so its types'. */
    await replay.getByRole("button", { name: "Squirtle's moves" }).click();
    await expect(
      page.getByText("Voydex doesn't know its attacks, so it uses its types."),
    ).toBeVisible();
    await page.keyboard.press("Escape");

    /* One on one: any of yours against any of theirs, waiting each time. */
    await replay.getByRole("button", { name: "One on one" }).click();
    await expect(start).toBeVisible();
    await replay
      .getByRole("group", { name: "Their Pokémon" })
      .getByRole("button", { name: /^Onix/ })
      .click();
    await expect(start).toBeVisible();
    await expect(
      replay.getByRole("meter", { name: "Onix's HP" }),
    ).toHaveAttribute("aria-valuetext", "100%");
    await expect(replay).toContainText("Squirtle nearly always wins");
    await expectAccessible(page);

    /* The way out goes back to the report, on the button that opened it. */
    if (await back.isVisible()) {
      await back.click();
      await expect(back).toBeHidden();
    } else {
      await replay.getByRole("button", { name: "Close" }).click();
    }

    await expect(
      page.getByRole("heading", { name: "Against Brock" }),
    ).toBeHidden();
    await expect(watch).toBeFocused();
  });

  test("steps through a battle without moving where the page keeps still", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Kanto still"),
      partner: "Squirtle",
    });

    const { report } = await openBattle(
      page,
      playId,
      /^Boulder Badge/,
      /^Brock/,
      "Brock",
    );
    await report.getByRole("button", { name: "Watch the battle" }).click();
    const replay = page.getByRole("dialog", { name: "Against Brock" });

    await replay.getByRole("button", { name: "Start the battle" }).click();
    await expect(replay).toContainText("Turn 1");
    await expect(replay.getByRole("button", { name: "Pause" })).toHaveCount(0);
    await expect(replay.getByRole("button", { name: "Play" })).toHaveCount(0);
    await replay.getByRole("button", { name: "Next step" }).click();
    await expect(
      replay.getByRole("button", { name: "Previous step" }),
    ).toBeEnabled();
  });

  test("hands the keyboard on as a battle's buttons change", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Kanto keys"),
      partner: "Squirtle",
    });

    const { report } = await openBattle(
      page,
      playId,
      /^Boulder Badge/,
      /^Brock/,
      "Brock",
    );
    await report.getByRole("button", { name: "Watch the battle" }).click();
    const replay = page.getByRole("dialog", { name: "Against Brock" });
    const button = (name: RegExp | string) =>
      replay.getByRole("button", { name });

    /* Enter starts it and Enter again pauses it: not the button that took Start's place. */
    await button("Start the battle").focus();
    await page.keyboard.press("Enter");
    await expect(button("Pause")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(button("Play")).toBeFocused();

    /* Into the full history and back out of it. */
    await button(/see the full history/).press("Enter");
    await expect(button("Back to the battle")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(button(/see the full history/)).toBeFocused();

    /* The end switches skip off, and watching again brings the start back. */
    await button("Skip to the end").press("Enter");
    await expect(button("Watch again")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(button("Start the battle")).toBeFocused();

    /* As it closes it still shows the battle, not a spinner in its place. */
    await page.keyboard.press("Escape");
    expect(await replay.locator('[data-slot="spinner"]').count()).toBe(0);
    await expect(replay).toBeHidden();
  });

  test("switches between the teams a rival could bring while your starter isn't recorded", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Undecided run"),
      partner: null,
    });

    const { report } = await openBattle(
      page,
      playId,
      /^Choose Starter/,
      /^Blue\b/,
      "Blue",
    );
    const teams = report.getByRole("group", { name: "Their team" });

    await expect(report).toContainText(
      "It depends on a choice this Play hasn't recorded.",
    );
    await expect(teams.getByRole("button")).toHaveCount(3);
    await expect(
      teams.getByRole("button", { pressed: true }),
    ).toHaveAccessibleName("Bulbasaur");
    await expect(report).toContainText("Charmander");

    /* Pick another starter: the report reads Blue's team for it. */
    await teams.getByRole("button", { name: "Squirtle" }).click();
    await expect(
      teams.getByRole("button", { name: "Squirtle" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(report).toContainText(/Lv\. 5\s*Bulbasaur/);
    await expectAccessible(page);
  });
});
