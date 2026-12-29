import { expect, type Page, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import {
  recordShownObjective,
  startPlay,
  uniquePlayName,
} from "../support/plays";
import { confirmRecording, pickStoryList } from "../support/story";

test.describe("Overview", () => {
  test("records a gym from the journey card and stamps its badge @phone", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Journey run"),
      partner: "Bulbasaur",
    });
    const journey = page.getByRole("region", { name: "Boulder Badge" });

    /* Record what comes before the first gym, one objective at a time. */
    for (let step = 0; step < 5 && !(await journey.isVisible()); step += 1) {
      await recordShownObjective(page);
    }

    /* The journey card: the objective once, its stamp card under it. */
    const stamps = page.getByRole("region", { name: /^Stamp card/ });

    /* Its chapter and how far through it, as Story heads it: the card says it is next. */
    await expect(journey.getByText(/^Main Story \d+ of \d+$/)).toBeVisible(
      forTheAnswer,
    );
    await expect(stamps).toContainText(/0 of \d+/);
    await expect(page.getByText(/of \d+ milestones/)).toHaveCount(0);
    await expectAccessible(page);

    const saved = waitForAction(page);
    await journey
      .getByRole("button", { name: /^Record Boulder Badge/ })
      .click();
    await saved;

    /* The badge lands in the card, and the words hand over to the next one. */
    await expect(stamps).toContainText(/1 of \d+/, forTheAnswer);
    await expect(journey).toHaveCount(0, forTheAnswer);

    const overview = page.url();
    const stamp = page
      .getByRole("list", { name: "Stamps" })
      .getByRole("button", { name: /^Boulder Badge.*Open it$/ });

    await stamp.click();

    /* Its sheet opens over Overview, and closing it stays there. */
    const sheet = page.getByRole("dialog", { name: "Boulder Badge" });

    await expect(sheet).toBeVisible(forTheAnswer);
    await expect(sheet.getByRole("button", { name: "Edit" })).toBeVisible();
    expect(page.url()).toBe(overview);
    await sheet.getByRole("button", { name: "Close" }).click();
    await expect(sheet).toHaveCount(0);
    await expect(stamp).toBeFocused();
    expect(page.url()).toBe(overview);
  });

  test("a Pokémon and the open slot open over Overview @phone", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("In place"),
      partner: "Bulbasaur",
    });
    const overview = page.url();
    const team = page.getByRole("region", { name: "Your team" });
    const card = team.getByRole("button", { name: /^Bulbasaur/ });

    /* The Roster's own sheet for it, and closing it goes back to its card. */
    await card.click();
    const sheet = page.getByRole("dialog", { name: "Bulbasaur" });

    await expect(sheet).toBeVisible(forTheAnswer);
    await expect(sheet.getByText("Team slot 1")).toBeVisible();
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);
    await expect(card).toBeFocused();

    /* The open slot adds one here, and the focus goes to it. */
    await team.getByRole("button", { name: "Add Pokémon" }).click();
    const picker = page.getByRole("dialog", { name: "Which Pokémon?" });

    await picker
      .getByRole("searchbox", { name: "Search Pokémon" })
      .fill("pidgey");
    await picker.getByRole("button", { name: /^Pidgey,/ }).click();
    const details = page.getByRole("dialog", { name: "Pidgey" });
    const added = waitForAction(page);

    await details.getByRole("button", { name: "Add Pidgey" }).click();
    await added;
    await expect(details).toHaveCount(0, forTheAnswer);
    await expect(team.getByRole("button", { name: /^Pidgey/ })).toBeFocused(
      forTheAnswer,
    );
    expect(page.url()).toBe(overview);
  });

  test("says where the next objective stands in Story's own words @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Chapter run"),
      partner: "Bulbasaur",
    });

    await recordShownObjective(page);

    const eyebrow = page.getByText(/^Main Story \d+ of \d+$/);

    await expect(eyebrow).toBeVisible(forTheAnswer);

    const [, chapter, count] = (await eyebrow.textContent())!.match(
      /^(.+) (\d+ of \d+)$/,
    )!;

    /* Story's list heads that chapter with the same name and the same count. */
    await pickStoryList(page);
    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await expect(
      page
        .getByRole("region", { name: chapter, exact: true })
        .getByRole("heading", { name: chapter, exact: true })
        .locator("xpath=following-sibling::span"),
    ).toHaveText(count, forTheAnswer);
  });

  test("shows the Pokédex beside Latest moments, with what was caught last @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Pokédex run"),
      partner: "Bulbasaur",
    });

    /* Past its first steps, Overview draws the Pokédex card. */
    await recordShownObjective(page);
    await page.goto(`/app/plays/play/progress/pokedex?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const saved = waitForAction(page);
    await page.getByRole("button", { name: "Mark Pidgey as Caught" }).click();
    await saved;
    await page.goto(`/app/plays/play?id=${playId}`, {
      waitUntil: "networkidle",
    });

    const pokedex = page.getByRole("region", { name: "Pokédex" });

    await expect(pokedex.getByText(/of \d+ caught/)).toBeVisible(forTheAnswer);
    await expect(pokedex.getByRole("img", { name: "Pidgey" })).toBeVisible();
    await expectAccessible(page);
  });

  test("Latest moments ends on the Pokédex card's line, showing only whole moments", async ({
    page,
  }) => {
    await page.setViewportSize({ height: 900, width: 1280 });
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Moments fit run"),
      partner: "Bulbasaur",
    });

    /* More moments than fit beside the card (the third asks for a fossil). */
    for (let step = 0; step < 2; step += 1) {
      await recordShownObjective(page);
    }
    await page.goto(`/app/plays/play?id=${playId}`, {
      waitUntil: "networkidle",
    });

    const moments = page.getByRole("region", { name: "Latest moments" });

    await expect(moments.getByRole("listitem").first()).toBeVisible(
      forTheAnswer,
    );

    const measured = await page.evaluate(() => {
      const section = [...document.querySelectorAll("section")].find(
        (element) =>
          element.querySelector("h2, h3")?.textContent?.trim() ===
          "Latest moments",
      );
      const pokedexCard =
        section?.parentElement?.children[1]?.querySelector("[data-slot=card]");
      const items = [...(section?.querySelectorAll("li") ?? [])];
      const shown = items.filter(
        (item) => getComputedStyle(item).visibility === "visible",
      );
      const boxes = shown.map((item) => item.getBoundingClientRect());
      const main = document.querySelector("main")?.getBoundingClientRect();

      return {
        cardBottom: pokedexCard?.getBoundingClientRect().bottom ?? 0,
        gaps: boxes.slice(1).map((box, index) => box.top - boxes[index].bottom),
        heights: boxes.map((box) => box.height),
        hidden: items.length - shown.length,
        lastBottom: boxes.at(-1)?.bottom ?? 0,
        pageLonger:
          document.documentElement.scrollHeight -
          ((main?.bottom ?? 0) + window.scrollY),
      };
    });

    /* Some are left out, and the ones shown keep their own height. */
    expect(measured.hidden).toBeGreaterThan(0);
    expect(measured.heights.every((height) => height < 140)).toBe(true);
    /* Never past the card's line; level with it unless the gaps hit 28px. */
    expect(measured.lastBottom).toBeLessThanOrEqual(measured.cardBottom + 1);
    if (measured.gaps.every((gap) => gap < 27.5)) {
      expect(
        Math.abs(measured.lastBottom - measured.cardBottom),
      ).toBeLessThanOrEqual(1);
    }
    /* Each gap is between 8px and 28px. */
    for (const gap of measured.gaps) {
      expect(gap).toBeGreaterThanOrEqual(7.5);
      expect(gap).toBeLessThanOrEqual(28.5);
    }
    /* The moments left out never make the page longer. */
    expect(measured.pageLonger).toBeLessThanOrEqual(1);
  });
});

test("a milestone cleared from its stamp records again from Overview", async ({
  page,
}) => {
  await startPlay(page, {
    game: "Pokémon Red, 1996",
    name: uniquePlayName("Cleared run"),
    partner: "Bulbasaur",
  });
  await recordShownObjective(page);

  const badge = page.getByRole("region", { name: "Boulder Badge" });
  const stamps = page.getByRole("region", { name: /^Stamp card/ });
  const recorded = waitForAction(page);

  await badge.getByRole("button", { name: "Record Boulder Badge" }).click();
  await recorded;
  await expect(stamps).toContainText(/1 of \d+/, forTheAnswer);

  /* The stamp opens Boulder Badge over Overview: clear it there. */
  const overview = page.url();

  await stamps.getByRole("button", { name: /^Boulder Badge/ }).click();
  await page
    .getByRole("dialog", { name: "Boulder Badge" })
    .getByRole("button", { name: "Edit" })
    .click();
  await page.getByRole("menuitem", { name: "Mark incomplete" }).click();
  const cleared = waitForAction(page);
  await page
    .getByRole("alertdialog", { name: "Mark milestone incomplete" })
    .getByRole("button", { name: "Mark incomplete" })
    .click();
  await cleared;
  expect(page.url()).toBe(overview);

  /* It is the next objective again, unstamped, and Record still records. */
  await expect(badge).toBeVisible(forTheAnswer);
  await expect(stamps).toContainText(/0 of \d+/);
  const saved = waitForAction(page);
  await badge.getByRole("button", { name: "Record Boulder Badge" }).click();
  await saved;
  await expect(stamps).toContainText(/1 of \d+/, forTheAnswer);
});

/*
 * Phones (below 768px): Overview opens on what you do next, and the red +
 * does its four things right where you are. Measured at 390 x 664, an
 * iPhone in Safari with its bars showing.
 */
test.describe("Overview on a phone", () => {
  test.skip(
    ({ viewport }) => (viewport?.width ?? 0) >= 768,
    "The phone's layout: below 768px.",
  );
  test.use({ viewport: { height: 664, width: 390 } });

  const startPhonePlay = (page: Page) =>
    startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone run"),
      partner: "Bulbasaur",
    });

  /* Where the Play's bottom bar starts: the first screen ends there. */
  const firstScreenEnd = async (page: Page) =>
    (await page
      .getByRole("navigation", { name: "Play sections" })
      .boundingBox())!.y;

  test("opens on Record, the team and the stamp card @phone", async ({
    page,
  }) => {
    await startPhonePlay(page);

    /*
     * A new Play opens on the same Overview, with Start here between the
     * objective and the team until its steps are done or it is closed.
     */
    await recordShownObjective(page);
    await page.getByRole("button", { name: "Hide Start here" }).click();

    const journey = page.getByRole("region", { name: "Boulder Badge" });
    const team = page.getByRole("region", { name: "Your team" });
    const stamps = page.getByRole("region", { name: /^Stamp card/ });

    await expect(journey).toBeVisible(forTheAnswer);
    /* The team is one row of small Pokémon, each opening that Pokémon. */
    await expect(
      team.getByRole("button", { name: /^Bulbasaur/ }),
    ).toBeVisible();

    const end = await firstScreenEnd(page);

    for (const part of [
      journey.getByRole("button", { name: "Record Boulder Badge" }),
      team,
      stamps,
    ]) {
      const box = (await part.boundingBox())!;

      expect(box.y + box.height).toBeLessThanOrEqual(end);
    }

    /*
     * The title right above names the milestone, so the button shows one
     * word. Its name for a screen reader stays whole.
     */
    const record = journey.getByRole("button", {
      name: "Record Boulder Badge",
    });

    await expect(record.getByText("Record", { exact: true })).toBeVisible();
    expect(
      (await record
        .getByText("Record Boulder Badge", { exact: true })
        .boundingBox())!.width,
    ).toBeLessThanOrEqual(1);
    /* What it asks is two lines at most, as on the computer. */
    expect(
      await journey
        .locator("p", { has: page.locator(".line-clamp-2") })
        .evaluate((where) => {
          const words = where.querySelector(".line-clamp-2")!;

          return Math.round(
            words.getBoundingClientRect().height /
              parseFloat(getComputedStyle(words).lineHeight),
          );
        }),
    ).toBeLessThanOrEqual(2);

    /* Each stamp is a whole tap. */
    const stamp = (await stamps
      .getByRole("button", { name: /^Boulder Badge/ })
      .boundingBox())!;

    expect(stamp.height).toBeGreaterThanOrEqual(44);
    expect(stamp.width).toBeGreaterThanOrEqual(44);
    await expectAccessible(page);

    /* Still a whole tap on a narrow phone. */
    await page.setViewportSize({ height: 664, width: 360 });
    const narrow = (await stamps
      .getByRole("button", { name: /^Boulder Badge/ })
      .boundingBox())!;

    expect(narrow.width).toBeGreaterThanOrEqual(44);
  });

  test("a stamp opens its badge over Overview, where it can be cleared @phone", async ({
    page,
  }) => {
    await startPhonePlay(page);
    await recordShownObjective(page);

    const journey = page.getByRole("region", { name: "Boulder Badge" });
    const stamps = page.getByRole("region", { name: /^Stamp card/ });
    const stamp = stamps.getByRole("button", { name: /^Boulder Badge/ });
    const recorded = waitForAction(page);

    await journey.getByRole("button", { name: "Record Boulder Badge" }).click();
    await recorded;
    await expect(stamps).toContainText(/1 of \d+/, forTheAnswer);

    const overview = page.url();

    await stamp.click();

    /* Story's own sheet for it: where it stands, and Edit at its foot. */
    const sheet = page.getByRole("dialog", { name: "Boulder Badge" });

    await expect(sheet).toBeVisible(forTheAnswer);
    /* Read with the sheet open: the tap may have moved the page under the toast. */
    const scrolled = await page.evaluate(() => window.scrollY);

    await expect(sheet).toContainText("Main Story");
    expect(page.url()).toBe(overview);
    await expectAccessible(page);

    /* Closing it leaves you where you were, on the stamp. */
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);
    await expect(stamp).toBeFocused();
    expect(page.url()).toBe(overview);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);

    /* What Story's sheet does, it does here: clear the badge. */
    await stamp.click();
    await sheet.getByRole("button", { name: "Edit" }).click();
    await page.getByRole("menuitem", { name: "Mark incomplete" }).click();

    const cleared = waitForAction(page);

    await page
      .getByRole("dialog", { name: "Mark milestone incomplete" })
      .getByRole("button", { name: "Mark incomplete" })
      .click();
    await cleared;
    await expect(journey).toBeVisible(forTheAnswer);
    await expect(stamps).toContainText(/0 of \d+/);
    expect(page.url()).toBe(overview);
  });

  test("a badge still ahead records from its stamp's sheet, with the ones before it @phone", async ({
    page,
  }) => {
    await startPhonePlay(page);

    const stamps = page.getByRole("region", { name: /^Stamp card/ });
    const overview = page.url();

    await recordShownObjective(page);
    await expect(stamps).toContainText(/0 of \d+/, forTheAnswer);
    await stamps.getByRole("button", { name: /^Cascade Badge/ }).click();

    const sheet = page.getByRole("dialog", { name: "Cascade Badge" });
    const recorded = waitForAction(page);

    await sheet.getByRole("button", { name: "Record Cascade Badge" }).click();
    await confirmRecording(page);
    await recorded;

    /* Story's own toast and count, and both badges on the card. */
    await expect(sheet).toHaveCount(0);
    await expect(
      page.getByText(
        /^Cascade Badge and the \d+ before it recorded, \d+ of 19$/,
      ),
    ).toBeVisible();
    await expect(stamps).toContainText(/2 of \d+/, forTheAnswer);
    expect(page.url()).toBe(overview);
  });

  test("the + records the next objective, with Undo @phone", async ({
    page,
  }) => {
    await startPhonePlay(page);
    await page.getByRole("button", { name: "Add to this Play" }).click();

    const saved = waitForAction(page);

    await page
      .getByRole("menuitem", { name: /^Record Receive Pokédex/ })
      .click();
    await saved;

    /* The same moment and toast as Overview's own Record. */
    const toast = page
      .getByRole("listitem")
      .filter({ hasText: "Receive Pokédex recorded, 2 of 19" });

    await expect(toast).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Boulder Badge" }),
    ).toBeVisible(forTheAnswer);
    await expect(
      page
        .getByRole("region", { name: "Latest moments" })
        .getByText("Receive Pokédex"),
    ).toBeVisible();

    const undone = waitForAction(page);

    await toast.getByRole("button", { name: "Undo" }).click();
    await undone;
    await expect(
      page.getByText("Receive Pokédex is no longer recorded"),
    ).toBeVisible();
    await page.getByRole("button", { name: "Add to this Play" }).click();
    await expect(
      page.getByRole("menuitem", { name: /^Record Receive Pokédex/ }),
    ).toBeVisible(forTheAnswer);
  });

  test("the + marks a Pokémon caught by its name, over any page @phone", async ({
    page,
  }) => {
    const playId = await startPhonePlay(page);

    /* Over the Pokédex itself, so the page shows the mark too. */
    await page.goto(`/app/plays/play/progress/pokedex?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: "Add to this Play" }).click();
    await page.getByRole("menuitem", { name: /Mark caught or seen/ }).click();

    const sheet = page.getByRole("dialog", { name: "Mark caught or seen" });

    await expect(
      sheet.getByRole("searchbox", { name: "Search this Play's Pokédex" }),
    ).toBeFocused();
    await page.keyboard.type("pidg");
    await expect(sheet.getByRole("button", { name: /^Mark/ })).toHaveCount(3);

    const saved = waitForAction(page);

    await sheet.getByRole("button", { name: "Mark Pidgey as Caught" }).click();
    await saved;
    await expect(
      sheet.getByRole("button", { name: "Clear recorded progress for Pidgey" }),
    ).toHaveAttribute("aria-pressed", "true");
    await sheet.getByRole("button", { name: "Close" }).click();

    await expect(sheet).toHaveCount(0);
    await expect(
      page
        .getByRole("region", { name: "Pokédex entries" })
        .getByRole("button", { name: "Clear recorded progress for Pidgey" }),
    ).toBeVisible(forTheAnswer);
  });

  test("the + opens a partner still to choose in Story's form, over the page @phone", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("No partner"),
      partner: null,
    });
    const overview = page.url();
    const add = page.getByRole("button", { name: "Add to this Play" });

    /* A choice is never recorded without its pick. */
    await add.click();
    await page.getByRole("menuitem", { name: /^Record / }).click();
    const form = page.getByRole("dialog", { name: "Record Choose Starter" });

    await expect(form).toBeVisible(forTheAnswer);
    await expectAccessible(page);
    expect(page.url()).toBe(overview);
    await page.keyboard.press("Escape");
    await expect(form).toHaveCount(0);
    await expect(add).toBeFocused();
  });

  test("the + adds a Pokémon without leaving the page @phone", async ({
    page,
  }) => {
    await startPhonePlay(page);
    const address = page.url();

    await page.getByRole("button", { name: "Add to this Play" }).click();
    await page.getByRole("menuitem", { name: /Add a Pokémon/ }).click();
    await expect(
      page.getByRole("dialog", { name: "Which Pokémon?" }),
    ).toBeVisible(forTheAnswer);
    await expect(page.getByRole("menu")).toHaveCount(0);
    expect(page.url()).toBe(address);
  });
});

/*
 * Tablets (768 to 1023px): the team is one row of six small cards, so the
 * next objective under it is on the first screen. Measured at 768 x 900, an
 * upright tablet with room left for its browser's bars.
 */
test.describe("Overview on a tablet", () => {
  test.use({ viewport: { height: 900, width: 768 } });

  test("shows the team in one row with the next objective on the first screen", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Tablet run"),
      partner: "Bulbasaur",
    });
    await recordShownObjective(page);

    const journey = page.getByRole("region", { name: "Boulder Badge" });
    const team = page.getByRole("region", { name: "Your team" });

    await expect(journey).toBeVisible(forTheAnswer);
    await expect(
      team.getByRole("button", { name: /^Bulbasaur/ }),
    ).toBeVisible();

    /* Six places, all on one line and none wider than the page. */
    const places = await team.evaluate((section) =>
      [...section.lastElementChild!.children].map((place) => {
        const box = place.getBoundingClientRect();

        return { right: box.right, top: Math.round(box.top) };
      }),
    );

    expect(places).toHaveLength(6);
    expect(new Set(places.map((place) => place.top)).size).toBe(1);
    expect(Math.max(...places.map((place) => place.right))).toBeLessThanOrEqual(
      768,
    );

    /* The objective and its Record are on the first screen. */
    const record = (await journey
      .getByRole("button", { name: "Record Boulder Badge" })
      .boundingBox())!;

    expect(record.y + record.height).toBeLessThanOrEqual(900);
    /* From 768px the button says the milestone's name. */
    await expect(
      journey.getByText("Record Boulder Badge", { exact: true }),
    ).toBeVisible();
    await expectAccessible(page);
  });
});
