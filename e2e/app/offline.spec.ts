import { expect, test, type Page } from "../support/test";

import { newDevice, newTestEmail } from "../support/accounts";
import { ageLogin, logInToNewAccount } from "../support/auth";
import { startPlay, uniquePlayName } from "../support/plays";

/*
 * After one online visit the app opens with no connection (#274): its pages
 * and scripts come from the service worker's copy, and your data and
 * installed games from the device database. Only the built app has a
 * service worker, so these run against `npm run build` then `npm run start`
 * (GitHub does); `next dev` skips them.
 */

test.use({ serviceWorkers: "allow", storageState: newDevice });

test.beforeEach(async ({ request }) => {
  const worker = await request.get("/sw.js");

  test.skip(
    !worker.ok(),
    "Only the built app has a service worker: npm run build, then npm run start.",
  );
});

/* Waits until the worker has kept the whole release and runs this page. */
const waitForOfflineCopy = (page: Page) =>
  page.evaluate(async () => {
    await navigator.serviceWorker.ready;

    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener("controllerchange", resolve, {
          once: true,
        }),
      );
    }
  });

const pageHeading = (page: Page) =>
  page.getByRole("heading", { level: 1 }).first();

/* The offline page's own words (the device's offline screen has the same title). */
const notKept = (page: Page) =>
  page.getByText("This page hasn't been opened on this device yet");

test.describe("Offline", () => {
  test("a Play and the app's pages open with no connection", async ({
    context,
    page,
  }) => {
    test.slow();

    const name = uniquePlayName("Offline run");

    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name,
      partner: "Squirtle",
    });
    const playUrl = page.url();

    await waitForOfflineCopy(page);
    await context.setOffline(true);

    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

    /* Moving between a Play's views reads their kept data files. */
    await page
      .getByRole("navigation", { name: "Play sections" })
      .getByRole("link", { name: "History" })
      .click();
    await expect(page).toHaveURL(/\/app\/plays\/play\/history\?id=/);
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

    for (const path of [
      "/app",
      "/app/plays",
      "/app/plans",
      "/app/library",
      "/app/collection",
      "/app/settings",
      "/app/codex/pokemon",
    ]) {
      await page.goto(path);
      await expect(pageHeading(page), path).toBeVisible();
      await expect(
        page.getByRole("heading", { level: 1, name: "You're offline" }),
        path,
      ).toBeHidden();
    }

    await page.goto(playUrl);
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  });

  test("logged in, the app opens at once however long ago you used it", async ({
    context,
    page,
  }) => {
    test.slow();

    const email = newTestEmail("offline-open");

    await logInToNewAccount(page, email);
    await waitForOfflineCopy(page);
    await page.goto("/app/settings?section=account");
    await expect(page.getByText(email).first()).toBeVisible();

    /* Its login is due to be renewed, which needs the network. */
    await ageLogin(page);
    await context.setOffline(true);
    await page.reload();
    /* Supabase gives up after about 25 seconds: the app never waits for it. */
    await expect(page.getByText(email).first()).toBeVisible({
      timeout: 10_000,
    });
    await page.waitForTimeout(30_000);
    await expect(page.getByText(email).first()).toBeVisible();
  });

  test("a page never opened says it isn't saved, and one opened before opens", async ({
    context,
    page,
  }) => {
    await page.goto("/app/codex/pokemon/pikachu");
    await expect(
      page.getByRole("heading", { level: 1, name: "Pikachu" }),
    ).toBeVisible();
    await waitForOfflineCopy(page);
    /* Kept once the worker runs the page: open it again online. */
    await page.reload();
    await expect(
      page.getByRole("heading", { level: 1, name: "Pikachu" }),
    ).toBeVisible();

    await context.setOffline(true);

    await page.goto("/app/codex/pokemon/mewtwo");
    await expect(
      page.getByRole("heading", { level: 1, name: "You're offline" }),
    ).toBeVisible();
    await expect(notKept(page)).toBeVisible();

    await page.goto("/app/codex/pokemon/pikachu");
    await expect(
      page.getByRole("heading", { level: 1, name: "Pikachu" }),
    ).toBeVisible();

    await context.setOffline(false);
    await page.goto("/app/codex/pokemon/mewtwo");
    await expect(
      page.getByRole("heading", { level: 1, name: "Mewtwo" }),
    ).toBeVisible();
  });

  test("a Codex Pokémon opened before opens from its kept copy, with no download", async ({
    context,
    page,
  }) => {
    const pikachu = page.getByRole("heading", { level: 1, name: "Pikachu" });

    await page.goto("/app/codex/pokemon/pikachu");
    await expect(pikachu).toBeVisible();
    await waitForOfflineCopy(page);
    /* Kept once the worker runs the page: open it again. */
    await page.reload();
    await expect(pikachu).toBeVisible();

    /*
     * What the worker itself asks the network for, from here on: this app's
     * own files (pictures come from the images site). A link's prefetch
     * isn't the page being opened, and is never kept.
     */
    const asked: Promise<string | null>[] = [];

    context.on("request", (request) => {
      const { origin, pathname } = new URL(request.url());

      if (
        !request.serviceWorker() ||
        origin !== new URL(page.url()).origin ||
        !pathname.includes("pikachu")
      ) {
        return;
      }

      asked.push(
        request.allHeaders().then(
          (headers) =>
            "next-router-prefetch" in headers ||
            "next-router-segment-prefetch" in headers
              ? null
              : pathname,
          () => pathname,
        ),
      );
    });

    /* After a reload, and coming back to it from another page. */
    await page.reload();
    await expect(pikachu).toBeVisible();
    await page.goto("/app/codex/pokemon");
    await page.goto("/app/codex/pokemon/pikachu");
    await expect(pikachu).toBeVisible();

    expect((await Promise.all(asked)).filter(Boolean)).toEqual([]);
  });
});
