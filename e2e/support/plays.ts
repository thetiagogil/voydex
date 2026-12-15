import { expect, type Page } from "@playwright/test";

import { forTheAnswer, waitForAction } from "./actions";

type NewPlay = {
  /* The game as New Play lists it, such as "Pokémon Red, 1996". */
  game: string;
  name: string;
  /* A first partner the game offers, or null to decide later. */
  partner: string | null;
  /*
   * Voydex's rules to keep: Monotype with its type, a rule with options
   * (`withOptions`) on its defaults.
   */
  rules?: { name: string; type?: string; withOptions?: boolean }[];
};

/* Picks one of the rules a picker offers by its name. */
export const pickRule = async (page: Page, name: string) => {
  await page
    .getByRole("combobox", { name: "Search or name a new rule" })
    .fill(name);
  await page.getByRole("option", { name, exact: true }).click();
};

/* Picks a type in an open rule's options and closes them. */
export const pickType = async (page: Page, rule: string, type: string) => {
  const options = page.getByRole("dialog", { name: rule });

  await options.getByRole("combobox", { name: "Type" }).click();
  await page.getByRole("option", { name: type, exact: true }).click();
  await options.getByRole("button", { name: "Done" }).click();
  await expect(options).toBeHidden();
};

/*
 * New Play's third screen on a phone folds tracking and challenge rules
 * under More options; a computer shows them. Opens them where they fold.
 */
export const openNewPlayOptions = async (page: Page) => {
  const dialog = page.getByRole("dialog", { name: "New Play" });
  const more = dialog.getByRole("button", { name: "More options" });

  await dialog.getByRole("textbox", { name: "Play name" }).waitFor();

  if (
    (await more.isVisible()) &&
    (await more.getAttribute("aria-expanded")) === "false"
  ) {
    await more.click();
  }
};

/* Starts a Play through New Play and returns its id, on its Overview. */
export const startPlay = async (
  page: Page,
  { game, name, partner, rules = [] }: NewPlay,
) => {
  await page.goto("/app?new=1");
  const dialog = page.getByRole("dialog", { name: "New Play" });

  await dialog.getByRole("option", { name: game }).click();
  await dialog.getByRole("button", { name: "Next" }).click();

  if (partner) {
    await dialog
      .getByRole("button", { name: `${partner} is my partner` })
      .click();
    await dialog.getByRole("button", { name: "Next" }).click();
  } else {
    await dialog.getByRole("button", { name: "Decide later" }).click();
  }

  await dialog.getByRole("textbox", { name: "Play name" }).fill(name);

  if (rules.length) await openNewPlayOptions(page);

  for (const rule of rules) {
    await dialog
      .getByRole("group", { name: "Challenge rules" })
      .getByRole("combobox", { name: "Add rule" })
      .click();
    await pickRule(page, rule.name);

    if (rule.type) {
      await pickType(page, rule.name, rule.type);
    } else if (rule.withOptions) {
      const options = page.getByRole("dialog", { name: rule.name });

      await options.getByRole("button", { name: "Done" }).click();
      await expect(options).toBeHidden();
    }
  }

  /* Saved before a test reloads or leaves the page. */
  const started = waitForAction(page);

  await dialog.getByRole("button", { name: /^Start/ }).click();
  await started;
  await page.waitForURL(/\/app\/plays\/play\?id=[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

  return new URL(page.url()).searchParams.get("id")!;
};

/* A name no other test's Play shares. */
/*
 * Home's Continue: the one Play card under that title (a link named for the
 * Play, not for the word Continue).
 */
export const getContinueCard = (page: Page) =>
  page.getByRole("region", { name: "Continue" }).getByRole("link");

export const uniquePlayName = (label: string) =>
  `${label} ${Math.random().toString(36).slice(2, 7)}`;

/*
 * On a phone a Play's head (its facts, quick edits, rules and Play details)
 * folds under the title bar, and the Play's name opens it. Elsewhere it is
 * always open. It folds again on every page change.
 */
export const openPlayHead = async (page: Page) => {
  /* The Play has drawn its name (in the bar on a phone) before it is asked. */
  await expect(
    page.getByRole("heading", { level: 1 }).filter({ visible: true }).first(),
  ).toBeVisible();
  const name = page
    .locator("[data-phone-title-bar]")
    .getByRole("heading", { level: 1 })
    .getByRole("button");

  if (
    (await name.isVisible()) &&
    (await name.getAttribute("aria-expanded")) === "false"
  ) {
    await name.click();
    await expect(name).toHaveAttribute("aria-expanded", "true");
  }
};

/*
 * Opens Add Pokémon on a Play's Team page: the head's Add Pokémon on a
 * computer, the + in the Play's bar on a phone (Team has no head button
 * there).
 */
export const openAddPokemon = async (page: Page) => {
  const plus = page.getByRole("button", { name: "Add to this Play" });
  /* The head's button comes first; the team's first open place says it too. */
  const headButton = page
    .getByRole("button", { name: "Add Pokémon", exact: true })
    .first();

  /* Wait for whichever the page draws, so a slow phone isn't read as a computer. */
  await plus.or(headButton).first().waitFor();

  if (await plus.isVisible()) {
    await plus.click();
    await page.getByRole("menuitem", { name: /Add a Pokémon/ }).click();
    return;
  }

  await headButton.click();
};

/* Records the objective Overview shows and waits for the next one's words. */
export const recordShownObjective = async (page: Page) => {
  const record = page.getByRole("button", { name: /^Record/ });
  const label = await record.innerText();
  const saved = waitForAction(page);

  await record.click();
  await saved;
  /* What it shows, so the short word a phone shows alone still changes. */
  await expect(record).not.toHaveText(label, {
    ...forTheAnswer,
    useInnerText: true,
  });
};
