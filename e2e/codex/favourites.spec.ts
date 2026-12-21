import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { newDevice } from "../support/accounts";
import { forTheAnswer, waitForAction } from "../support/actions";
import { openFilters } from "../support/filters";

/*
 * The account is shared and the desktop and phone runs go side by side, so
 * each run hearts its own Pokémon that no other test touches, and leaves it
 * off again.
 */
const subjects = {
  desktop: {
    codexHref: "/app/codex/pokemon/spinda",
    entry: "/app/codex/pokemon/spinda?game=rs",
    name: "Spinda",
    number: "#327",
  },
  phone: {
    codexHref: "/app/codex/pokemon/smeargle",
    entry: "/app/codex/pokemon/smeargle?game=gs",
    name: "Smeargle",
    number: "#235",
  },
} as const;

const getSubject = (projectName: string) =>
  projectName === "phone" ? subjects.phone : subjects.desktop;

const heart = (page: Page) => page.getByRole("button", { name: "Favourite" });

/* Saves the heart as `on` and waits for the database to have it. */
const setHeart = async (page: Page, on: boolean) => {
  /* Once the app is open (past the trainer step on a new device). */
  await expect(heart(page)).toBeVisible(forTheAnswer);
  if ((await heart(page).getAttribute("aria-pressed")) === String(on)) return;

  const saved = waitForAction(page);

  await heart(page).click();
  await saved;
};

test.describe("Codex: favourites", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    await page.goto(getSubject(testInfo.project.name).entry, {
      waitUntil: "networkidle",
    });
    await setHeart(page, false);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await page.goto(getSubject(testInfo.project.name).entry, {
      waitUntil: "networkidle",
    });
    await setHeart(page, false);
  });

  test("the heart saves straight away, undoes, and lists the Pokémon in Collection @phone", async ({
    page,
  }, testInfo) => {
    const subject = getSubject(testInfo.project.name);
    const errors: string[] = [];

    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    let saved = waitForAction(page);

    await heart(page).click();
    await expect(heart(page)).toHaveAttribute("aria-pressed", "true");
    await saved;
    await expect(
      page.getByText(`${subject.name} added to your favourites`),
    ).toBeVisible(forTheAnswer);

    /* Undo takes it off again, and so does a reload. */
    saved = waitForAction(page);
    await page.getByRole("button", { name: "Undo" }).click();
    await saved;
    await expect(heart(page)).toHaveAttribute("aria-pressed", "false");
    await page.reload({ waitUntil: "networkidle" });
    await expect(heart(page)).toHaveAttribute("aria-pressed", "false");

    /* Hearted again, it waits in Collection's Favourites, opening its sheet. */
    await setHeart(page, true);
    await page.reload({ waitUntil: "networkidle" });
    await expect(heart(page)).toHaveAttribute("aria-pressed", "true");

    await page.goto("/app/collection?view=favourites", {
      waitUntil: "networkidle",
    });
    await expect(
      page.getByRole("heading", { level: 1, name: "Your favourites" }),
    ).toBeVisible();

    /* Phones have no top bar, so the page keeps the views switch; on desktop the bar's menu has it. */
    const views = page.getByRole("navigation", { name: "Collection views" });

    if (testInfo.project.name === "phone") {
      await expect(
        views.getByRole("link", { name: /^Favourites/ }),
      ).toHaveAttribute("aria-current", "page");
    } else {
      await expect(views).toBeHidden();
    }
    const card = page
      .getByRole("region", { name: "Your favourites" })
      .getByRole("button", {
        name: new RegExp(`^${subject.name} ${subject.number} 0 Plays`),
      });

    await expectAccessible(page);

    /* Never on a team, it opens the same sheet as any of yours: no Plays yet. */
    await card.click();
    const sheet = page.getByRole("dialog", { name: subject.name });

    await expect(sheet.getByRole("heading", { name: "Plays" })).toBeVisible();
    await expect(sheet.getByText("No Plays yet.")).toBeVisible();
    await expect(sheet.getByText("In your Collection")).toHaveCount(0);
    await expect(
      sheet.getByRole("link", { name: "Open in Codex" }),
    ).toHaveAttribute("href", subject.codexHref);
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();

    /* The Pokémon view's toolbar: Show splits used from not yet. */
    const { close, filters } = await openFilters(page);

    await filters.getByRole("button", { name: /^On your teams/ }).click();
    await close();
    await expect(card).toBeHidden();
    await page
      .getByRole("button", { name: /^Reset/ })
      .first()
      .click();
    await expect(card).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe("Codex: favourites without signing in", () => {
  test.use({ storageState: newDevice });

  test("the heart works for a visitor too: favourites live on the device", async ({
    page,
  }) => {
    const { entry } = subjects.desktop;

    await page.goto(entry, { waitUntil: "networkidle" });

    await expect(heart(page)).toBeVisible();
  });
});
