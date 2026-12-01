import { expect, type Page, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";

/* Records the objective Overview shows and waits for the next one's words. */
const recordShownObjective = async (page: Page) => {
  const record = page.getByRole("button", { name: /^Record/ });
  const label = await record.innerText();
  const saved = waitForAction(page);

  await record.click();
  await saved;
  await expect(record).not.toHaveText(label, forTheAnswer);
};

test.describe("Overview", () => {
  test("records a gym from the journey card and stamps its badge @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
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

    await expect(
      journey.getByText(/^Next objective · Milestone \d+ of \d+$/),
    ).toBeVisible(forTheAnswer);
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

    /* A stamp opens its milestone in Story. */
    await page
      .getByRole("list", { name: "Stamps" })
      .getByRole("button", { name: /^Boulder Badge.*Open it$/ })
      .click();
    await page.waitForURL(
      new RegExp(`/progress/story\\?id=${playId}&record=\\d+`),
    );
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
});

test("a milestone cleared in Story records again from Overview", async ({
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

  /* To Story and back inside the app, so the Play stays open. */
  await stamps.getByRole("button", { name: /^Boulder Badge/ }).click();
  await page.waitForURL(/\/progress\/story\?/);
  /* The stamp opens Boulder Badge in Story: clear it there. */
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByRole("menuitem", { name: "Mark incomplete" }).click();
  const cleared = waitForAction(page);
  await page
    .getByRole("alertdialog", { name: "Mark milestone incomplete" })
    .getByRole("button", { name: "Mark incomplete" })
    .click();
  await cleared;
  await page.goBack();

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

    /* A brand-new Play still opens on its partner and first steps. */
    await expect(page.getByText("Bulbasaur is your partner")).toBeVisible();
    await recordShownObjective(page);

    const journey = page.getByRole("region", { name: "Boulder Badge" });
    const team = page.getByRole("region", { name: "Your team" });
    const stamps = page.getByRole("region", { name: /^Stamp card/ });

    await expect(journey).toBeVisible(forTheAnswer);
    /* The team is one row of small Pokémon, each opening that Pokémon. */
    await expect(team.getByRole("link", { name: /^Bulbasaur/ })).toBeVisible();

    const end = await firstScreenEnd(page);

    for (const part of [
      journey.getByRole("button", { name: "Record Boulder Badge" }),
      team,
      stamps,
    ]) {
      const box = (await part.boundingBox())!;

      expect(box.y + box.height).toBeLessThanOrEqual(end);
    }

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
      .filter({ hasText: "Receive Pokédex recorded · 2 of 19" });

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

  test("the + sends a partner still to choose to Story's form @phone", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("No partner"),
      partner: null,
    });
    await page.getByRole("button", { name: "Add to this Play" }).click();

    /* A choice is never recorded without its pick. */
    const record = page.getByRole("menuitem", { name: /^Record / });

    await expect(record).toHaveAttribute(
      "href",
      /\/progress\/story\?id=.+&record=\d+/,
    );
    await record.click();
    await page.waitForURL(/\/progress\/story\?/);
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
