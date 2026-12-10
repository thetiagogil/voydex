import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import {
  recordShownObjective,
  startPlay,
  uniquePlayName,
} from "../support/plays";

/*
 * A moment card shows only its quick facts (the kind, when and what
 * happened), and the text that explains it opens in a tip card (#431):
 * on hover, focus or a tap on History, Overview and a Pokémon's own
 * moments, and on hover or focus on Home, where the card is a link.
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
  test("a History card keeps its quick facts and opens the note in a tip", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "The phone test taps instead.");

    const playId = await startHistoryPlay(page);

    await addNote(page, playId, false);
    const card = noteCard(page);
    const trigger = card.getByRole("button", { name: new RegExp(noteTitle) });

    await expect(card).toContainText(noteTitle);
    await expect(card).not.toContainText(noteRest);

    /* Anywhere on the card opens it, not only its words. */
    const box = (await card.locator('[data-slot="card"]').boundingBox())!;

    await page.mouse.move(box.x + box.width - 20, box.y + box.height - 14);
    await expect(momentTip(page)).toContainText(noteRest);
    await expect(momentTip(page)).toContainText(noteTitle);
    /* When to the minute: the card's press covers its own time's tag. */
    await expect(momentTip(page)).toContainText(/Today · \d{1,2}:\d{2}/);
    await expectAccessible(page);

    await page.mouse.move(0, 0);
    await expect(momentTip(page)).toBeHidden();

    /* By keyboard: Enter opens it, Escape closes it back on the card. */
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(momentTip(page)).toContainText(noteRest);
    await page.keyboard.press("Escape");
    await expect(momentTip(page)).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("Latest moments prints the words, and its tip holds them whole", async ({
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

    await expect(latest).toContainText("Story", forTheAnswer);
    await latest.getByRole("button").hover();
    const words = momentTip(page).locator('[data-slot="moment-tip-text"]');

    await expect(words).not.toHaveText("");
    /* The card says only the day, the tip the time too. */
    await expect(latest).not.toContainText(/\d:\d{2}/);
    await expect(momentTip(page)).toContainText(/Today · \d{1,2}:\d{2}/);
    /* A short list prints the words too, cut at two lines. */
    const text = await words.innerText();
    const preview = latest.locator(".line-clamp-2");

    await expect(preview).toHaveText(text);
    /* Printed, so a screen reader reads them once, not again as a description. */
    await expect(latest.getByRole("button")).not.toHaveAttribute(
      "aria-description",
      /.+/,
    );
  });

  test("Home's card opens its moment, its words printed and in a tip", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "A phone has no Home.");

    /* Starting with a partner records its milestone, in the game's words. */
    await startHistoryPlay(page);
    await page.goto("/app", { waitUntil: "networkidle" });
    const link = page
      .getByRole("region", { name: "Latest moments" })
      .getByRole("link", { name: /Bulbasaur chose you/ });

    await link.hover();
    const words = momentTip(page).locator('[data-slot="moment-tip-text"]');

    await expect(words).not.toHaveText("");
    const text = await words.innerText();

    /* Printed on the card, so the link's own words carry them. */
    await expect(link).toContainText(text);
    await expect(link).not.toHaveAttribute("aria-description", /.+/);

    /* A click still opens the moment in its Play's History. */
    await link.click();
    await page.waitForURL(/\/app\/plays\/play\/history\?id=/);
    await expect(
      page.getByRole("article").filter({ hasText: "Bulbasaur chose you" }),
    ).not.toHaveCount(0);
  });

  test("a tap on a History card opens its tip on a phone @phone", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "The computer test points instead.");

    const playId = await startHistoryPlay(page);

    await addNote(page, playId, true);
    const card = noteCard(page).locator('[data-slot="card"]');

    await expect(card).not.toContainText(noteRest);
    /* The card's far corner, away from its words, still opens it. */
    const box = (await card.boundingBox())!;

    await page.touchscreen.tap(box.x + box.width - 20, box.y + box.height - 14);
    await expect(momentTip(page)).toContainText(noteRest);
    await expectAccessible(page);
  });
});
