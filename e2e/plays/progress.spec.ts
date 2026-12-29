import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import {
  openFilters,
  openSearchBar,
  pickMarkingMode,
} from "../support/filters";
import {
  recordShownObjective,
  startPlay,
  uniquePlayName,
} from "../support/plays";
import { forTheAnswer, waitForAction } from "../support/actions";
import { measureCollectorTopLine, measureToastButton } from "../support/boxes";
import { findOffCentreIcons, measureBaselines } from "../support/icon-centres";
import {
  confirmRecording,
  pickStoryList,
  showEveryPlace,
  showRecorded,
  storyDetail,
} from "../support/story";

test.describe("Progress", () => {
  let playId: string;

  test.beforeEach(async ({ page }) => {
    await pickStoryList(page);
    playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Progress run"),
      partner: "Bulbasaur",
    });
  });

  test("records the next Story milestone", async ({ page }) => {
    /* Wait for the page to finish loading, so the first tap is heard. */
    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await expect(page.getByText("1 of 19 milestones")).toBeVisible();
    await expectAccessible(page);

    /* The next objective's stop opens beside the route, its main button across from its name. */
    await page.getByRole("button", { name: /^Receive Pokédex/ }).click();
    const sheet = storyDetail(page, "Receive Pokédex");
    await expect(sheet).toContainText("Next objective");
    await expectAccessible(page);

    /* The record shows at once; wait for its save before reloading. */
    const saved = waitForAction(page);
    await sheet.getByRole("button", { name: "Record Receive Pokédex" }).click();

    await expect(page.getByText("2 of 19 milestones")).toBeVisible();
    /* It reads recorded and the route moves on: Boulder Badge is next. */
    await expect(sheet).toContainText("Recorded");
    await expect(
      page.getByRole("button", { name: /^Boulder Badge.*Next objective/ }),
    ).toBeVisible();
    await saved;

    await page.reload();
    await expect(page.getByText("2 of 19 milestones")).toBeVisible();

    await page.goto(`/app/plays/play/history?id=${playId}`);
    /* History says what you did. */
    await expect(
      page.getByText("Got the Pokédex from Professor Oak").first(),
    ).toBeVisible();
  });

  test("keeps a milestone that shows as recorded when you reload at once", async ({
    page,
  }) => {
    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: /^Receive Pokédex/ }).click();
    const sheet = storyDetail(page, "Receive Pokédex");

    await sheet.getByRole("button", { name: "Record Receive Pokédex" }).click();
    /* What reads recorded is on the device: no wait for the save (#658). */
    await expect(sheet).toContainText("Recorded");
    await page.reload();

    await expect(page.getByText("2 of 19 milestones")).toBeVisible();
  });

  test("records the ones before it together, then undoes them", async ({
    page,
  }) => {
    /* Wait for the page to finish loading, so the first tap is heard. */
    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await expect(page.getByText("1 of 19 milestones")).toBeVisible();

    /* Boulder Badge's stop (its stamp's name goes on with a comma), with Receive Pokédex still open. */
    await page.getByRole("button", { name: /^Boulder Badge(?!,)/ }).click();
    await expect(
      page.getByText("Recording it also records the one before it."),
    ).toBeVisible();
    /*
     * Undo waits for the record's save itself, so tap it while its toast
     * shows, then wait for both saves: the record and its Undo.
     */
    const saved = waitForAction(page, 2);
    /* Not your next step: a quiet button that asks before it records two. */
    await page.getByRole("button", { name: "Record Boulder Badge" }).click();
    const asks = page.getByRole("alertdialog", {
      name: "Record 2 milestones?",
    });
    await expect(asks).toContainText(
      "Boulder Badge and the one before it will be recorded.",
    );
    await expectAccessible(page);
    await asks.getByRole("button", { name: "Cancel" }).click();
    await expect(asks).toBeHidden();
    await expect(page.getByText("1 of 19 milestones")).toBeVisible();
    await page.getByRole("button", { name: "Record Boulder Badge" }).click();
    await confirmRecording(page);
    await expect(
      page.getByText("Boulder Badge and the one before it recorded, 3 of 19"),
    ).toBeVisible();
    await expect(page.getByText("3 of 19 milestones")).toBeVisible();

    await page.getByRole("button", { name: "Undo" }).click();
    await saved;
    await expect(
      page.getByText(
        "Boulder Badge and the one before it are no longer recorded",
      ),
    ).toBeVisible(forTheAnswer);
    await page.reload();
    await expect(page.getByText("1 of 19 milestones")).toBeVisible();
  });

  test("clears the ones after it, and a confirm closes without an answer", async ({
    page,
  }) => {
    /* Wait for the page to finish loading, so the first tap is heard. */
    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: /^Boulder Badge(?!,)/ }).click();
    const saved = waitForAction(page);
    await page.getByRole("button", { name: "Record Boulder Badge" }).click();
    await confirmRecording(page);
    await saved;
    await page.reload();
    await expect(page.getByText("3 of 19 milestones")).toBeVisible();
    await showRecorded(page);

    const openConfirm = async () => {
      await page.getByRole("button", { name: /^Receive Pokédex/ }).click();
      await page.getByRole("button", { name: "Edit" }).click();
      await page.getByRole("menuitem", { name: "Mark incomplete" }).click();
      return page.getByRole("alertdialog", {
        name: "Mark milestone incomplete",
      });
    };

    /* The corner button and a tap outside both mean "no". */
    let confirm = await openConfirm();
    await confirm.getByRole("button", { name: "Close" }).click();
    await expect(confirm).toBeHidden();
    confirm = await openConfirm();
    await page.mouse.click(4, 4);
    await expect(confirm).toBeHidden();

    confirm = await openConfirm();
    await expect(
      confirm.getByRole("checkbox", { name: "Also clear the one after it" }),
    ).toBeChecked();
    await expectAccessible(page);
    const cleared = waitForAction(page);
    await confirm.getByRole("button", { name: "Mark incomplete" }).click();
    await cleared;
    await expect(page.getByText("1 of 19 milestones")).toBeVisible(
      forTheAnswer,
    );
    await page.reload();
    await expect(page.getByText("1 of 19 milestones")).toBeVisible();
  });

  test("opens the list at your next step, with what you've recorded rolled up above it @phone", async ({
    page,
  }, testInfo) => {
    const phone = testInfo.project.name === "phone";

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const route = page.getByRole("region", { name: "Main game route" });
    const mainStory = route.getByRole("region", { name: "Main Story" });
    const pokedex = route.getByRole("button", { name: /^Receive Pokédex/ });
    const rolledUp = mainStory.locator("li[inert]");

    await pokedex.click();
    const panel = storyDetail(page, "Receive Pokédex");
    const record = panel.getByRole("group", { name: "Record Receive Pokédex" });

    if (!phone) {
      /* Beside the route, Record stands in the panel's head, level with the name. */
      const [groupBox, titleBox] = await Promise.all([
        record.boundingBox(),
        panel.getByRole("heading", { name: "Receive Pokédex" }).boundingBox(),
      ]);
      expect(
        Math.abs(
          groupBox!.y +
            groupBox!.height / 2 -
            (titleBox!.y + titleBox!.height / 2),
        ),
      ).toBeLessThan(4);
    }

    const saved = waitForAction(page);
    await record
      .getByRole("button", { name: "Record Receive Pokédex" })
      .click();
    await saved;

    /* On a phone, recording closes the sheet. */
    if (phone) {
      await expect(panel).toBeHidden();
    }

    /* What you record on this visit stays where it is. */
    await expect(pokedex).toBeVisible();
    await expect(mainStory.getByText(/^2 of \d+$/)).toBeVisible();

    /* Come back, and it is rolled up with the rest behind you: there, but not to be pressed. */
    await page.reload();
    const roll = mainStory.getByRole("button", { name: "2 recorded" });
    const next = route.getByRole("button", { name: /^Boulder Badge(?!,)/ });

    await expect(roll).toHaveAttribute("aria-expanded", "false", forTheAnswer);
    await expect(rolledUp).not.toHaveCount(0);
    expect(await pokedex.evaluate((stop) => stop.closest("li")?.inert)).toBe(
      true,
    );
    /* The first row to press is one still to do. */
    await expect(
      mainStory.locator("li:not([inert])").first(),
    ).not.toContainText(/Receive Pokédex|Choose Starter/);
    await expect(next).toBeVisible();
    await expectAccessible(page);

    /* The button unrolls them down from itself, and the page stays where it is. */
    const before = await roll.boundingBox();

    await roll.click();
    await expect(roll).toHaveAttribute("aria-expanded", "true");
    await expect(rolledUp).toHaveCount(0);
    await expect(pokedex).toBeVisible();
    expect((await roll.boundingBox())!.y).toBeCloseTo(before!.y, 0);
    await expectAccessible(page);

    /* And rolls them back. */
    await roll.click();
    await expect(roll).toHaveAttribute("aria-expanded", "false");
    await expect(rolledUp).not.toHaveCount(0);
  });

  test("keeps the stamp card a small row beside the Story's head", async ({
    page,
  }) => {
    /* Red's nine stamps at 1280, and Ultra Sun's thirteen at 1024, where they scroll. */
    const ultraSunId = await startPlay(page, {
      game: "Pokémon Ultra Sun, 2017",
      name: uniquePlayName("Stamp row"),
      partner: null,
    });

    for (const [id, width] of [
      [playId, 1280],
      [ultraSunId, 1024],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/app/plays/play/progress/story?id=${id}`, {
        waitUntil: "networkidle",
      });
      const stamps = page.getByRole("region", { name: /^Stamp card/ });
      const head = page.getByRole("heading", { exact: true, name: "Story" });

      await expect(stamps).toBeVisible();
      const stampsBox = await stamps.boundingBox();
      const headBox = await head.boundingBox();
      if (!stampsBox || !headBox) throw new Error("No stamp card or head.");

      /* One small line, after the title on the same line, not a band of its own. */
      expect(stampsBox.height).toBeLessThanOrEqual(64);
      expect(stampsBox.x).toBeGreaterThan(headBox.x + headBox.width);
      expect(stampsBox.y).toBeLessThan(headBox.y + headBox.height);
      expect(stampsBox.y + stampsBox.height).toBeGreaterThan(headBox.y);
    }
  });

  test("opens a milestone from its stamp", async ({ page }) => {
    /* Wait for the page to finish loading, so the first tap is heard. */
    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: /^Thunder Badge.*Open it/ }).click();
    await expect(storyDetail(page, "Thunder Badge")).toBeVisible();
  });

  test("shows the places on the way, with their battles and Pokémon", async ({
    page,
  }) => {
    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const route = page.getByRole("region", { name: "Main game route" });

    /* Each place between Receive Pokédex and Boulder Badge is its own stop. */
    for (const place of ["Route 22", "Route 2", "Viridian Forest"]) {
      await expect(
        route
          .getByRole("button", { name: new RegExp(`^${place}( |$)`) })
          .first(),
      ).toBeVisible();
    }
    /* A milestone stands for its own town. */
    await expect(
      route.getByRole("button", { name: /^Boulder Badge Pewter Gym/ }),
    ).toBeVisible();

    /*
     * The rival's first fight sits on Route 22, not under Boulder Badge; the
     * route comes back to Route 22 for the fight before the League.
     */
    const route22 = route.getByRole("button", {
      name: /^Route 22 1 battle\b/,
    });
    await expect(route22).toHaveCount(2);
    /*
     * Its marks (VS, gift, trade) sit on the middle of their numbers, and
     * the numbers on the place name's line (#552).
     */
    expect(await findOffCentreIcons(route)).toEqual([]);
    const [placeName, ...counts] = await measureBaselines(route22.first());

    for (const count of counts) {
      expect(
        Math.abs(count.baseline - placeName!.baseline),
        `"${count.text}" on the line of "${placeName!.text}"`,
      ).toBeLessThanOrEqual(0.5);
    }
    /* Only the chapter you're in starts open; the Post Game opens from its head. */
    const postGame = route.getByRole("button", {
      exact: true,
      name: "Post Game",
    });
    await expect(postGame).toHaveAttribute("aria-expanded", "false");
    await postGame.click();
    await expect(postGame).toHaveAttribute("aria-expanded", "true");
    await expect(route.getByRole("button", { name: /^Mewtwo/ })).toBeVisible();
    /* The chapter you're in folds too. */
    const mainStory = route.getByRole("button", {
      exact: true,
      name: "Main Story",
    });
    await mainStory.click();
    await expect(route.getByRole("button", { name: /^Route 2\b/ })).toHaveCount(
      0,
    );
    /* Folded, a bar says how far along it is. */
    await expect(
      route.getByRole("progressbar", { name: "Main Story progress" }),
    ).toBeVisible();
    await mainStory.click();
    await route22.first().click();
    const routeDetail = storyDetail(page, "Route 22");
    await expect(routeDetail).toContainText(
      "Blue walks up and battles you, with no way to refuse.",
    );
    await expect(
      routeDetail.getByRole("button", { name: /^Blue/ }),
    ).toBeVisible();
    expect(await findOffCentreIcons(routeDetail)).toEqual([]);
    /* Its Pokémon, each once as a small picture in one line, by way a sheet away. */
    await expect(routeDetail.getByRole("img", { name: "Spearow" })).toBeVisible(
      forTheAnswer,
    );
    await expect(routeDetail.getByRole("img", { name: "Spearow" })).toHaveCount(
      1,
    );
    await routeDetail.getByRole("button", { name: "See details" }).click();
    const details = page.getByRole("dialog", { name: "Pokémon at Route 22" });
    /* A part per way, each with what bites there: Magikarp on the Old Rod, Poliwag on the Good Rod. */
    await expect(
      details
        .getByRole("region", { name: "Old Rod" })
        .getByRole("listitem")
        .filter({ hasText: "Magikarp" }),
    ).toBeVisible();
    await expect(
      details
        .getByRole("region", { name: "Good Rod" })
        .getByRole("listitem")
        .filter({ hasText: "Poliwag" }),
    ).toBeVisible();
    await expect(details.getByText(/rod not recorded/)).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(details).toBeHidden();
    await expectAccessible(page);

    await route
      .getByRole("button", { name: /^Boulder Badge Pewter Gym/ })
      .click();
    const badge = storyDetail(page, "Boulder Badge");
    await expect(badge.getByRole("button", { name: /^Brock/ })).toBeVisible();
    await expect(badge.getByRole("button", { name: /^Blue/ })).toHaveCount(0);
  });

  test("keeps the side panel in place while a battle's sheet is open", async ({
    page,
  }) => {
    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page
      .getByRole("region", { name: "Main game route" })
      .getByRole("button", { name: /^Boulder Badge Pewter Gym/ })
      .click();
    const badge = storyDetail(page, "Boulder Badge");

    await expect(badge.getByRole("button", { name: /^Brock/ })).toBeVisible();
    /* Down the route, the panel stays at the top of the screen. */
    await page.mouse.wheel(0, 1200);
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(400);
    /* Under the open sheet the panel is hidden from the roles, so it is found by its part. */
    const panel = page.locator('[data-slot="list-with-panel-panel"]');
    const before = await panel.boundingBox();

    await badge.getByRole("button", { name: /^Brock/ }).click();
    await expect(page.getByRole("dialog", { name: "Brock" })).toBeVisible();
    expect((await panel.boundingBox())?.y).toBe(before?.y);
  });

  test("lists only the Play's own game's Pokémon at a place @phone", async ({
    page,
  }, testInfo) => {
    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });

    /* A phone folds the places with nothing to do there until its options show them. */
    if (testInfo.project.name === "phone") {
      await showEveryPlace(page);
    }

    await page
      .getByRole("button", { name: /^Route 24\b/ })
      .first()
      .click();
    const detail = storyDetail(page, "Route 24");

    /* A Red Play: Weedle and Oddish, never Blue's Caterpie or Bellsprout. */
    /* The first open loads its Pokémon. */
    await expect(
      detail
        .getByText(/Weedle/)
        .or(detail.getByRole("img", { name: "Weedle" }))
        .first(),
    ).toBeVisible(forTheAnswer);
    await expect(detail.getByRole("img", { name: "Caterpie" })).toHaveCount(0);
    await expect(detail.getByText("Caterpie")).toHaveCount(0);

    /* On a phone it's a sheet, and Escape closes it. */
    if (testInfo.project.name === "phone") {
      await page.keyboard.press("Escape");
      await expect(detail).toBeHidden();
    }
  });

  test("marks a Pokémon caught in the Pokédex @phone", async ({ page }) => {
    /* Wait for the page to finish loading, so the first tap is heard. */
    await page.goto(`/app/plays/play/progress/pokedex?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await expect(page.getByText("0% complete, 0 of 151")).toBeVisible();
    await expectAccessible(page);

    /* The mark shows at once; wait for its save before reloading. */
    const saved = waitForAction(page);
    await page.getByRole("button", { name: "Mark Pidgey as Caught" }).click();
    await expect(page.getByText("1% complete, 1 of 151")).toBeVisible();
    await saved;

    await page.reload();
    await expect(page.getByText("1% complete, 1 of 151")).toBeVisible();

    const { close, filters } = await openFilters(page);
    await filters.getByRole("button", { name: "Caught 1" }).click();
    await close();
    await expect(page.getByText("Showing 1 of 151 Pokémon")).toBeVisible();
  });

  test("brings an unmarked Pokémon back with Undo, caught on the day it was @phone", async ({
    page,
  }) => {
    /* Past its first steps, Overview draws the Pokédex card. */
    await recordShownObjective(page);
    await page.goto(`/app/plays/play/progress/pokedex?id=${playId}`, {
      waitUntil: "networkidle",
    });

    /* Two catches, Pidgey first. Marking says nothing. */
    for (const name of ["Pidgey", "Rattata"]) {
      const caught = waitForAction(page);

      await page
        .getByRole("button", { name: `Mark ${name} as Caught` })
        .click();
      await caught;
    }

    await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);

    /*
     * A second tap takes the mark away and says so, with the way back. Undo
     * waits for that save itself, so wait for both: the tap and its Undo.
     */
    const broughtBack = waitForAction(page, 2);

    await page
      .getByRole("button", { name: "Clear recorded progress for Pidgey" })
      .click();
    await expect(page.getByText("Pidgey unmarked")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Mark Pidgey as Caught" }),
    ).toBeVisible();

    /*
     * Undo ends the toast, as far from its end as from its top and bottom,
     * also on a phone, where the toast is wider than its words.
     */
    await expect
      .poll(async () => {
        const undo = await measureToastButton(page);

        return Math.max(
          Math.abs(undo.fromEnd - undo.fromTop),
          Math.abs(undo.fromEnd - undo.fromBottom),
        );
      })
      .toBeLessThanOrEqual(0.5);
    await page.getByRole("button", { name: "Undo" }).click();
    await broughtBack;
    await expect(
      page.getByRole("button", { name: "Clear recorded progress for Pidgey" }),
    ).toHaveAttribute("aria-pressed", "true");

    /* It kept the day it was caught: Rattata is still the latest catch. */
    await page.goto(`/app/plays/play?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const latest = page
      .getByRole("region", { name: "Pokédex" })
      .getByRole("img");

    await expect(latest).toHaveCount(2, forTheAnswer);
    await expect(latest.first()).toHaveAccessibleName("Rattata");
    await expect(latest.last()).toHaveAccessibleName("Pidgey");
  });

  test("places an entry's number and mark alike, caught, seen or missing @phone", async ({
    page,
  }) => {
    await page.goto(`/app/plays/play/progress/pokedex?id=${playId}`, {
      waitUntil: "networkidle",
    });

    /* Bulbasaur caught, Ivysaur seen, Venusaur missing. */
    let saved = waitForAction(page);

    await page
      .getByRole("button", { name: "Mark Bulbasaur as Caught" })
      .click();
    await saved;
    await pickMarkingMode(page, "Seen");
    saved = waitForAction(page);
    await page.getByRole("button", { name: "Mark Ivysaur as Seen" }).click();
    await saved;
    await page.mouse.move(0, 0);

    const cardOf = (name: string) =>
      page
        .locator("article")
        .filter({ has: page.getByText(name, { exact: true }) })
        .first();
    const [caught, seen, missing] = await Promise.all(
      ["Bulbasaur", "Ivysaur", "Venusaur"].map((name) =>
        measureCollectorTopLine(cardOf(name)),
      ),
    );

    /* One card, three states: the same size, the number in the same place. */
    for (const state of [caught!, seen!]) {
      /* Three across shares out a fraction of a pixel unevenly. */
      expect(state.card.width).toBeCloseTo(missing!.card.width, 1);
      expect(state.card.height).toBeCloseTo(missing!.card.height, 1);
      expect(state.number).toEqual(missing!.number);
    }

    expect(missing!.mark).toBeNull();

    for (const { mark, number } of [caught!, seen!]) {
      /* The mark is as far in from its side as the number is from its own. */
      expect(Math.abs(mark!.fromPanelSide - number.fromPanelSide)).toBeLessThan(
        0.5,
      );
      /* And they share one line: the mark's middle is the digits' middle. */
      expect(Math.abs(mark!.middle - number.middle)).toBeLessThan(0.5);
      /* A round mark in a round corner shares the corner's centre. */
      expect(mark!.fromCornerCentre).toBeLessThan(0.5);
    }
  });

  test("keeps what a tap marks outside Filters on a tablet", async ({
    isMobile,
    page,
  }) => {
    test.skip(isMobile, "A phone's pinned bar is the search and Filters.");

    await page.setViewportSize({ height: 800, width: 1024 });
    await page.goto(`/app/plays/play/progress/pokedex?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await openSearchBar(page);

    /* On the line beside the search, and only there. */
    await expect(
      page.getByRole("group", { name: "Marking mode" }).filter({
        visible: true,
      }),
    ).toHaveCount(1);
    const { close, filters } = await openFilters(page);

    await expect(
      filters.getByRole("group", { name: "Marking mode" }),
    ).toHaveCount(0);
    await close();

    /* It still sets what a tap marks. */
    await pickMarkingMode(page, "Seen");
    const saved = waitForAction(page);

    await page.getByRole("button", { name: "Mark Pidgey as Seen" }).click();
    await saved;
  });

  test("marks and unmarks a whole range, each with Undo @phone", async ({
    page,
    isMobile,
  }) => {
    await page.goto(`/app/plays/play/progress/pokedex?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const range = page.getByRole("region", { name: "001 – 060" });
    const more = range.getByRole("button", { name: "More for 001 – 060" });
    const markAll = async () => {
      /* A phone keeps Mark all behind More, the computer beside it. */
      if (isMobile) {
        await more.click();

        /* Words alone, both starting on one line: no icon repeats them. */
        const items = page.getByRole("menuitem");

        await expect(items).toHaveText(["Mark all caught", "Unmark all"]);
        await expect(items.locator("svg")).toHaveCount(0);
        const starts = await items.evaluateAll((elements) =>
          elements.map((element) => {
            const words = document.createRange();

            words.selectNodeContents(element);
            return words.getBoundingClientRect().left;
          }),
        );

        expect(Math.abs(starts[0] - starts[1])).toBeLessThan(0.5);
        await page.getByRole("menuitem", { name: "Mark all caught" }).click();
      } else {
        await range.getByRole("button", { name: /^Mark all caught/ }).click();
      }
    };

    let saved = waitForAction(page);

    await page.getByRole("button", { name: "Mark Pidgey as Caught" }).click();
    await saved;
    await expect(range).toContainText("1 caught");

    /* Mark all says how many it marked, and Undo leaves the one you had. */
    saved = waitForAction(page, 2);
    await markAll();
    await expect(page.getByText("59 marked caught in 001 – 060")).toBeVisible();
    await expect(range).toContainText("60 caught");
    await page.getByRole("button", { name: "Undo" }).click();
    await saved;
    await expect(range).toContainText("1 caught");
    await expect(
      page.getByRole("button", { name: "Clear recorded progress for Pidgey" }),
    ).toHaveAttribute("aria-pressed", "true");

    /* Unmark all is never beside Mark all: it waits behind More. */
    await expect(
      range.getByRole("button", { name: /^Unmark all/ }),
    ).toHaveCount(0);
    saved = waitForAction(page, 2);
    await more.click();
    await page.getByRole("menuitem", { name: "Unmark all" }).click();
    await expect(page.getByText("1 unmarked in 001 – 060")).toBeVisible();
    await expect(range).toContainText("0 caught");
    await page.getByRole("button", { name: "Undo" }).click();
    await saved;
    await expect(range).toContainText("1 caught");

    await page.reload();
    await expect(
      page.getByRole("button", { name: "Clear recorded progress for Pidgey" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
