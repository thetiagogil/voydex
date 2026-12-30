import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { waitForAction } from "../support/actions";
import { newTestEmail } from "../support/accounts";
import { createAccount, logIn, waitForFirstBackup } from "../support/auth";

/* These tests are about the step itself: nothing passes it for them. */
test.use({ trainerStep: "stop" });

const trainerStep = (page: Page) =>
  page.getByRole("form", { name: "Your trainer" });

const pickedIcons = (page: Page) =>
  trainerStep(page)
    .getByRole("group", { name: "Your icon" })
    .locator('button[aria-pressed="true"]');

/* Continue, and wait until the save is on the device. */
const finishStep = async (page: Page) => {
  const saved = waitForAction(page);

  await trainerStep(page).getByRole("button", { name: "Continue" }).click();
  await saved;
  await expect(trainerStep(page)).toBeHidden();
};

test.describe("Trainer step", () => {
  test("a new device picks a trainer before the app opens, with Ash and a starter ready @phone", async ({
    page,
  }) => {
    await page.goto("/app");

    const step = trainerStep(page);

    await expect(step).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Your trainer" }),
    ).toBeVisible();
    /* The app waits behind it: no bars, no Home. */
    await expect(page.getByRole("navigation")).toHaveCount(0);
    await expect(
      step.getByRole("textbox", { name: "Display name" }),
    ).toHaveValue("Ash");
    await expect(
      step.getByRole("textbox", { name: "Default trainer name" }),
    ).toHaveValue("Ash");
    /* One starter is picked already, and tapping it again keeps it. */
    await expect(pickedIcons(page)).toHaveCount(1);
    await pickedIcons(page).click();
    await expect(pickedIcons(page)).toHaveCount(1);
    await expectAccessible(page);

    /* Continue as it is: Ash, with the starter it picked. */
    const starter = await pickedIcons(page).getAttribute("aria-label");

    await finishStep(page);
    /* A phone opens on its Plays tab: your trainer card is on You. */
    const isPhone = (page.viewportSize()?.width ?? 0) < 768;
    const trainerCard = page.getByRole("region", { name: "Your trainer card" });

    if (isPhone) {
      await expect(
        page.getByRole("heading", { name: "Your first Play starts here" }),
      ).toBeVisible();
      await page.goto("/app/you");
    }

    await expect(trainerCard).toContainText("Ash");

    /* It doesn't come back: the next visit opens the app. */
    await page.reload();
    await expect(trainerCard).toContainText("Ash");
    await expect(trainerStep(page)).toHaveCount(0);

    /* A phone opens Settings' Profile as a page of its own. */
    await page.goto("/app/settings?section=profile");
    const profile = page.getByRole("form", { name: "Profile" });

    await expect(
      profile.getByRole("textbox", { name: "Display name" }),
    ).toHaveValue("Ash");
    await expect(
      profile.getByRole("textbox", { name: "Default trainer name" }),
    ).toHaveValue("Ash");
    await expect(
      profile
        .getByRole("group", { name: "Your icon" })
        .getByRole("button", { name: starter ?? "" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("a new device picks its trainer while it gets ready @phone", async ({
    page,
  }) => {
    /* Held open: the device can't be ready while its own files wait. */
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });

    await page.route("**/local-db/**", async (route) => {
      await held;
      await route.continue().catch(() => undefined);
    });
    await page.goto("/app", { waitUntil: "commit" });

    const step = trainerStep(page);

    await step.getByRole("textbox", { name: "Display name" }).fill("Misty");
    await step.getByRole("button", { name: "Continue" }).click();

    /* Too early: the start screen takes over until it is ready. */
    const start = page
      .getByRole("status")
      .filter({ has: page.getByRole("progressbar") });

    await expect(start).toBeVisible();
    await expect(step).toBeHidden();
    await expect(page.getByRole("navigation")).toHaveCount(0);

    release();

    await expect(page.getByRole("navigation").first()).toBeVisible();
    await expect(step).toHaveCount(0);

    await page.goto("/app/settings?section=profile");
    await expect(
      page
        .getByRole("form", { name: "Profile" })
        .getByRole("textbox", { name: "Display name" }),
    ).toHaveValue("Misty");
  });

  test("a new device downloads what Home needs beside its database, each file once", async ({
    page,
  }) => {
    /* The database's own files are the big ones: held, as a slow line would. */
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const asked = { base: 0, games: 0, schema: 0 };

    page.on("request", (request) => {
      const { pathname } = new URL(request.url());

      if (pathname === "/local-db/schema.sql.gz") asked.schema += 1;
      if (/^\/game-data\/base\.[0-9a-f]+\.json\.gz$/.test(pathname)) {
        asked.base += 1;
      }
      if (pathname === "/codex-data/game-catalogue.json.gz") asked.games += 1;
    });
    await page.route("**/local-db/engine/**", async (route) => {
      await held;
      await route.continue().catch(() => undefined);
    });
    await page.goto("/app", { waitUntil: "commit" });
    await expect(trainerStep(page)).toBeVisible();

    /* Asked for while the database is still on its way, not after it. */
    await expect.poll(() => asked).toEqual({ base: 1, games: 1, schema: 1 });

    release();
    await finishStep(page);
    await expect(page.getByRole("navigation").first()).toBeVisible();
    expect(asked).toEqual({ base: 1, games: 1, schema: 1 });
  });

  test("a new device that comes in through Log in still picks its trainer", async ({
    page,
  }) => {
    await page.goto("/login");
    /* The page opens the device: it is there before the app asks for it. */
    await expect
      .poll(() =>
        page.evaluate(async () =>
          (await indexedDB.databases()).some(({ name }) =>
            name?.startsWith("/pglite/voydex"),
          ),
        ),
      )
      .toBe(true);
    await page
      .getByRole("link", { name: "Continue without an account" })
      .click();
    await finishStep(page);
    await expect(
      page.getByRole("heading", { name: "Your first Play starts here" }),
    ).toBeVisible();
  });

  test("the trainer name follows the display name until you change it", async ({
    page,
  }) => {
    await page.goto("/app");

    const step = trainerStep(page);
    const displayName = step.getByRole("textbox", { name: "Display name" });
    const trainerName = step.getByRole("textbox", {
      name: "Default trainer name",
    });

    await displayName.fill("Misty");
    await expect(trainerName).toHaveValue("Misty");

    await trainerName.fill("Red");
    await displayName.fill("Mia");
    await expect(trainerName).toHaveValue("Red");

    /* Names stop at their limits: 12 for a trainer, as in the games. */
    await trainerName.clear();
    await trainerName.pressSequentially("Abcdefghijklmnop");
    await expect(trainerName).toHaveValue("Abcdefghijkl");
    await displayName.clear();
    await displayName.pressSequentially("A".repeat(30));
    await expect(displayName).toHaveValue("A".repeat(24));
    await trainerName.fill("Red");
    await displayName.fill("Mia");

    await step
      .getByRole("group", { name: "Your icon" })
      .getByRole("button", { name: "Squirtle" })
      .click();
    await expect(pickedIcons(page)).toHaveAccessibleName("Squirtle");
    await finishStep(page);

    /* A phone opens Settings' Profile as a page of its own. */
    await page.goto("/app/settings?section=profile");
    const profile = page.getByRole("form", { name: "Profile" });

    await expect(
      profile.getByRole("textbox", { name: "Display name" }),
    ).toHaveValue("Mia");
    await expect(
      profile.getByRole("textbox", { name: "Default trainer name" }),
    ).toHaveValue("Red");
    await expect(
      profile
        .getByRole("group", { name: "Your icon" })
        .getByRole("button", { name: "Squirtle" }),
    ).toHaveAttribute("aria-pressed", "true");

    /* New Play starts with the trainer name. */
    await page.goto("/app?new=1");
    const dialog = page.getByRole("dialog", { name: "New Play" });

    await dialog.getByRole("option", { name: "Pokémon Red, 1996" }).click();
    await dialog.getByRole("button", { name: "Next" }).click();
    await dialog.getByRole("button", { name: "Decide later" }).click();
    await expect(
      dialog.getByRole("textbox", { name: "Trainer name" }),
    ).toHaveValue("Red");
  });

  test("a blank name keeps you on the step", async ({ page }) => {
    await page.goto("/app");

    const step = trainerStep(page);

    /* Spaces get past the browser's own check, not past the app's. */
    await step.getByRole("textbox", { name: "Display name" }).fill("   ");
    await step.getByRole("button", { name: "Continue" }).click();
    await expect(step.getByRole("alert")).toHaveText("Type a display name.");
    await expect(step).toBeVisible();

    await page.reload();
    await expect(trainerStep(page)).toBeVisible();
  });

  test("an account with no backup picks its trainer after logging in", async ({
    page,
  }) => {
    /* The device has its own trainer first. */
    await page.goto("/app");
    await finishStep(page);

    const email = newTestEmail("trainer-step");

    await createAccount(email);
    await logIn(page, email);
    await page.waitForURL("**/app");

    const step = trainerStep(page);

    await expect(step).toBeVisible();
    await step.getByRole("textbox", { name: "Display name" }).fill("Brock");
    await finishStep(page);
    await expect(
      page.getByRole("region", { name: "Your trainer card" }),
    ).toContainText("Brock");
  });

  test("a logged-in device that lost its data gets its trainer back, and is never asked for one", async ({
    page,
  }) => {
    await page.goto("/app");
    await finishStep(page);

    const email = newTestEmail("trainer-lost");

    await createAccount(email);
    await logIn(page, email);
    await page.waitForURL("**/app");
    await trainerStep(page)
      .getByRole("textbox", { name: "Display name" })
      .fill("Brock");
    await finishStep(page);
    await waitForFirstBackup(page);

    /* The browser drops the device's databases, but not the login. */
    await page.goto("/");
    await page.evaluate(async () => {
      for (const { name } of await indexedDB.databases()) {
        await new Promise<void>((resolve, reject) => {
          const request = indexedDB.deleteDatabase(name ?? "");

          request.onsuccess = () => resolve();
          request.onerror = () => reject(request.error);
        });
      }
    });

    await page.addInitScript(() => {
      const seen = window as unknown as { trainerAsked: boolean };

      seen.trainerAsked = false;
      new MutationObserver(() => {
        if (document.querySelector("form[aria-label='Your trainer']")) {
          seen.trainerAsked = true;
        }
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto("/app");
    await expect(
      page.getByRole("region", { name: "Your trainer card" }),
    ).toContainText("Brock");
    expect(
      await page.evaluate(
        () => (window as unknown as { trainerAsked: boolean }).trainerAsked,
      ),
    ).toBe(false);
  });

  test("Settings never leaves a name empty", async ({ page }) => {
    await page.goto("/app");
    await finishStep(page);
    await page.goto("/app/settings");

    const profile = page.getByRole("form", { name: "Profile" });

    await profile.getByRole("textbox", { name: "Display name" }).fill("  ");
    await profile.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Type a display name.")).toBeVisible();

    /* Nothing was saved: the name is still Ash after a reload. */
    await page.reload();
    await expect(
      page
        .getByRole("form", { name: "Profile" })
        .getByRole("textbox", { name: "Display name" }),
    ).toHaveValue("Ash");
  });
});
