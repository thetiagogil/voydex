import { createHash } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";

import { expect, test, type Page } from "../support/test";

import { newDevice } from "../support/accounts";
import { forTheAnswer } from "../support/actions";

/*
 * A new game data release downloads in the background and goes in the next
 * time the app opens. A device that can't take it keeps the one it has,
 * and says so (#320): the reason goes to the console, and a toast says its
 * game data is out of date, with Try again. A test makes the release:
 * the version list names a newer base file, which downloads or doesn't.
 */

const versionsUrl = "**/game-data/versions.json";
const failedLog =
  "The game data update failed. This device keeps the game data it has.";

const updateMessage = "New game data came out.";
const nextRelease = "voydex-next-game-data";

/* Serves a newer release: the same base file, written differently. */
const offerRelease = async (page: Page) => {
  const list = await page.request.get("/game-data/versions.json");
  const versions = (await list.json()) as {
    base: { bytes: number; hash: string; path: string };
    games: unknown[];
  };
  const base = await page.request.get(`/game-data/${versions.base.path}`);
  const json = `${gunzipSync(await base.body()).toString()} `;
  const hash = createHash("sha256").update(json).digest("hex");
  const body = gzipSync(json);

  versions.base = {
    ...versions.base,
    bytes: body.byteLength,
    hash,
    path: `base.${hash.slice(0, 16)}.json.gz`,
  };
  await page.route(versionsUrl, (route) => route.fulfill({ json: versions }));
  await page.route(`**/game-data/${versions.base.path}`, (route) =>
    route.fulfill({ body, contentType: "application/gzip" }),
  );

  /* The base, every game and its learnsets. */
  return 1 + versions.games.length * 2;
};

/* Serves a version list whose base file is a newer one that 404s. */
const offerBrokenRelease = (page: Page) =>
  page.route(versionsUrl, async (route) => {
    const response = await route.fetch();
    const versions = (await response.json()) as {
      base: { hash: string; path: string };
    };

    versions.base.hash = "0".repeat(64);
    /* Named the way a release names it, so the list reads as one. */
    versions.base.path = `base.${"0".repeat(16)}.json.gz`;
    await route.fulfill({ json: versions, response });
  });

const notice = (page: Page) =>
  page
    .locator("[data-sonner-toast]")
    .filter({ hasText: "Game data is out of date" });

/* A device set up on the current release, then offered a broken one. */
const openBehind = async (page: Page) => {
  const logged: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "warning") logged.push(message.text());
  });

  await page.goto("/app");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(notice(page)).toHaveCount(0);

  await offerBrokenRelease(page);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  return logged;
};

test.describe("Older game data", () => {
  test.use({ storageState: newDevice });

  test("says so, logs why, and brings the device up to date on Try again", async ({
    page,
  }) => {
    const logged = await openBehind(page);

    /* The background tries it a few seconds after the app opens. */
    await expect(notice(page)).toBeVisible(forTheAnswer);
    expect(logged.some((text) => text.includes(failedLog))).toBe(true);

    /* Still failing: the toast stays, with the reason. */
    await notice(page).getByRole("button", { name: "Try again" }).click();
    await expect(notice(page)).toContainText("Check your connection.");

    /* The release downloads again: the device is current. */
    await page.unroute(versionsUrl);
    await notice(page).getByRole("button", { name: "Try again" }).click();
    await expect(page.getByText("Game data is up to date")).toBeVisible();
    await expect(notice(page)).toHaveCount(0);

    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForTimeout(1000);
    await expect(notice(page)).toHaveCount(0);
  });

  test("downloads a new release behind the app and puts it in on the next open", async ({
    page,
  }) => {
    test.slow();

    const said: string[] = [];

    /* Every message the start screen shows, however short. */
    await page.exposeFunction("sayStartMessage", (text: string) => {
      said.push(text);
    });
    await page.addInitScript((message) => {
      new MutationObserver(() => {
        if (document.body?.textContent?.includes(message)) {
          void (
            window as unknown as { sayStartMessage: (text: string) => void }
          ).sayStartMessage(message);
        }
      }).observe(document, {
        characterData: true,
        childList: true,
        subtree: true,
      });
    }, updateMessage);

    await page.goto("/app");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible(
      forTheAnswer,
    );
    await page.waitForFunction(
      () => Number(document.documentElement.dataset.downloadsWritten ?? 0) > 0,
      undefined,
      { timeout: 45_000 },
    );

    /* The open that finds it neither waits nor says anything. */
    const files = await offerRelease(page);

    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect
      .poll(
        () =>
          page.evaluate(
            async (name) => (await (await caches.open(name)).keys()).length,
            nextRelease,
          ),
        { timeout: 45_000 },
      )
      .toBe(files);
    expect(said).toEqual([]);

    /* The next one puts it in, with nothing to download. */
    let downloads = 0;

    await page.route("**/game-data/*.json.gz", (route) => {
      downloads += 1;

      return route.abort();
    });
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible(
      forTheAnswer,
    );
    expect(said).not.toEqual([]);
    expect(downloads).toBe(0);
    /* Its files go once the update is written. */
    await expect
      .poll(() => page.evaluate((name) => caches.has(name), nextRelease), {
        timeout: 45_000,
      })
      .toBe(false);

    /* And it is said once: the open after it has nothing to do. */
    said.length = 0;
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(said).toEqual([]);
    await expect(notice(page)).toHaveCount(0);
  });

  test("stays quiet for the visit after Not now", async ({ page }) => {
    await openBehind(page);

    await expect(notice(page)).toBeVisible(forTheAnswer);
    await notice(page).getByRole("button", { name: "Not now" }).click();
    await expect(notice(page)).toHaveCount(0);

    /* Moving between tabs doesn't bring it back. */
    await page.getByRole("link", { name: "Plays" }).first().click();
    await expect(page).toHaveURL(/\/app\/plays/);
    await page.waitForTimeout(1000);
    await expect(notice(page)).toHaveCount(0);
  });
});
