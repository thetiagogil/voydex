import { chromium, expect, passTrainerStep, test } from "../support/test";

import { startPlay, uniquePlayName } from "../support/plays";

/*
 * A reload while the games download in the background. Each save writes the
 * database's files to the browser's storage, and a download changes them
 * many times a second: the storage was left holding files of two different
 * moments, and the device never opened again.
 *
 * It shows only in a browser that keeps its data on disk, where storage is
 * slow enough to fall behind. A test's usual browser keeps it in memory, so
 * this one opens its own.
 */

/* A game's own file, such as `/game-data/sv.4f1c….json.gz`. */
const gameFile = /\/game-data\/[a-z0-9]+\.[0-9a-f]+\.json\.gz$/;

test("a reload while the games download keeps the Play", async ({
  baseURL,
}, testInfo) => {
  /* Its own browser, a Play and half the games: longer than most tests. */
  test.setTimeout(120_000);

  const context = await chromium.launchPersistentContext(
    testInfo.outputPath("profile"),
    { baseURL, serviceWorkers: "block" },
  );

  try {
    const page = context.pages()[0] ?? (await context.newPage());
    let games = 0;

    page.on("requestfinished", (request) => {
      if (gameFile.test(new URL(request.url()).pathname)) games += 1;
    });
    await passTrainerStep(page);

    const name = uniquePlayName("Reload");

    await startPlay(page, { game: "Pokémon Red, 1996", name, partner: null });

    /* The Play's own game and the list came first: the rest are the background's. */
    await expect.poll(() => games, { timeout: 45_000 }).toBeGreaterThan(5);
    await page.reload();

    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible({
      timeout: 45_000,
    });
  } finally {
    await context.close();
  }
});
