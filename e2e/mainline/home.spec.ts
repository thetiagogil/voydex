import { expect, test, type Locator } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { waitForAction } from "../support/actions";
import {
  getContinueCard,
  recordShownObjective,
  startPlay,
  uniquePlayName,
} from "../support/plays";

/*
 * Home is the computer's page (from 768px). A phone opens on its Plays tab
 * and keeps your trainer profile on You: `plays/outside-a-play-phone.spec.ts`.
 */
test.describe("Home", () => {
  test("one brand-new Play is the same Home as any other, with Continue", async ({
    page,
  }) => {
    const name = uniquePlayName("Home first");
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name,
      partner: "Squirtle",
    });

    await page.goto("/app", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("region", { name: "Your trainer card" }),
    ).toContainText("Pokémon owned");

    const continueRow = getContinueCard(page);

    await expect(continueRow).toContainText(name);
    await expect(continueRow).toHaveAttribute(
      "href",
      `/app/plays/play?id=${playId}`,
    );
    const moments = page.getByRole("region", { name: "Latest moments" });

    await expect(moments).toBeVisible();
    /* With one Play its name on every moment would say nothing. */
    await expect(moments.getByRole("button").first()).toBeVisible();
    await expect(moments).not.toContainText(name);
    await expect(
      page.getByRole("region", { name: "Activity history" }),
    ).toBeVisible();
    await expectAccessible(page);

    /* You stays the short page it was: the profile is Home's here. */
    await page.goto("/app/you", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("navigation", { name: "About you" }),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Activity history" }),
    ).toHaveCount(0);
    await expect(
      page
        .getByRole("region", { name: "Your trainer card" })
        .getByText("Pokémon owned"),
    ).toHaveCount(0);
  });

  test("a day in the activity history opens what happened in each Play", async ({
    page,
  }) => {
    const redName = uniquePlayName("Day red");
    const blueName = uniquePlayName("Day blue");

    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: redName,
      partner: "Squirtle",
    });
    await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: blueName,
      partner: "Charmander",
    });

    await page.goto("/app", { waitUntil: "networkidle" });
    const activity = page.getByRole("region", { name: "Activity history" });
    /* Today: one moment in each Play, named in full for a screen reader. */
    const today = activity.getByRole("button", {
      name: /^[A-Z][a-z]{2}, [A-Z][a-z]{2} \d+, \d{4}, 2 moments in 2 Plays$/,
    });

    await expect(today).toHaveCount(1);
    await today.hover();

    const tip = page.locator('[data-slot="popover-content"]');

    await expect(tip).toBeVisible();
    await expect(tip).toContainText("2 moments in 2 Plays");
    /* The Play with the latest moment first, each with what happened. */
    await expect(tip).toContainText(
      new RegExp(
        `${blueName}\\s*Charmander chose you\\s*${redName}\\s*Squirtle chose you`,
      ),
    );
    await expectAccessible(page);

    /* Escape closes it and leaves the day focused. */
    await today.focus();
    await page.keyboard.press("Escape");
    await expect(tip).toBeHidden();
    await expect(today).toBeFocused();

    /* A click while its tip shows opens the whole day, and the tip goes. */
    await page.mouse.move(0, 0);
    await today.hover();
    await expect(tip).toBeVisible();
    await today.click();
    const clicked = page.locator('[data-slot="sheet-content"]');

    await expect(clicked).toBeVisible();
    await expect(tip).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(clicked).toBeHidden();
    await page.mouse.move(0, 0);
    await today.focus();
    await page.keyboard.press("Escape");
    await expect(tip).toBeHidden();

    /* Enter opens the whole day in a sheet too, by Play. */
    await page.keyboard.press("Enter");
    const sheet = page.getByRole("dialog", {
      name: /^[A-Z][a-z]{2}, [A-Z][a-z]{2} \d+, \d{4}$/,
    });

    await expect(sheet).toContainText("2 moments in 2 Plays");
    await expect(
      sheet.getByRole("heading", { level: 3, name: blueName }),
    ).toBeVisible();
    await expect(
      sheet.getByRole("list", { name: redName }).getByRole("listitem"),
    ).toHaveCount(1);
    await expect(sheet).toContainText("Squirtle chose you");
    await expect(
      sheet.getByRole("link", { name: /Squirtle chose you/ }),
    ).toHaveAttribute("href", /\/app\/plays\/play\/history\?id=/);
    await expect(tip).toBeHidden();
    await expectAccessible(page);

    /*
     * Escape gives the focus back to the day, which shows its tip again as
     * any day does on a keyboard's focus. A second Escape closes that.
     */
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(tip).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tip).toBeHidden();
    await expect(today).toBeFocused();
  });

  test("a busy day sums each Play up by kind instead of listing every moment", async ({
    page,
  }) => {
    const name = uniquePlayName("Busy day");
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name,
      partner: "Bulbasaur",
    });

    /* The partner's moment and six notes: seven in all, one more than a list holds. */
    await page.goto(`/app/plays/play/history?id=${playId}`, {
      waitUntil: "networkidle",
    });

    for (let note = 1; note <= 6; note += 1) {
      await page
        .getByRole("main")
        .getByRole("button", { name: "Add a note" })
        .click();
      const dialog = page.getByRole("dialog", { name: "Add a note" });

      await dialog.getByRole("textbox", { name: "Note" }).fill(`Note ${note}`);
      const saved = waitForAction(page);

      await dialog.getByRole("button", { name: "Save note" }).click();
      await saved;
      await expect(dialog).toBeHidden();
    }

    await page.goto("/app", { waitUntil: "networkidle" });
    const today = page
      .getByRole("region", { name: "Activity history" })
      .getByRole("button", { name: /, 7 moments$/ });

    await today.hover();
    const tip = page.locator('[data-slot="popover-content"]');

    await expect(tip).toContainText(name);
    await expect(tip).toContainText("Story 1, Notes 6");
    await expect(tip.locator('[data-slot="tip-chip"]')).toHaveText("7");
    /* One row for the Play, no moment listed. */
    await expect(tip).not.toContainText("Note 3");
    await expectAccessible(page);
  });

  test("Continue opens the Play you're on, over the latest moments", async ({
    page,
  }) => {
    /* Each test has its own device. */
    const otherName = uniquePlayName("Home other");
    const otherId = await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: otherName,
      partner: "Charmander",
    });
    const journeyName = uniquePlayName("Home journey");
    const journeyId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: journeyName,
      partner: "Bulbasaur",
    });

    await page.goto("/app", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("region", { name: "Your trainer card" }),
    ).toContainText("Pokémon owned");

    /* The latest Play is the one Continue opens. */
    const continueRow = getContinueCard(page);
    await expect(continueRow).toContainText(journeyName);
    await expect(continueRow).toHaveAttribute(
      "href",
      `/app/plays/play?id=${journeyId}`,
    );

    /* The latest moments come from every Play. */
    const moments = page.getByRole("region", { name: "Latest moments" });
    await expect(moments).toContainText(journeyName);
    await expect(moments).toContainText(otherName);
    await expectAccessible(page);

    /* `?play=` puts another Play on the Continue card. */
    await page.goto(`/app?play=${otherId}`, { waitUntil: "networkidle" });
    await expect(getContinueCard(page)).toContainText(otherName);
  });

  test("each latest moment looks as it does in its Play's History", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Home icons"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await recordShownObjective(page);
    await recordShownObjective(page);

    /* A card's medallion (its ring's colours and picture) and its title. */
    const readLook = async (card: Locator) => {
      const medallion = card.locator(".moment-ring");
      const picture = medallion.locator("img, svg");

      return {
        colours: await medallion.getAttribute("style"),
        picture:
          (await picture.getAttribute("src")) ??
          (await picture.getAttribute("class")),
        title: await card.locator("p").first().innerText(),
      };
    };

    await page.goto("/app", { waitUntil: "networkidle" });
    const cards = page
      .getByRole("region", { name: "Latest moments" })
      .getByRole("button");

    await expect(cards).toHaveCount(3);
    const home = [];

    for (const card of await cards.all()) {
      const look = await readLook(card);

      /* Its day opens over Home, and the moment there goes to History. */
      await card.click();
      const day = page.getByRole("dialog");
      const link = day.getByRole("link").filter({ hasText: look.title });

      await expect(link).toHaveCount(1);
      home.push({
        id: (await link.getAttribute("href"))?.split("#")[1] ?? "",
        look,
      });
      await page.keyboard.press("Escape");
      await expect(day).toBeHidden();
    }

    await page.goto(`/app/plays/play/history?id=${playId}`, {
      waitUntil: "networkidle",
    });

    for (const { id, look } of home) {
      expect(await readLook(page.locator(`[id="${id}"]`))).toEqual(look);
    }
  });

  test("a game you've played opens its sheet in place, as in the Collection", async ({
    page,
  }) => {
    const playName = uniquePlayName("Home game");

    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: playName,
      partner: "Bulbasaur",
    });
    await page.goto("/app", { waitUntil: "networkidle" });

    await page
      .getByRole("region", { name: "Your games" })
      .getByRole("button", { name: "Pokémon Red" })
      .click();

    /* The same sheet as the Collection's Games: the game and its Plays. */
    const sheet = page.getByRole("dialog", { name: "Red" });

    await expect(sheet).toContainText(playName);
    await expect(
      sheet.getByRole("link", { name: "Open in Codex" }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/app$/);
    await expectAccessible(page);
  });

  test("opening a Play puts it on the Continue card, recording nothing", async ({
    page,
  }) => {
    const olderName = uniquePlayName("Opened again");
    const olderId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: olderName,
      partner: "Charmander",
    });
    const newerName = uniquePlayName("Opened once");

    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: newerName,
      partner: "Squirtle",
    });
    const continueText = async () => {
      await page.goto("/app", { waitUntil: "networkidle" });
      /* Home draws once the device database has opened. */
      const continueRow = getContinueCard(page);
      await expect(continueRow).toBeVisible();

      return continueRow.innerText();
    };
    const moments = async () => {
      await page.goto(`/app/plays/play/history?id=${olderId}`, {
        waitUntil: "networkidle",
      });

      return page.getByRole("list", { name: "Moments" }).innerText();
    };

    expect(await continueText()).toContain(newerName);
    /* Opening its History opens the Play. */
    const momentsBefore = await moments();

    expect(await continueText()).toContain(olderName);
    expect(await moments()).toBe(momentsBefore);
  });
});
