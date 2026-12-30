import { expect, test, type Page } from "../support/test";

import { waitForAction } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";

/*
 * Counts the queries the page sends the device database's worker (each is
 * one message), so a test can tell a tab that read the device from one
 * that was ready.
 */
const countQueries = (page: Page) =>
  page.addInitScript(() => {
    const counted = window as unknown as { voydexQueries: number };
    const post = Worker.prototype.postMessage;

    counted.voydexQueries = 0;
    Worker.prototype.postMessage = function (
      this: Worker,
      ...args: Parameters<Worker["postMessage"]>
    ) {
      if ((args[0] as { type?: string } | null)?.type === "voydex-query") {
        counted.voydexQueries += 1;
      }

      return post.apply(this, args as [unknown, StructuredSerializeOptions]);
    } as Worker["postMessage"];
  });

const queries = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { voydexQueries: number }).voydexQueries,
  );

/* Waits until nothing has read the device for two seconds. */
const waitForQuiet = (page: Page) =>
  expect
    .poll(
      async () => {
        const before = await queries(page);

        await page.waitForTimeout(2000);

        return (await queries(page)) - before;
      },
      { timeout: 30_000 },
    )
    .toBe(0);

/* The bar's tabs: Planner opens Plans. */
const tabs = ["/app/plays", "/app/plans", "/app/statistics", "/app"];

/*
 * Follows the link to `href` (path and query) on the page and says whether
 * the next page had to wait: whether its loading state was drawn, even for
 * one change, before the page itself.
 */
const waitsBeforeShowing = (page: Page, href: string) =>
  page.evaluate(
    (href) =>
      new Promise<boolean>((resolve, reject) => {
        const target = new URL(href, location.origin);
        const anchor = [
          ...document.querySelectorAll<HTMLAnchorElement>("a[href]"),
        ].find((candidate) => {
          const url = new URL(candidate.href);

          return (
            url.pathname === target.pathname && url.search === target.search
          );
        });

        if (!anchor) {
          reject(new Error(`No link to ${href} on the page.`));
          return;
        }

        const main = () => document.querySelector("main");
        /* A button still busy on the page being left isn't the next page waiting. */
        const loading = () =>
          Boolean(
            main()?.querySelector(
              "[aria-busy='true']:not([data-slot='button'])",
            ),
          );
        const shown = () => main()?.innerText.trim() ?? "";
        const left = shown();
        let waited = false;
        const observer = new MutationObserver(() => {
          if (loading()) {
            waited = true;
            return;
          }

          if (
            location.pathname === target.pathname &&
            shown() &&
            shown() !== left
          ) {
            observer.disconnect();
            resolve(waited);
          }
        });

        setTimeout(() => {
          observer.disconnect();
          reject(
            new Error(
              `${href} didn't show: at ${location.pathname}${location.search}, showing "${shown().slice(0, 80)}".`,
            ),
          );
        }, 10_000);
        observer.observe(document.body, {
          attributes: true,
          characterData: true,
          childList: true,
          subtree: true,
        });
        anchor.click();
      }),
    href,
  );

/*
 * Goes through every tab from the bar; none may have to wait. A computer
 * opens Plans from the Planner menu, whose page file is fetched as the menu
 * opens: the moment a person takes to pick.
 */
const switchTabsWithoutWaiting = async (page: Page) => {
  for (const tab of tabs) {
    const menu = page
      .getByRole("navigation", { name: "Main" })
      .getByRole("button", { name: "Planner" });

    if (tab === "/app/plans" && (await menu.isVisible())) {
      await menu.click();
      await expect(
        page.getByRole("link", { name: /^Plans The teams/ }),
      ).toBeVisible();
      await page.waitForTimeout(500);
    }

    expect(
      await waitsBeforeShowing(page, tab),
      `${tab} waited on the device`,
    ).toBe(false);
  }
};

test.describe("Ready tabs", () => {
  /*
   * A tab is ready when its page file is prefetched and its read is in. Only
   * the built app prefetches pages (`next dev` fetches each on the tap, so
   * every tab shows its loading state): these run against `npm run build`
   * then `npm run start` (GitHub does); `next dev` skips them.
   */
  test.beforeEach(async ({ request }) => {
    const built = await request.get("/sw.js");

    test.skip(
      !built.ok(),
      "Only the built app prefetches pages: npm run build, then npm run start.",
    );
  });

  test("every tab is ready once the app opens, and again after a save", async ({
    page,
  }) => {
    await countQueries(page);
    const name = uniquePlayName("Ready tabs");
    const playId = await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name,
      partner: null,
    });

    /*
     * The Planner's newest game on the device first: a game added gets
     * every tab ready again, which the test would race.
     */
    await page.goto("/app/planner", { waitUntil: "networkidle" });
    await waitForQuiet(page);

    /* Opening the app gets every tab ready behind the start screen. */
    await page.goto(`/app/plays/play/settings?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await waitForQuiet(page);
    await switchTabsWithoutWaiting(page);

    /* A Play on Home's shelf opens without waiting, from the Plays list too. */
    expect(
      await waitsBeforeShowing(page, "/app/plays"),
      "it waited on the device",
    ).toBe(false);
    expect(
      await waitsBeforeShowing(page, `/app/plays/play?id=${playId}`),
      "the Play waited on the device",
    ).toBe(false);

    /* The Play's sections get ready while it is open. */
    await waitForQuiet(page);
    expect(
      await waitsBeforeShowing(page, `/app/plays/play/settings?id=${playId}`),
      "the Play's Settings waited on the device",
    ).toBe(false);

    /* A save: the tabs get ready again in the background, with it. */
    const general = page.getByRole("region", { name: "General" });
    const saved = waitForAction(page);

    await general
      .getByRole("group", { name: "Status" })
      .getByRole("button", { name: "Paused" })
      .click();
    await general.getByRole("button", { name: "Save" }).click();
    await saved;
    await waitForQuiet(page);
    await switchTabsWithoutWaiting(page);

    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { exact: true, name: "Plays" })
      .click();
    await expect(
      page
        .getByRole("region", { name: "Play library" })
        .getByText("Paused", { exact: true }),
    ).toBeVisible();
  });

  test("right after a change a tab shows what it had, then the new data", async ({
    page,
  }) => {
    await countQueries(page);
    const name = uniquePlayName("Right after");
    const playId = await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name,
      partner: null,
    });

    await page.goto(`/app/plays/play/settings?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await waitForQuiet(page);

    /* Paused, and straight to Plays: its new read has only just started. */
    const general = page.getByRole("region", { name: "General" });
    const saved = waitForAction(page);

    await general
      .getByRole("group", { name: "Status" })
      .getByRole("button", { name: "Paused" })
      .click();
    await general.getByRole("button", { name: "Save" }).click();
    await saved;
    /* A change in another tab, as this one hears of it. */
    await page.evaluate(() => {
      const channel = new BroadcastChannel("voydex-local-db-changes");

      channel.postMessage({ type: "changed" });
      channel.close();
    });
    expect(
      await waitsBeforeShowing(page, "/app/plays"),
      "Plays showed its loading state",
    ).toBe(false);
    await expect(
      page
        .getByRole("region", { name: "Play library" })
        .getByText("Paused", { exact: true }),
    ).toBeVisible();
  });

  test("a form opened right after a change starts from the new values", async ({
    page,
  }) => {
    const name = uniquePlayName("Old name");
    const renamed = uniquePlayName("New name");
    const playId = await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name,
      partner: null,
    });
    const settings = `/app/plays/play/settings?id=${playId}`;
    const playName = page
      .getByRole("region", { name: "General" })
      .getByRole("textbox", { name: "Play name" });

    /* Its Settings were open once: the app has what they showed. */
    await page.goto(settings, { waitUntil: "networkidle" });
    await expect(playName).toHaveValue(name);

    /* Renamed from the Plays list. */
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { exact: true, name: "Plays" })
      .click();
    await page.getByRole("button", { name: `${name}: more actions` }).click();
    await page.getByRole("menuitem", { name: "Rename" }).click();

    const dialog = page.getByRole("dialog", { name: "Rename Play" });

    await dialog.getByRole("textbox", { name: "Play name" }).fill(renamed);
    await dialog.getByRole("button", { name: "Rename" }).click();
    await expect(dialog).toBeHidden();

    /* Straight back to its Settings, before the app read them again. */
    await page.evaluate((href) => {
      (
        window as unknown as { next: { router: { push(to: string): void } } }
      ).next.router.push(href);
    }, settings);
    await expect(playName).toHaveValue(renamed);
    await expect(
      page.getByRole("heading", { level: 1, name: renamed }),
    ).toBeVisible();
    await expect(page.getByText("Unsaved changes")).toBeHidden();
  });

  test("a Play not opened in this visit reads as its card is pressed, and opens without waiting", async ({
    page,
  }) => {
    await countQueries(page);

    const first = await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: uniquePlayName("Pressed"),
      partner: null,
    });

    /* A newer Play takes Continue, the one Play the app reads by itself. */
    await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: uniquePlayName("Newer"),
      partner: null,
    });
    await page.goto("/app/plays", { waitUntil: "networkidle" });
    await waitForQuiet(page);

    const card = page.locator(`main a[href$="/app/plays/play?id=${first}"]`);
    const before = await queries(page);

    await card.scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      const seen = window as unknown as { voydexWaited: boolean };

      seen.voydexWaited = false;
      new MutationObserver(() => {
        if (
          document.querySelector(
            "main [aria-busy='true']:not([data-slot='button'])",
          )
        ) {
          seen.voydexWaited = true;
        }
      }).observe(document.body, {
        attributeFilter: ["aria-busy"],
        attributes: true,
        childList: true,
        subtree: true,
      });
    });

    /* A press, held as long as a slow click: the read starts with it. */
    await card.hover();
    await page.mouse.down();
    await expect.poll(() => queries(page)).toBeGreaterThan(before);
    await waitForQuiet(page);
    await page.mouse.up();

    await expect(page).toHaveURL(new RegExp(`/app/plays/play\\?id=${first}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(
        () => (window as unknown as { voydexWaited: boolean }).voydexWaited,
      ),
      "the Play waited on the device",
    ).toBe(false);
  });

  test("the Library is ready the first time you open it", async ({ page }) => {
    await countQueries(page);
    await page.goto("/app", { waitUntil: "networkidle" });
    await waitForQuiet(page);

    /* The menu a computer opens it from. */
    await page.getByRole("button", { name: "You", exact: true }).click();
    await expect(
      page.getByRole("menuitem", { name: /^Library/ }),
    ).toBeVisible();
    /* The page's own file is fetched as the menu opens: the moment a person takes to pick. */
    await page.waitForTimeout(500);

    const before = await queries(page);

    expect(
      await waitsBeforeShowing(page, "/app/library"),
      "the Library waited on the device",
    ).toBe(false);
    expect(await queries(page)).toBe(before);
  });

  /*
   * React holds a page back for a picture still on its way, behind the
   * loading state, unless the picture says it takes care of itself
   * (`showBeforeLoaded`).
   */
  test("a tab shows without waiting for its pictures", async ({ page }) => {
    await countQueries(page);
    await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: uniquePlayName("Pictures"),
      partner: "Bulbasaur",
    });
    await page.goto("/app/statistics", { waitUntil: "networkidle" });
    await waitForQuiet(page);
    /* From here on every picture is still on its way. */
    await page.evaluate(() => {
      Object.defineProperty(HTMLImageElement.prototype, "complete", {
        get: () => false,
      });
    });

    await switchTabsWithoutWaiting(page);
  });
});
