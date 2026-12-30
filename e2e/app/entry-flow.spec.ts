import type { Page } from "@playwright/test";

import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { newDevice } from "../support/accounts";
import { watchForStartScreen } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";

test.use({ storageState: newDevice });

/*
 * The front page, at `/`, after a full load of it (opened at `address`, or
 * reloaded): the page and its scripts have run and settled, so a redirect
 * in the page or after it hydrates would have happened. It never does.
 */
const expectFrontPage = async (page: Page, address?: string) => {
  if (address) await page.goto(address);

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "A Pokédex for your playthroughs.",
    }),
  ).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(new URL(page.url()).pathname).toBe("/");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "A Pokédex for your playthroughs.",
    }),
  ).toBeVisible();
};

/* Leave the app: in the account menu on a wide screen, at the foot of You on a phone. */
const leaveTheApp = async (page: Page) => {
  if ((page.viewportSize()?.width ?? 0) >= 1024) {
    await page.getByRole("button", { name: "You" }).click();
    await page.getByRole("menuitem", { name: /^Leave the app/ }).click();
    return;
  }

  await page.goto("/app/you");
  await page.getByRole("button", { name: "Leave the app" }).click();
};

/*
 * The way in: the website is one page, and one button leads into the app.
 * `/` shows the front page to every device, one that uses the app too, and
 * logging in is offered inside the app, never demanded.
 */
test.describe("Entry flow", () => {
  test("the front page explains, and Start a Play opens the app @phone", async ({
    isMobile,
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "A Pokédex for your playthroughs.",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "How it works" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Install" }),
    ).toBeVisible();
    /* A phone is already in hand, so Install comes first there. */
    const tops = await page.evaluate(() =>
      ["install-title", "how-it-works-title"].map(
        (id) => document.getElementById(id)!.getBoundingClientRect().top,
      ),
    );

    expect(tops[0] < tops[1]).toBe(isMobile);
    await expectAccessible(page);

    await page.getByRole("link", { name: "Start a Play" }).click();
    await page.waitForURL("**/app");
    await expect(
      page.getByRole("heading", { name: "Your first Play starts here" }),
    ).toBeVisible();
  });

  test("a device that uses the app still sees the front page at its address", async ({
    page,
  }) => {
    await page.goto("/app");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    /* Typed, on a reload and from a link to one of its parts alike. */
    await expectFrontPage(page, "/");
    await page.reload();
    await expectFrontPage(page);
    await expectFrontPage(page, "/#how-it-works");
    /* No Play on this device yet, so there is still one to start. */
    await expect(
      page.getByRole("link", { name: "Start a Play" }),
    ).toBeVisible();
  });

  test("Leave the app ends on Log in, whose Back home shows the front page @phone", async ({
    page,
  }) => {
    await page.goto("/app");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await leaveTheApp(page);

    /* The same end as Log out: the Log in page, with a way back home. */
    await page.waitForURL("**/login");
    await expect(
      page.getByRole("heading", { level: 1, name: "Welcome back" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back home" }).click();

    const start = page.getByRole("link", { name: "Start a Play" });

    await expect(start).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/");

    /* It stays the front page, on a reload too. */
    await page.reload();
    await expect(start).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/");

    await start.click();
    await page.waitForURL("**/app");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    /* Back in, and `/` is still the front page. */
    await expectFrontPage(page, "/");
  });

  test("Leave the app's Log in page goes straight back in without an account @phone", async ({
    page,
  }) => {
    await page.goto("/app");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await leaveTheApp(page);
    await page.waitForURL("**/login");
    await page
      .getByRole("link", { name: "Continue without an account" })
      .click();
    await page.waitForURL("**/app");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    /* Back in, and `/` is still the front page. */
    await expectFrontPage(page, "/");
  });

  test("without an account the menu has no Log in, only Leave the app", async ({
    page,
  }) => {
    await page.goto("/app");
    await page.getByRole("button", { name: "You" }).click();

    await expect(page.getByRole("menuitem")).toHaveText([
      /^Library/,
      /^Settings/,
      /^Leave the app/,
    ]);
    await expectAccessible(page);
  });

  test("a Codex visit alone keeps the front page", async ({ page }) => {
    await page.goto("/app/codex/pokemon");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Start a Play" }),
    ).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/");
  });

  test("the start screen shows while the device opens, then the app", async ({
    page,
  }) => {
    /* Held open: the device's own files wait while the start screen shows. */
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });

    await page.route("**/local-db/**", async (route) => {
      await held;
      await route.continue().catch(() => undefined);
    });
    await page.goto("/app", { waitUntil: "commit" });

    const start = page.getByRole("status");

    await expect(start).toBeVisible();
    await expect(start).toContainText("Opening your Plays");
    /* The app's bars come only once the device is ready. */
    await expect(page.getByRole("navigation")).toHaveCount(0);

    release();

    await expect(page.getByRole("navigation").first()).toBeVisible();
  });

  test("the V in the app's bar leaves for the front page, like Leave the app @phone", async ({
    page,
  }) => {
    /*
     * A computer leaves by the V in its bar. A phone's bar names its page
     * instead, so it leaves by Leave the app, on You, then Back home.
     */
    const leave = async () => {
      if ((page.viewportSize()?.width ?? 0) >= 768) {
        await page.getByRole("link", { name: "Voydex home" }).click();
        return;
      }

      await leaveTheApp(page);
      await page.waitForURL("**/login");
      await page.getByRole("link", { name: "Back home" }).click();
    };

    await page.goto("/app");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await leave();

    const start = page.getByRole("link", { name: "Start a Play" });

    await expect(start).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/");

    /* Back in, in the same visit: the app shows at once, no start screen. */
    const sawStartScreen = await watchForStartScreen(page);

    await start.click();
    await page.waitForURL("**/app");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await sawStartScreen()).toBe(false);

    /* It stays the front page, on a reload too. */
    await leave();
    await expect(start).toBeVisible();
    await page.reload();
    await expect(start).toBeVisible();
    await start.click();
    await page.waitForURL("**/app");
  });

  test("the V and Leave the app change the page without loading it again @phone", async ({
    page,
    request,
  }) => {
    /*
     * Only the built app fetches pages ahead (`next dev` fetches each on
     * the tap): this runs against `npm run build` then `npm run start`.
     */
    const built = await request.get("/sw.js");

    test.skip(
      !built.ok(),
      "Only the built app fetches pages ahead: npm run build, then npm run start.",
    );

    /* A computer checks the V in its bar too, a phone Leave the app on You. */
    const wide = (page.viewportSize()?.width ?? 0) >= 1024;
    /*
     * Log in's page, fetched ahead with no tap: a release that goes live
     * while the app is open then can't make Leave the app load the page.
     */
    const logInFetchedAhead = page.waitForRequest(
      (asked) =>
        asked.resourceType() !== "document" &&
        new URL(asked.url()).pathname.startsWith("/login"),
    );

    await page.goto(wide ? "/app" : "/app/you");
    /* The app's bar, not a title: the trainer step has a title of its own. */
    await expect(page.getByRole("navigation").first()).toBeVisible();
    await logInFetchedAhead;

    /* A whole load asks for a document and wipes what the page held. */
    const loads: string[] = [];

    page.on("request", (asked) => {
      if (asked.resourceType() === "document") loads.push(asked.url());
    });

    const markPage = () =>
      page.evaluate(() => {
        (window as { voydexSamePage?: boolean }).voydexSamePage = true;
      });
    const isSamePage = () =>
      page.evaluate(
        () => (window as { voydexSamePage?: boolean }).voydexSamePage === true,
      );

    if (wide) {
      await markPage();
      await page.getByRole("link", { name: "Voydex home" }).click();
      await expect(
        page.getByRole("link", { name: "Start a Play" }),
      ).toBeVisible();
      expect(await isSamePage()).toBe(true);

      await page.goBack();
      await page.waitForURL("**/app");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }

    await markPage();

    if (wide) {
      await page.getByRole("button", { name: "You" }).click();
      await page.getByRole("menuitem", { name: /^Leave the app/ }).click();
    } else {
      await page.getByRole("button", { name: "Leave the app" }).click();
    }

    await page.waitForURL("**/login");
    await expect(
      page.getByRole("heading", { level: 1, name: "Welcome back" }),
    ).toBeVisible();
    expect(await isSamePage()).toBe(true);
    expect(loads).toEqual([]);
  });

  test("the front page says Continue once this device holds a Play", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: uniquePlayName("Front door"),
      partner: null,
    });
    await page.getByRole("link", { name: "Voydex home" }).click();

    await expect(page.getByRole("link", { name: "Continue" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Start a Play" })).toHaveCount(
      0,
    );
    /* Not logged in: the bar still offers Log in. */
    await expect(
      page.getByRole("banner").getByRole("link", { name: "Log in" }),
    ).toBeVisible();
  });

  test("Log in has a way in without an account, and a way back home @phone", async ({
    page,
  }) => {
    await page.goto("/login");

    await expect(page.getByRole("link", { name: "Back home" })).toHaveAttribute(
      "href",
      "/",
    );
    await expect(
      page.getByText("Your Plays are saved on this device only."),
    ).toBeVisible();
    await expectAccessible(page);

    await page
      .getByRole("link", { name: "Continue without an account" })
      .click();
    await page.waitForURL("**/app");
    await expect(
      page.getByRole("heading", { name: "Your first Play starts here" }),
    ).toBeVisible();
  });

  test("the V on a Codex page keeps Start a Play for a new device", async ({
    page,
  }) => {
    await page.goto("/app/codex/pokemon");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await page.getByRole("link", { name: "Voydex home" }).click();
    await expect(
      page.getByRole("link", { name: "Start a Play" }),
    ).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/");
  });

  test("the V leads to the start page, from Log in too", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Voydex home" }),
    ).toHaveAttribute("href", "/");

    await page.goto("/login");
    await page.getByRole("link", { name: "Voydex home" }).click();
    await page.waitForURL((url) => url.pathname === "/");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "A Pokédex for your playthroughs.",
      }),
    ).toBeVisible();
  });

  test("the footer's name, tagline and links share one baseline", async ({
    page,
  }) => {
    await page.goto("/");

    const footer = page.getByRole("contentinfo");
    /* Where a text's baseline sits: the bottom of an empty box set in it. */
    const baselineOf = (text: string) =>
      footer.getByText(text, { exact: true }).evaluate((element) => {
        const mark = document.createElement("span");
        mark.style.cssText = "display:inline-block;width:0;height:0";
        element.append(mark);
        const { bottom } = mark.getBoundingClientRect();
        mark.remove();
        return bottom;
      });

    const name = await baselineOf("Voydex");

    expect(
      Math.abs((await baselineOf("A Pokédex for your playthroughs.")) - name),
    ).toBeLessThan(0.5);
    expect(Math.abs((await baselineOf("Terms")) - name)).toBeLessThan(0.5);
  });

  test("the example Play's partner keeps clear of the bar on any window", async ({
    page,
  }) => {
    /* A phone, a tablet, short laptop windows and a large screen. */
    const windows = [
      { width: 390, height: 844, size: 112 },
      { width: 768, height: 1024, size: 208 },
      { width: 1024, height: 600, size: 120 },
      { width: 1280, height: 600, size: 120 },
      { width: 1366, height: 768, size: 180 },
      { width: 1920, height: 1080, size: 274 },
    ];

    await page.goto("/");
    const partner = page
      .getByRole("main")
      .locator('[data-no-pokemon-tip="art"]')
      .first();

    for (const { width, height, size } of windows) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.scrollTo(0, 0));

      const bar = await page.getByRole("banner").boundingBox();
      const box = await partner.boundingBox();

      expect(Math.round(box?.width ?? 0), `${width}×${height}`).toBe(size);
      expect(
        (box?.y ?? 0) - ((bar?.y ?? 0) + (bar?.height ?? 0)),
        `${width}×${height}`,
      ).toBeGreaterThanOrEqual(40);
    }
  });

  test("the first screen is one block that fits any window and grows on a big one", async ({
    page,
  }) => {
    /*
     * How wide the page is, its gutters included: 1280px on a laptop, more
     * on a big screen, up to twice that (#723).
     */
    const windows = [
      { width: 1024, height: 768, pageWidth: 1024 },
      { width: 1280, height: 720, pageWidth: 1280 },
      { width: 1440, height: 900, pageWidth: 1280 },
      { width: 1920, height: 600, pageWidth: 1280 },
      { width: 1920, height: 1080, pageWidth: 1686 },
      { width: 2560, height: 1440, pageWidth: 2248 },
      { width: 3440, height: 1440, pageWidth: 2248 },
      { width: 3840, height: 2160, pageWidth: 2560 },
    ];
    const gutter = 32;

    await page.goto("/");

    for (const { width, height, pageWidth } of windows) {
      const at = `${width}×${height}`;

      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.scrollTo(0, 0));

      const boxes = await page.evaluate(() => {
        const box = (element: Element | null | undefined) => {
          const { bottom, left, right, top } = element!.getBoundingClientRect();
          return { bottom, left, right, top };
        };

        return {
          logIn: box(document.querySelector('header a[href^="/login"]')),
          play: box(document.querySelector('[aria-label^="An example Play"]')),
          cover: box(document.querySelector("[data-front-shelf] [data-game]")),
          shelf: box(document.querySelector("[data-front-shelf]")),
          steps: box(document.getElementById("how-it-works")),
          title: box(document.getElementById("front-title")),
          titleLines: Math.round(
            document.getElementById("front-title")!.offsetHeight /
              Number.parseFloat(
                getComputedStyle(document.getElementById("front-title")!)
                  .lineHeight,
              ),
          ),
          windowWidth: document.documentElement.clientWidth,
          pageWidth: document.documentElement.scrollWidth,
        };
      });
      const start = (width - pageWidth) / 2 + gutter;
      const end = (width + pageWidth) / 2 - gutter;

      /* The bar, the words, the Play, the shelf and the page below line up. */
      for (const [name, edge, wanted] of [
        ["title", boxes.title.left, start],
        ["shelf's start", boxes.shelf.left, start],
        ["How it works' start", boxes.steps.left, start],
        ["Log in", boxes.logIn.right, end],
        ["Play", boxes.play.right, end],
        ["shelf's end", boxes.shelf.right, end],
        ["How it works' end", boxes.steps.right, end],
      ] as const) {
        expect(Math.abs(edge - wanted), `${at}: ${name}`).toBeLessThan(2);
      }

      /* The title keeps to two lines, clear of the Play beside it. */
      expect(boxes.titleLines, at).toBe(2);
      expect(boxes.title.right, at).toBeLessThan(boxes.play.left);
      /* The shelf sits close under the Play, whole and in the window. */
      expect(boxes.cover.top - boxes.play.bottom, at).toBeGreaterThan(24);
      expect(boxes.cover.top - boxes.play.bottom, at).toBeLessThan(110);
      expect(boxes.cover.bottom, at).toBeLessThan(height);
      expect(boxes.pageWidth, at).toBe(boxes.windowWidth);
    }
  });

  test("the example Play goes from game to game until someone takes the shelf", async ({
    page,
  }) => {
    await page.goto("/");

    const shelf = page.getByRole("listbox", {
      name: "See an example Play of each game",
    });
    const lit = shelf.getByRole("option", { selected: true });
    const play = page.locator('[aria-label^="An example Play"]:visible');
    const later = page.getByRole("button", { name: "Later games" });

    /* By itself, to the next generation. */
    await expect(lit).toHaveAccessibleName("Pokémon Red");
    await expect(lit).toHaveAccessibleName("Pokémon Gold", { timeout: 10_000 });
    await expect(play).toHaveAccessibleName(/Johto playthrough/);

    /* The arrows show the other games without picking one. */
    await later.click();
    await expect
      .poll(() => shelf.evaluate((row) => row.scrollLeft))
      .toBeGreaterThan(300);
    await expect(lit).toHaveAccessibleName("Pokémon Gold");

    /* Any cover shows its game, one without gym badges too. */
    await shelf.getByRole("option", { name: "Pokémon Moon" }).click();
    await expect(play).toHaveAccessibleName(/Alola playthrough.+Z-Crystals/);

    /* It stays there, however long the pointer is away. */
    await page.mouse.move(0, 0);
    await page.waitForTimeout(6_000);
    await expect(lit).toHaveAccessibleName("Pokémon Moon");

    /* The shelf is one tab stop, and the arrow keys walk it. */
    await page.keyboard.press("ArrowRight");
    await expect(
      shelf.getByRole("option", { name: "Pokémon Ultra Sun" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(lit).toHaveAccessibleName("Pokémon Ultra Sun");
    await expectAccessible(page);
  });

  test("the example Play goes round once and rests on the first game", async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto("/");

    const lit = page
      .getByRole("listbox", { name: "See an example Play of each game" })
      .getByRole("option", { selected: true });

    await expect(lit).toHaveAccessibleName("Pokémon Red");

    for (const game of [
      "Gold",
      "Emerald",
      "Platinum",
      "Black",
      "X",
      "Sun",
      "Sword",
      "Scarlet",
      "Red",
    ]) {
      await page.clock.runFor(5_000);
      await expect(lit).toHaveAccessibleName(`Pokémon ${game}`);
    }

    await page.clock.runFor(20_000);
    await expect(lit).toHaveAccessibleName("Pokémon Red");
    await expect(
      page.locator('[aria-label^="An example Play"]:visible'),
    ).toHaveAccessibleName(/Charizard/);
  });

  test("the example Play keeps still with reduced motion, and a pick still shows", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const shelf = page.getByRole("listbox", {
      name: "See an example Play of each game",
    });

    await page.waitForTimeout(6_000);
    await expect(
      shelf.getByRole("option", { selected: true }),
    ).toHaveAccessibleName("Pokémon Red");
    await shelf.getByRole("option", { name: "Pokémon Crystal" }).click();
    await expect(
      page.locator('[aria-label^="An example Play"]:visible'),
    ).toHaveAccessibleName(/Feraligatr/);
  });

  test("Settings offers Log in when signed out, and comes back @phone", async ({
    page,
  }) => {
    /* A phone keeps each card behind its own row, the computer shows them all. */
    await page.goto("/app/settings?section=account");

    const account = page.getByRole("region", { name: "Account" });
    const logIn = account.getByRole("link", { name: "Log in" });

    await expect(logIn).toHaveAttribute(
      "href",
      "/login?next=%2Fapp%2Fsettings",
    );
    await expectAccessible(page);

    await page.goto("/app/settings?section=about");
    await expect(
      page
        .getByRole("navigation", { name: "About Voydex" })
        .getByRole("link", { name: "How it works" }),
    ).toHaveAttribute("href", "/#how-it-works");

    await page.goto("/app/settings?section=account");
    await logIn.click();
    await expect(
      page.getByRole("heading", { name: "Welcome back" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back to the app" }).click();
    await page.waitForURL("**/app/settings");
  });
});

/*
 * A device with no data, a new one or one whose site data was cleared,
 * opens on the trainer step at `/app`: it has a way back to the front page,
 * and `/` stays the front page whatever the device did before (#488).
 */
test.describe("A device with no data", () => {
  test.use({ trainerStep: "stop" });

  const trainerStep = (page: Page) =>
    page.getByRole("form", { name: "Your trainer" });

  test("the trainer step leads back home, and the front page stays @phone", async ({
    page,
  }) => {
    await page.goto("/app");
    await expect(trainerStep(page)).toBeVisible();
    /* The app waits behind it: no bars, so Back home is the only way out. */
    await expect(page.getByRole("navigation")).toHaveCount(0);

    const back = trainerStep(page).getByRole("link", { name: "Back home" });

    await expect(back).toHaveAttribute("href", "/");
    await expectAccessible(page);
    await back.click();
    await page.waitForURL((url) => url.pathname === "/");
    /* A move inside the page: the reload below waits it out in full. */
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "A Pokédex for your playthroughs.",
      }),
    ).toBeVisible();

    /* On a reload and typed again: still the front page. */
    await page.reload();
    await expectFrontPage(page);

    /* Nothing was saved: the app asks again, and `/` still waits. */
    await page.goto("/app");
    await expect(trainerStep(page)).toBeVisible();
    await expectFrontPage(page, "/");
  });

  test("clearing the site's data never locks the front page @phone", async ({
    page,
  }) => {
    /* A device in the app: its trainer saved, Home open. */
    await page.goto("/app");
    await trainerStep(page).getByRole("button", { name: "Continue" }).click();
    await expect(trainerStep(page)).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectFrontPage(page, "/");

    /* Clear the site's data, from the front page, which holds none open. */
    await page.evaluate(async () => {
      localStorage.clear();
      sessionStorage.clear();

      const databases = await indexedDB.databases();

      await Promise.all(
        databases.map(
          ({ name }) =>
            new Promise<void>((resolve, reject) => {
              if (!name) return resolve();

              const request = indexedDB.deleteDatabase(name);

              /*
               * Only success counts: a closing connection can block it for
               * a moment, and a real hang fails the test on its timeout.
               */
              request.onsuccess = () => resolve();
              request.onerror = () => reject(request.error);
            }),
        ),
      );
    });

    /* The front page first, as the address says. */
    await expectFrontPage(page, "/");

    /* Opened at `/app`, the cleared device starts again on the trainer step. */
    await page.goto("/app");
    await expect(trainerStep(page)).toBeVisible();

    /* Removing `/app` from the address shows the front page, not the app. */
    await expectFrontPage(page, "/");
  });
});
