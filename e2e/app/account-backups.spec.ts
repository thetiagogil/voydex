import {
  expect,
  test,
  type Page,
  passTourOffer,
  passTrainerStep,
} from "../support/test";

import { newTestEmail, newDevice, testPassword } from "../support/accounts";
import { forTheAnswer, waitForAction } from "../support/actions";
import { expectAccessible } from "../support/accessibility";
import {
  backUpNow,
  createAccount,
  logIn,
  logInToNewAccount,
} from "../support/auth";
import { startPlay, uniquePlayName } from "../support/plays";

/* Each test makes its own account, so no other test's backups mix in. */
test.use({ storageState: newDevice });

/*
 * Each part of Settings at its own address, which a phone opens as a page
 * of its own (a computer shows the whole of Settings there).
 */
const settings = {
  account: "/app/settings?section=account",
  data: "/app/settings?section=data",
  profile: "/app/settings?section=profile",
} as const;

const rename = async (page: Page, name: string) => {
  await page.goto(settings.profile, { waitUntil: "networkidle" });
  await page.getByRole("textbox", { name: "Display name" }).fill(name);

  const saved = waitForAction(page);

  await page.getByRole("button", { name: "Save" }).first().click();
  await saved;
};

/* The account's side of Supabase (data and files), not the app or login. */
const accountRequests = /127\.0\.0\.1:54621\/(rest|storage)\//;

const yourData = (page: Page) =>
  page.getByRole("region", { name: "Your data" });

const askToLogOut = async (page: Page) => {
  await page.goto(settings.account, { waitUntil: "networkidle" });
  await page
    .getByRole("region", { name: "Account" })
    .getByRole("button", { name: "Log out" })
    .click();

  return page.getByRole("dialog", { name: "Log out?" });
};

/* Waits for this device's changes to be in the account. */
const waitForBackup = async (page: Page) => {
  await page.goto(settings.data, { waitUntil: "networkidle" });
  await expect(yourData(page).getByText(/Backed up today/)).toBeVisible(
    forTheAnswer,
  );
};

const askToDelete = async (page: Page) => {
  await page.goto(settings.data, { waitUntil: "networkidle" });
  await yourData(page).getByRole("button", { name: "Delete account" }).click();

  return page.getByRole("alertdialog", { name: "Delete your account?" });
};

test("without an account, you can delete everything on this device @phone", async ({
  page,
}) => {
  test.setTimeout(120_000);

  const name = uniquePlayName("Only here");
  /* What the browser keeps beside the device database. */
  const readLeft = () =>
    page.evaluate(
      () =>
        new Promise<string[]>((resolve, reject) => {
          const opening = indexedDB.open("voydex-copies", 1);

          opening.onerror = () => reject(opening.error);
          opening.onsuccess = () => {
            const keys = opening.result
              .transaction("copies")
              .objectStore("copies")
              .getAllKeys();

            keys.onsuccess = () => {
              opening.result.close();
              resolve([
                ...keys.result.map(String),
                ...Object.keys(localStorage).filter((key) =>
                  key.startsWith("voydex.team-planner.draft"),
                ),
              ]);
            };
          };
        }),
    );

  await startPlay(page, { game: "Pokémon Red, 1996", name, partner: null });
  await page.goto(settings.data, { waitUntil: "networkidle" });
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const opening = indexedDB.open("voydex-copies", 1);

        opening.onupgradeneeded = () =>
          opening.result.createObjectStore("copies");
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const saving = opening.result.transaction("copies", "readwrite");

          saving.objectStore("copies").put(new Blob(["x"]), "before-update");
          saving.oncomplete = () => {
            opening.result.close();
            localStorage.setItem(
              "voydex.team-planner.draft:00000000-0000-4000-8000-000000000001",
              "{}",
            );
            resolve();
          };
        };
      }),
  );
  expect(await readLeft()).toHaveLength(2);

  /* No account, so nothing about one. */
  await expect(
    yourData(page).getByRole("button", { name: "Delete account" }),
  ).toBeHidden();

  const open = yourData(page).getByRole("button", { name: "Delete data" });
  const dialog = page.getByRole("alertdialog", { name: "Delete your data?" });

  /* No means no. */
  await open.click();
  await expect(dialog).toHaveAccessibleDescription(/deleted from this device/);
  await expectAccessible(page);
  await dialog.getByRole("button", { name: "Keep it" }).click();
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();

  /* The emptied app never asks who you are on the way out. */
  await page.evaluate(() => {
    new MutationObserver(() => {
      if (document.querySelector('form[aria-label="Your trainer"]'))
        document.documentElement.dataset.sawTrainer = "true";
    }).observe(document.body, { childList: true, subtree: true });
  });
  await open.click();
  await dialog.getByRole("button", { name: "Delete data" }).click();
  await page.waitForURL((url) => url.pathname === "/");
  await expect(page.getByText("Your data is deleted")).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-saw-trainer");
  expect(await readLeft()).toEqual([]);

  /* A new device again: it asks who you are, and the Play is gone. */
  const again = await page.context().newPage();

  await again.goto("/app/plays", { waitUntil: "networkidle" });
  await expect(again.getByRole("form", { name: "Your trainer" })).toBeVisible(
    forTheAnswer,
  );
  await passTrainerStep(again);
  await expect(
    again.getByRole("heading", { level: 1, name: "Plays" }),
  ).toBeVisible(forTheAnswer);
  await expect(again.getByText(name)).toBeHidden();
});

test.describe("Account backups: your Plays on every device, never merged", () => {
  test("a Play made on one device reaches another @phone", async ({
    browser,
    page,
  }) => {
    /* Two devices log in, one after the other. */
    test.setTimeout(120_000);

    const email = newTestEmail("backup");
    const name = uniquePlayName("Backed up");

    await logInToNewAccount(page, email);
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name,
      partner: null,
    });
    await waitForBackup(page);

    /* The second device: a new browser, the same account. */
    const other = await browser.newContext({ storageState: newDevice });
    const second = await other.newPage();

    await passTrainerStep(second);
    await passTourOffer(second);

    try {
      await logIn(second, email);
      await second.waitForURL("**/app**");
      await second.goto("/app/plays");
      await expect(second.getByText(name)).toBeVisible(forTheAnswer);
    } finally {
      await other.close();
    }
  });

  test("logging out backs up and takes your Plays off this device, and logging in brings them back @phone", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    const email = newTestEmail("clean");
    const name = uniquePlayName("Mine");

    await logInToNewAccount(page, email);
    await startPlay(page, { game: "Pokémon Red, 1996", name, partner: null });
    await rename(page, "Sam");

    /* No waiting for a backup: Log out backs up first. */
    const question = await askToLogOut(page);

    await expect(question).toBeVisible();
    await expectAccessible(page);
    await question.getByRole("button", { name: "Log out" }).click();
    await page.waitForURL("**/login**");

    /* Logged out is out of the app: Back home is the front page, as new. */
    await page.getByRole("link", { name: "Back home" }).click();
    await expect(
      page.getByRole("link", { name: "Start a Play" }),
    ).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/");
    await page
      .getByRole("banner")
      .getByRole("link", { name: "Log in" })
      .click();

    /*
     * Without the account, the device is as new: no Play, and its own
     * trainer again (the trainer step gave it Ash).
     */
    await page
      .getByRole("link", { name: "Continue without an account" })
      .click();
    await page.waitForURL("**/app");
    await expect(
      page.getByRole("heading", { name: "Your first Play starts here" }),
    ).toBeVisible(forTheAnswer);
    await page.goto(settings.profile, { waitUntil: "networkidle" });
    await expect(
      page.getByRole("textbox", { name: "Display name" }),
    ).toHaveValue("Ash");

    /* Logging in again brings everything back. */
    await logIn(page, email);
    await page.waitForURL("**/app**");
    await page.goto(settings.profile, { waitUntil: "networkidle" });
    await expect(
      page.getByRole("textbox", { name: "Display name" }),
    ).toHaveValue("Sam", forTheAnswer);
    await page.goto("/app/plays");
    await expect(page.getByText(name)).toBeVisible(forTheAnswer);
  });

  test("on a friend's device: nothing is asked, their Plays stay apart and come back when you log out @phone", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    const theirs = uniquePlayName("Friend");
    const mine = uniquePlayName("Mine");

    /* The friend plays without an account. */
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: theirs,
      partner: null,
    });

    /* You log in on their device: the app opens on your account, no question. */
    const email = newTestEmail("guest");

    await createAccount(email);
    await logIn(page, email);
    await expect(page.getByRole("navigation").first()).toBeVisible(
      forTheAnswer,
    );
    await expect(
      page.getByRole("heading", { name: "This device already has Plays" }),
    ).toHaveCount(0);
    /* The app opens finished: Home is there with the bars, not still loading. */
    await expect(
      page.getByRole("heading", { name: "Your first Play starts here" }),
    ).toBeVisible();
    await page.goto("/app/plays", { waitUntil: "networkidle" });
    await expect(page.getByText(theirs)).toBeHidden();
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: mine,
      partner: null,
    });

    /* You log out: yours leave, theirs are back as they were. */
    const logOut = await askToLogOut(page);

    await expect(logOut).toContainText("comes back now");
    await logOut.getByRole("button", { name: "Log out" }).click();
    await page.waitForURL("**/login**");
    await page
      .getByRole("link", { name: "Continue without an account" })
      .click();
    await page.waitForURL("**/app");
    await page.goto("/app/plays", { waitUntil: "networkidle" });
    await expect(page.getByText(theirs)).toBeVisible(forTheAnswer);
    await expect(page.getByText(mine)).toBeHidden();

    /* And it survives a reload. */
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByText(theirs)).toBeVisible(forTheAnswer);
  });

  test("offline, Log out says what would be lost: stay, or log out anyway", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    const email = newTestEmail("offline");
    const name = uniquePlayName("Offline");

    await logInToNewAccount(page, email);
    await page.route(accountRequests, (route) => route.abort());
    await startPlay(page, { game: "Pokémon Red, 1996", name, partner: null });

    await (
      await askToLogOut(page)
    )
      .getByRole("button", { name: "Log out" })
      .click();

    const stuck = page.getByRole("dialog", {
      name: "Your latest changes aren't backed up",
    });

    await expect(stuck).toBeVisible(forTheAnswer);
    await expectAccessible(page);

    /* Stay: nothing was removed. */
    await stuck.getByRole("button", { name: "Stay logged in" }).click();
    await expect(stuck).toBeHidden();
    await page.goto("/app/plays", { waitUntil: "networkidle" });
    await expect(page.getByText(name)).toBeVisible();

    /* Anyway: the device is as new, and the account never got that Play. */
    await (
      await askToLogOut(page)
    )
      .getByRole("button", { name: "Log out" })
      .click();
    await stuck.getByRole("button", { name: "Log out anyway" }).click();
    await page.waitForURL("**/login**");
    await page.unroute(accountRequests);
    await logIn(page, email);
    await page.waitForURL("**/app**");
    await expect(
      page.getByRole("heading", { name: "Your first Play starts here" }),
    ).toBeVisible(forTheAnswer);
  });

  test("asks which to keep when both devices changed things, and merges nothing", async ({
    browser,
    page,
  }) => {
    test.setTimeout(120_000);

    const email = newTestEmail("newer");

    await logInToNewAccount(page, email);
    await rename(page, "Red");
    await waitForBackup(page);

    const other = await browser.newContext({ storageState: newDevice });
    const laptop = await other.newPage();

    await passTrainerStep(laptop);
    await passTourOffer(laptop);

    try {
      await logIn(laptop, email);
      await laptop.waitForURL("**/app**");
      await laptop.goto(settings.profile, { waitUntil: "networkidle" });
      await expect(
        laptop.getByRole("textbox", { name: "Display name" }),
      ).toHaveValue("Red", forTheAnswer);

      /* The laptop is cut off from the account while both change the name. */
      await other.route(accountRequests, (route) => route.abort());
      await rename(laptop, "Laptop Red");
      await rename(page, "Phone Red");
      await backUpNow(page);
      await other.unroute(accountRequests);
      /* Back online, the laptop looks again as the app opens. */
      await laptop.goto("/app/settings", { waitUntil: "networkidle" });

      const dialog = laptop.getByRole("dialog", {
        name: "Your account has newer Plays",
      });

      await expect(dialog).toBeVisible(forTheAnswer);
      await expect(dialog).toContainText("today at");
      await expectAccessible(laptop);

      /* Using the phone's: the laptop's change gives way, nothing merged. */
      await dialog.getByRole("button", { name: /^Use / }).click();
      await expect(dialog).toBeHidden(forTheAnswer);
      await expect(
        laptop.getByRole("textbox", { name: "Display name" }),
      ).toHaveValue("Phone Red", forTheAnswer);
    } finally {
      await other.close();
    }
  });

  test("Restore from account puts back one of the account's backups", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    const email = newTestEmail("restore");

    await logInToNewAccount(page, email);
    await rename(page, "First");
    await backUpNow(page);
    await rename(page, "Second");
    await backUpNow(page);

    await yourData(page).getByRole("button", { name: "Restore" }).click();

    const dialog = page.getByRole("dialog", {
      name: "Restore from your account",
    });
    const choices = dialog.getByRole("radio");

    /* Newest first, and picked. */
    await expect(choices.nth(1)).toBeVisible(forTheAnswer);
    await expect(choices.first()).toBeChecked();
    await expectAccessible(page);
    await choices.nth(1).check();
    await dialog
      .getByRole("button", { name: "Replace with this backup" })
      .click();
    await expect(page.getByText("Backup restored")).toBeVisible(forTheAnswer);
    await expect(dialog).toBeHidden();
    await page.reload({ waitUntil: "networkidle" });
    await expect(
      page.getByRole("textbox", { name: "Display name" }),
    ).toHaveValue("First", forTheAnswer);
  });

  test("deleting your account takes it and its Plays away for good, and what the device had comes back @phone", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    const theirs = uniquePlayName("Friend");
    const mine = uniquePlayName("Mine");
    const email = newTestEmail("delete");

    /* The device has a Play of its own before you log in on it. */
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: theirs,
      partner: null,
    });
    await logInToNewAccount(page, email);
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: mine,
      partner: null,
    });
    await waitForBackup(page);

    const dialog = await askToDelete(page);

    /* What goes is said in the body, and read out as the dialog opens. */
    await expect(dialog.locator('[data-slot="overlay-body"]')).toContainText(
      "deleted for good",
    );
    await expect(dialog).toHaveAccessibleDescription(/deleted for good/);
    await expectAccessible(page);

    /* Escape, a tap outside and the corner button all mean no. */
    const open = yourData(page).getByRole("button", { name: "Delete account" });

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
    await open.click();
    await page.mouse.click(5, 5);
    await expect(dialog).toBeHidden();
    await open.click();
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();

    /* The wrong password deletes nothing. */
    await open.click();

    const password = dialog.getByRole("textbox", { name: "Your password" });
    const confirm = dialog.getByRole("button", { name: "Delete account" });

    await password.fill("not-my-password");
    await confirm.click();
    await expect(dialog).toContainText(
      "That's not your password",
      forTheAnswer,
    );

    /* The right one ends on the front page, logged out. */
    await password.fill(testPassword);
    await confirm.click();
    await page.waitForURL((url) => url.pathname === "/");
    await expect(page.getByText("Your account is deleted")).toBeVisible();
    await expect(
      page.getByRole("banner").getByRole("link", { name: "Log in" }),
    ).toBeVisible();

    /* What the device had of its own is back, and a reload keeps it so. */
    await page.goto("/app/plays", { waitUntil: "networkidle" });
    await expect(page.getByText(theirs)).toBeVisible(forTheAnswer);
    await expect(page.getByText(mine)).toBeHidden();

    /* The login is gone. */
    await logIn(page, email);
    await expect(
      page.getByText("The email or password isn't right"),
    ).toBeVisible(forTheAnswer);
  });

  test("when the account can't be deleted, it says so and nothing is lost", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    const name = uniquePlayName("Still here");

    await logInToNewAccount(page, newTestEmail("delete-fails"));
    await startPlay(page, { game: "Pokémon Red, 1996", name, partner: null });
    await waitForBackup(page);
    await page.route("**/rest/v1/rpc/delete_account", (route) => route.abort());

    const dialog = await askToDelete(page);

    await dialog
      .getByRole("textbox", { name: "Your password" })
      .fill(testPassword);
    await dialog.getByRole("button", { name: "Delete account" }).click();
    await expect(dialog).toContainText(
      "Your account wasn't deleted",
      forTheAnswer,
    );
    await dialog.getByRole("button", { name: "Keep it" }).click();
    await page.goto("/app/plays", { waitUntil: "networkidle" });
    await expect(page.getByText(name)).toBeVisible(forTheAnswer);

    /* Its backups are still in the account. */
    await page.goto(settings.data, { waitUntil: "networkidle" });
    await yourData(page).getByRole("button", { name: "Restore" }).click();
    await expect(
      page
        .getByRole("dialog", { name: "Restore from your account" })
        .getByRole("radio")
        .first(),
    ).toBeVisible(forTheAnswer);
  });

  test("your other devices clear themselves once the account is deleted @phone", async ({
    browser,
    page,
  }) => {
    test.setTimeout(180_000);

    const email = newTestEmail("delete-everywhere");
    const name = uniquePlayName("Everywhere");
    const own = uniquePlayName("Was here first");

    await logInToNewAccount(page, email);
    await startPlay(page, { game: "Pokémon Red, 1996", name, partner: null });
    await waitForBackup(page);

    /* Two more devices hold the account; one had a Play of its own before. */
    const running = await browser.newContext({ storageState: newDevice });
    const expired = await browser.newContext({ storageState: newDevice });
    const second = await running.newPage();
    const third = await expired.newPage();

    try {
      await passTrainerStep(second);
      await passTourOffer(second);
      await startPlay(second, {
        game: "Pokémon Red, 1996",
        name: own,
        partner: null,
      });
      await passTrainerStep(third);
      await passTourOffer(third);

      for (const device of [second, third]) {
        await logIn(device, email);
        await device.waitForURL("**/app**");
        await device.goto("/app/plays", { waitUntil: "networkidle" });
        await expect(device.getByText(name)).toBeVisible(forTheAnswer);
      }

      /* A login that only ran out keeps the Plays: the account still exists. */
      const forgetLogin = () =>
        third.evaluate(() => {
          for (const key of Object.keys(localStorage))
            if (key.startsWith("sb-")) localStorage.removeItem(key);
        });
      const asked = third.waitForResponse("**/rpc/was_account_deleted");

      await forgetLogin();
      await third.reload({ waitUntil: "networkidle" });
      expect(await (await asked).json()).toBe(false);
      await expect(third.getByText(name)).toBeVisible(forTheAnswer);

      const dialog = await askToDelete(page);

      await dialog
        .getByRole("textbox", { name: "Your password" })
        .fill(testPassword);
      await dialog.getByRole("button", { name: "Delete account" }).click();
      await page.waitForURL((url) => url.pathname === "/");

      /* Watched from the start: the note is gone again after a few seconds. */
      const told = Promise.all(
        [second, third].map((device) =>
          expect(device.getByText("This account was deleted")).toBeVisible({
            timeout: 45_000,
          }),
        ),
      );

      /* Still logged in: the next backup fails, and it finds out why. */
      await rename(second, "Too late");
      /* Its login ran out: it finds out as it opens. */
      await third.reload();
      await told;

      for (const device of [second, third])
        await device.waitForURL((url) => url.pathname === "/");

      await second.goto("/app/plays", { waitUntil: "networkidle" });
      await expect(second.getByText(own)).toBeVisible(forTheAnswer);
      await expect(second.getByText(name)).toBeHidden();
    } finally {
      await running.close();
      await expired.close();
    }
  });
});
