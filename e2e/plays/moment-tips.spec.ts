import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import {
  recordShownObjective,
  startPlay,
  uniquePlayName,
} from "../support/plays";

/*
 * A moment card shows its medallion, what happened with when beside it, and
 * the start of the text that explains it, on one line (#462, after #477).
 * What happened opens the whole text, with the tip's dots under it, on
 * hover, focus or a tap: on History, Overview and a Pokémon's own moments.
 * A card that opens its moment in History (Home) has no tip: it prints that
 * text, two lines at most, and History marks the moment it lands on.
 */
const noteTitle = "Grinding before Brock";
const noteRest = "Bring Potions and a Water type for the Rock Gym.";

/* The tip a moment card opens, wherever it is drawn. */
const momentTip = (page: Page) =>
  page.locator('[data-slot="tip-card"]').filter({ visible: true });

const startHistoryPlay = (page: Page) =>
  startPlay(page, {
    game: "Pokémon Red, 1996",
    name: uniquePlayName("Moment tips"),
    partner: "Bulbasaur",
  });

/* A note of two lines: the first is the card's, the second the tip's. */
const addNote = async (page: Page, playId: string, isMobile: boolean) => {
  await page.goto(`/app/plays/play/history?id=${playId}`, {
    waitUntil: "networkidle",
  });

  if (isMobile) {
    await page.getByRole("button", { name: "Add to this Play" }).click();
    await page.getByRole("menuitem", { name: /Add a note/ }).click();
  } else {
    await page
      .getByRole("main")
      .getByRole("button", { name: "Add a note" })
      .click();
  }

  const dialog = page.getByRole("dialog", { name: "Add a note" });

  await dialog
    .getByRole("textbox", { name: "Note" })
    .fill(`${noteTitle}\n${noteRest}`);
  const saved = waitForAction(page);

  await dialog.getByRole("button", { name: "Save note" }).click();
  await saved;
  await expect(dialog).toBeHidden();
};

const noteCard = (page: Page) =>
  page
    .getByRole("article")
    .filter({ hasText: noteTitle })
    .filter({ visible: true });

test.describe("Moment tips", () => {
  test("a card says the start of the note's text, and a tip all of it", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "The phone test taps instead.");

    const playId = await startHistoryPlay(page);

    await addNote(page, playId, false);
    const card = noteCard(page);
    const words = card.locator(".tip-words");

    await expect(card).toContainText(noteTitle);
    /* The text starts on the card, on one line cut at the card's width. */
    const line = card.locator("p.truncate");

    await expect(line).toHaveText(noteRest);
    expect(
      await line.evaluate(
        (element) =>
          element.getBoundingClientRect().height <
          2 * Number.parseFloat(getComputedStyle(element).lineHeight),
      ),
    ).toBe(true);
    /* The medallion says the kind, so no word repeats it. */
    await expect(card).not.toContainText(/^Note/);

    await words.hover();
    await expect(momentTip(page)).toContainText(noteRest);
    /* The tip never says the title again. */
    await expect(momentTip(page)).not.toContainText(noteTitle);
    await expectAccessible(page);

    await page.mouse.move(0, 0);
    await expect(momentTip(page)).toBeHidden();

    /* By keyboard: Enter opens it, Escape closes it back on the words. */
    await words.focus();
    await page.keyboard.press("Enter");
    await expect(momentTip(page)).toContainText(noteRest);
    await page.keyboard.press("Escape");
    await expect(momentTip(page)).toBeHidden();
    await expect(words).toBeFocused();
  });

  test("Latest moments says the text's start, and the tip all of it", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "The phone test taps instead.");

    await startHistoryPlay(page);
    await recordShownObjective(page);

    const latest = page
      .getByRole("region", { name: "Latest moments" })
      .getByRole("article")
      .first();

    await expect(latest).toBeVisible(forTheAnswer);
    /* The card says only the day, the date's own tag the time. */
    await expect(latest).not.toContainText(/\d:\d{2}/);
    const line = latest.locator("p.truncate");

    await expect(line).not.toHaveText("");
    await latest.locator(".tip-words").hover();
    const words = momentTip(page).locator('[data-slot="tip-scroll"]');

    /* The tip holds the whole text the card's one line starts. */
    await expect(words).toHaveText(await line.innerText());
  });

  test("a milestone says what you did, and its tip who you battled and where", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "The phone test taps instead.");

    const playId = await startHistoryPlay(page);

    /* Receive Pokédex, then Boulder Badge. */
    await recordShownObjective(page);
    await recordShownObjective(page);
    await page.goto(`/app/plays/play/history?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const gym = page
      .getByRole("article")
      .filter({ hasText: "Earned the Boulder Badge" });

    await gym.locator(".tip-words").hover();
    const tip = momentTip(page);

    /* Its kind and place on the head, Brock inside, the game's words last. */
    await expect(tip).toContainText("Earned the Boulder Badge");
    await expect(tip).toContainText("Gym");
    await expect(tip).toContainText("Pewter");
    await expect(tip).toContainText("Battled");
    await expect(tip).toContainText("Brock");

    /* A story beat with nothing more to say still opens its tip. */
    await page.mouse.move(0, 0);
    await expect(tip).toBeHidden();
    const pokedex = page
      .getByRole("article")
      .filter({ hasNotText: "Boulder" })
      .filter({ hasText: /Pokédex/ });

    await pokedex.locator(".tip-words").hover();
    await expect(momentTip(page)).toContainText("Professor Oak");
    await expectAccessible(page);
  });

  test("Home's card says its text and opens its day, which goes to the moment", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "A phone has no Home.");

    /* Starting with a partner records its milestone. */
    await startHistoryPlay(page);
    await page.goto("/app", { waitUntil: "networkidle" });
    const card = page
      .getByRole("region", { name: "Latest moments" })
      .getByRole("button", { name: /Bulbasaur chose you/ });

    await expect(card.locator(".tip-words")).toHaveCount(0);
    /* It says the text that explains the moment itself. */
    await expect(card.locator("p.line-clamp-2")).not.toHaveText("");

    /* A click opens its day over Home, and closing it stays there. */
    const day = page.getByRole("dialog", { name: /^[A-Z][a-z]{2}, / });

    await card.click();
    await expect(day).toContainText("1 moment");
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await expect(day).toBeHidden();
    await expect(card).toBeFocused();
    await expect(page).toHaveURL(/\/app$/);

    /* From there its arrow goes to its Play's History, marked and focused. */
    await card.click();
    await day.getByRole("link", { name: /Bulbasaur chose you/ }).click();
    await page.waitForURL(/\/app\/plays\/play\/history\?id=.*#moment-/);
    const landed = page
      .locator("[data-landing]")
      .filter({ hasText: "Bulbasaur chose you" });

    await expect(landed).toBeFocused();
    await expect(landed).toBeInViewport();

    /* Its mark is a quick flash, gone by itself. */
    await expect(landed).not.toHaveAttribute("data-landed", /.*/, {
      timeout: 5_000,
    });
  });

  test("a tap on what happened opens its tip on a phone @phone", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "The computer test points instead.");

    const playId = await startHistoryPlay(page);

    await addNote(page, playId, true);
    const card = noteCard(page);

    /* One cut line on the card, the whole text in the tip. */
    await expect(card.locator("p.truncate")).toHaveText(noteRest);
    await card.locator(".tip-words").tap();
    await expect(momentTip(page)).toContainText(noteRest);
    await expectAccessible(page);
  });
});
