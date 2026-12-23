import { expect, test, type Page, type Route } from "../support/test";

import { newDevice } from "../support/accounts";
import { forTheAnswer } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";

/*
 * The games a device should have download on their own, a few seconds after
 * the app opens or a save lands, with nothing on screen: every game and
 * every game's learnsets. Learnsets that didn't download with their game
 * are the case a test can make: a Play's learnsets download is cut off,
 * then the app picks it up by itself.
 */

/* A game's own file, such as `/game-data/sv.4f1c….json.gz`. */
const gameFile = /\/game-data\/([a-z0-9]+)\.[0-9a-f]+\.json\.gz$/;

/* Each game the page downloaded, by its file's slug. */
const watchGames = (page: Page) => {
  const fetched = new Set<string>();

  page.on("requestfinished", (request) => {
    const slug = gameFile.exec(new URL(request.url()).pathname)?.[1];

    if (slug && slug !== "base") fetched.add(slug);
  });

  return fetched;
};

/* Waits for the background's next files to be kept on the device. */
const waitForDownloadsWritten = (page: Page) =>
  page.waitForFunction(
    () => Number(document.documentElement.dataset.downloadsWritten ?? 0) > 0,
    undefined,
    { timeout: 45_000 },
  );

const learnsets = "**/game-data/*-learnsets.*.json.gz";

/*
 * The list of pictures to keep offline, cut to three, so a test counts the
 * same ones whichever images site the app was built for: the stand-in or
 * the real one, with its thousands. `bytes` is how heavy the list says they
 * are.
 */
const listThreePictures = (page: Page, bytes: number) =>
  page.route("**/offline-images.json*", (route) =>
    route.fulfill({
      contentType: "application/json",
      headers: { "Access-Control-Allow-Origin": "*" },
      json: {
        bytes,
        files: [
          ["pokemon/home/md/bulbasaur.webp", "000000000001"],
          ["pokemon/home/md/pikachu.webp", "000000000002"],
          ["pokemon/home/sm/pikachu.webp", "000000000003"],
        ],
      },
    }),
  );

/* Every learnsets file the page asks for, and how it went. */
const watchLearnsets = (page: Page) => {
  const asked: { ok: boolean; url: string }[] = [];

  page.on("requestfinished", (request) => {
    if (request.url().includes("-learnsets.")) {
      asked.push({ ok: true, url: request.url() });
    }
  });
  page.on("requestfailed", (request) => {
    if (request.url().includes("-learnsets.")) {
      asked.push({ ok: false, url: request.url() });
    }
  });

  return asked;
};

test.describe("Background game downloads", () => {
  test.use({ storageState: newDevice });

  test("bring every game and its learnsets, so New Play starts one never opened without downloading anything", async ({
    page,
  }) => {
    const fetched = watchGames(page);
    const asked = watchLearnsets(page);
    const versions = (await (
      await page.request.get("/game-data/versions.json")
    ).json()) as { games: { slug: string }[] };

    await listThreePictures(page, 3_000);
    await page.goto("/app");
    /*
     * A new device's first open makes its database and passes the trainer
     * step, which saves and gets every tab ready before Home shows: device
     * work, waited for as a save is.
     */
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible(
      forTheAnswer,
    );
    await waitForDownloadsWritten(page);

    const slugs = versions.games.map((game) => game.slug).sort();

    expect([...fetched].sort()).toEqual(slugs);
    expect(asked.every((item) => item.ok)).toBe(true);
    expect(
      asked
        .map(
          (item) => /\/game-data\/([a-z0-9]+)-learnsets\./.exec(item.url)?.[1],
        )
        .sort(),
    ).toEqual(slugs);

    /*
     * Once everything is on the device the bar's status goes, and Settings
     * counts every part, pictures too.
     */
    await expect(page.locator("[data-offline-status]")).toHaveCount(0, {
      timeout: 30_000,
    });
    await page.goto("/app/settings");

    const row = page
      .getByText("Offline data", { exact: true })
      .locator("..")
      .locator("..");

    await expect(
      page.getByText(
        "Everything is on this device. Voydex works without the internet.",
      ),
    ).toBeVisible();
    await row.getByRole("button", { name: "Details" }).click();

    const dialog = page.getByRole("dialog", { name: "Offline data" });

    await expect(
      dialog.getByText("Everything is on this device."),
    ).toBeVisible();
    await expect(
      dialog.getByText(`${slugs.length} of ${slugs.length}`),
    ).toHaveCount(2);
    /* The three pictures on the list. */
    await expect(dialog.getByText(/^3 of 3/)).toBeVisible();
    await page.keyboard.press("Escape");

    /* Nothing downloads any more: Scarlet starts from the device. */
    let refused = 0;
    const refuse = (route: Route) => {
      refused += 1;

      return route.abort();
    };

    await page.route(gameFile, refuse);
    await page.route(learnsets, refuse);
    await startPlay(page, {
      game: "Pokémon Scarlet, 2022",
      name: uniquePlayName("Every game"),
      partner: null,
    });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(refused).toBe(0);
  });

  test("show the bar's status with the bar after a reload, the pictures weighing most of the figure", async ({
    page,
  }) => {
    /*
     * A picture list as heavy as the real one (about 40 MB) whose pictures
     * never come, so the games and moves are in and the pictures wait.
     */
    await listThreePictures(page, 40_000_000);
    await page.route("**/pokemon/home/**", (route) => route.abort());
    /* When the bar and its status first show, from the page's own start. */
    await page.addInitScript(() => {
      const seen: { bar?: number; status?: number } = {};

      (window as unknown as { barSeen: typeof seen }).barSeen = seen;
      new MutationObserver(() => {
        if (
          seen.bar === undefined &&
          document.querySelector('[aria-label="You"]')
        ) {
          seen.bar = performance.now();
        }
        if (
          seen.status === undefined &&
          document.querySelector("[data-offline-status]")
        ) {
          seen.status = performance.now();
        }
      }).observe(document, { childList: true, subtree: true });
    });

    await page.goto("/app");
    /*
     * A new device's first open makes its database and passes the trainer
     * step, which saves and gets every tab ready before Home shows: device
     * work, waited for as a save is.
     */
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible(
      forTheAnswer,
    );
    await waitForDownloadsWritten(page);

    const status = page.locator("[data-offline-status]");
    const figure = async () =>
      Number(
        /(\d+)%$/.exec((await status.getAttribute("aria-label")) ?? "")?.[1],
      );

    /*
     * Every game and its moves are a few megabytes of the forty-odd: the
     * figure is low, not two parts of three.
     */
    await expect(status).toHaveAttribute(
      "aria-label",
      /^Offline data: downloading, \d+%$/,
    );
    await expect.poll(figure).toBeGreaterThan(0);
    expect(await figure()).toBeLessThan(30);

    await page.reload();
    await expect(status).toBeVisible();

    const seen = await page.evaluate(
      () =>
        (window as unknown as { barSeen: { bar?: number; status?: number } })
          .barSeen,
    );

    /* With the bar, where it stood: not after the background's first run. */
    expect((seen.status ?? Infinity) - (seen.bar ?? 0)).toBeLessThan(1000);
    expect(await figure()).toBeLessThan(30);
  });

  test("pick up a game's learnsets that didn't download, then leave it be", async ({
    page,
  }) => {
    const asked = watchLearnsets(page);

    /*
     * On mobile data, so only the games in use download: the run is this
     * Play's learnsets alone, not every other game's too.
     */
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "connection", {
        value: { type: "cellular" },
      });
    });
    await page.route(learnsets, (route) => route.abort());
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Background"),
      partner: null,
    });

    /* New Play's try, then the background's after the save. */
    await expect
      .poll(() => asked.length, { timeout: 20_000 })
      .toBeGreaterThanOrEqual(2);
    expect(asked.every((item) => !item.ok)).toBe(true);

    await page.unroute(learnsets);
    asked.length = 0;
    await page.reload();

    /* Nothing waits on it: the Play is there before the download starts. */
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect
      .poll(() => asked.filter((item) => item.ok).length, { timeout: 20_000 })
      .toBe(1);
    /* Kept on the device before the next reload, not only fetched. */
    await waitForDownloadsWritten(page);

    asked.length = 0;
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    /* Past the background's start: it found nothing missing. */
    await page.waitForTimeout(6000);
    expect(asked).toEqual([]);
  });
});
