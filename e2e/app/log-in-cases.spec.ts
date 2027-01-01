import { readFile } from "node:fs/promises";

import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { newDevice, newTestEmail } from "../support/accounts";
import { forTheAnswer, waitForAction } from "../support/actions";
import {
  accountRequests,
  ageLogin,
  backUpNow,
  createAccount,
  createAccountWithBackup,
  logIn,
  logInToNewAccount,
  newDeviceFor,
} from "../support/auth";
import { startPlay, uniquePlayName } from "../support/plays";

/*
 * Logging in and out when something is in the way: an old backup, a
 * connection that drops, changes another account left behind, another
 * device. The everyday cases are in `account-backups.spec.ts`.
 */
test.use({ storageState: newDevice });

const settings = {
  account: "/app/settings?section=account",
  profile: "/app/settings?section=profile",
} as const;

const appReady = (page: Page) =>
  expect(page.getByRole("navigation").first()).toBeVisible(forTheAnswer);

const displayName = (page: Page) =>
  page.getByRole("textbox", { name: "Display name" });

/* Changes the name on the open Profile page. */
const typeName = async (page: Page, name: string) => {
  await displayName(page).fill(name);

  const saved = waitForAction(page);

  await page.getByRole("button", { name: "Save" }).first().click();
  await saved;
};

const rename = async (page: Page, name: string) => {
  await page.goto(settings.profile, { waitUntil: "networkidle" });
  await typeName(page, name);
};

const expectName = async (page: Page, name: string) => {
  await page.goto(settings.profile, { waitUntil: "networkidle" });
  await expect(displayName(page)).toHaveValue(name, forTheAnswer);
};

const expectPlay = async (page: Page, name: string) => {
  await page.goto("/app/plays", { waitUntil: "networkidle" });
  await expect(page.getByText(name).first()).toBeVisible(forTheAnswer);
};

/* Log out as the open Account page offers it. */
const logOutHere = async (page: Page) => {
  await page
    .getByRole("region", { name: "Account" })
    .getByRole("button", { name: "Log out" })
    .click();
  await page
    .getByRole("dialog", { name: "Log out?" })
    .getByRole("button", { name: "Log out" })
    .click();
};

/* Backups older versions of Voydex saved, one from each side of what changed. */
for (const { format, play, sample } of [
  { format: 1, play: "Sword - Late Journey", sample: "format-1-mixed" },
  { format: 3, play: "Scarlet - First run", sample: "format-3-journey" },
]) {
  test(`logs in to an account whose last backup is old (format ${format})`, async ({
    page,
  }) => {
    test.setTimeout(120_000);

    const email = newTestEmail("old-backup");

    await createAccountWithBackup(email, {
      bytes: await readFile(`database/backup-samples/${sample}.json.gz`),
      format,
    });
    await logIn(page, email);
    await page.waitForURL("**/app");
    await appReady(page);
    await expectPlay(page, play);
    /* And it goes up again as today's Voydex saves it. */
    await rename(page, "Still me");
    await backUpNow(page);
  });
}

test("when the connection drops while logging in, it says so: try again, or log out @phone", async ({
  page,
}) => {
  test.setTimeout(120_000);

  const own = uniquePlayName("Was here first");
  const email = newTestEmail("dropped");

  await startPlay(page, {
    game: "Pokémon Red, 1996",
    name: own,
    partner: null,
  });
  await createAccount(email);
  await page.route(accountRequests, (route) => route.abort());
  await logIn(page, email);

  const problem = page.getByText("The account backup didn't load");

  await expect(problem).toBeVisible(forTheAnswer);
  await expectAccessible(page);

  /* Log out: the device is as it was. */
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL("**/login**");
  await page.getByRole("link", { name: "Continue without an account" }).click();
  await page.waitForURL("**/app");
  await expectPlay(page, own);

  /* Try again, with the connection back: the account opens. */
  await logIn(page, email);
  await expect(problem).toBeVisible(forTheAnswer);
  await page.unroute(accountRequests);
  await page.getByRole("button", { name: "Try again" }).click();
  await appReady(page);
  await page.goto("/app/plays", { waitUntil: "networkidle" });
  await expect(page.getByText(own)).toBeHidden();
});

test("another account's changes that aren't backed up are never lost to a new log in", async ({
  page,
}) => {
  test.setTimeout(180_000);

  const first = newTestEmail("left-behind");
  const second = newTestEmail("next");
  const name = uniquePlayName("Not backed up");

  await logInToNewAccount(page, first);
  await createAccount(second);
  await page.route(accountRequests, (route) => route.abort());
  await startPlay(page, { game: "Pokémon Red, 1996", name, partner: null });
  /* Its login ends without Log out. */
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage))
      if (key.startsWith("sb-")) localStorage.removeItem(key);
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.unroute(accountRequests);

  await logIn(page, second);
  await expect(
    page.getByText("This device has changes from another account"),
  ).toBeVisible(forTheAnswer);
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL("**/login**");

  /* Back in the first account: the Play is there, and backs up. */
  await logIn(page, first);
  await page.waitForURL("**/app");
  await appReady(page);
  await expectPlay(page, name);
  await backUpNow(page);
});

test("logging out when another device saved newer Plays asks which to keep first", async ({
  browser,
  page,
}) => {
  test.setTimeout(180_000);

  const email = newTestEmail("out-newer");

  await logInToNewAccount(page, email);
  await rename(page, "Red");
  await backUpNow(page);

  const { context, page: laptop } = await newDeviceFor(browser);

  try {
    await logIn(laptop, email);
    await laptop.waitForURL("**/app");
    await expectName(laptop, "Red");

    /* The laptop is cut off while both change the name. */
    await context.route(accountRequests, (route) => route.abort());
    await typeName(laptop, "Laptop Red");
    await laptop.goto(settings.account, { waitUntil: "networkidle" });
    await rename(page, "Phone Red");
    await backUpNow(page);
    await context.unroute(accountRequests);
    await logOutHere(laptop);

    /* The way out's own dialog, then the choice it leads to. */
    const newer = laptop.getByRole("dialog", {
      name: "Your account has newer Plays",
    });

    await expect(
      newer.getByRole("button", { name: "Log out anyway" }),
    ).toBeVisible(forTheAnswer);
    await expectAccessible(laptop);
    await newer.getByRole("button", { name: "Choose" }).click();

    /* The dialog closes before the backup is up: wait for the backup itself. */
    const kept = laptop.waitForResponse("**/rpc/add_user_backup");

    await newer.getByRole("button", { name: "Keep this device's" }).click();
    expect((await kept).ok()).toBe(true);
    await expect(newer).toBeHidden(forTheAnswer);

    /* Chosen, so Log out goes through, and the account has the laptop's. */
    await logOutHere(laptop);
    await laptop.waitForURL("**/login**");
    await expectName(page, "Laptop Red");
  } finally {
    await context.close();
  }
});

test("logging out on one device leaves the others logged in", async ({
  browser,
  page,
}) => {
  test.setTimeout(180_000);

  const email = newTestEmail("out-here");

  await logInToNewAccount(page, email);

  const { context, page: laptop } = await newDeviceFor(browser);

  try {
    await logIn(laptop, email);
    await laptop.waitForURL("**/app");
    await appReady(laptop);
    await laptop.goto(settings.account, { waitUntil: "networkidle" });
    await logOutHere(laptop);
    await laptop.waitForURL("**/login**");
  } finally {
    await context.close();
  }

  /* An hour later, when this device's login is renewed. */
  await ageLogin(page);

  const renewed = page.waitForResponse(/grant_type=refresh_token/);

  await page.goto(settings.account);
  expect((await renewed).ok()).toBe(true);
  await expect(
    page.getByRole("region", { name: "Account" }).getByText(email),
  ).toBeVisible();
  await rename(page, "Still here");
  await backUpNow(page);
});

test("a change made offline goes up by itself once you're back online", async ({
  browser,
  context,
  page,
}) => {
  test.setTimeout(120_000);

  const email = newTestEmail("later");

  await logInToNewAccount(page, email);
  await page.goto(settings.profile, { waitUntil: "networkidle" });
  await context.setOffline(true);
  await typeName(page, "Offline Red");

  const uploaded = page.waitForResponse("**/rpc/add_user_backup");

  await context.setOffline(false);
  expect((await uploaded).ok()).toBe(true);

  const other = await newDeviceFor(browser);

  try {
    await logIn(other.page, email);
    await other.page.waitForURL("**/app");
    await expectName(other.page, "Offline Red");
  } finally {
    await other.context.close();
  }
});
