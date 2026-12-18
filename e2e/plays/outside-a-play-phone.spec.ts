import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { startPlay, uniquePlayName } from "../support/plays";
import { findSmallTaps } from "../support/taps";

/*
 * A phone outside a Play (below 768px): the first tab is Plays, Home
 * included (the Play you're on, then the rest as short rows), your trainer
 * profile is on You, and New Play is the whole screen with its buttons at
 * the foot. The computer keeps Home, its list and its dialog (see
 * `mainline/home.spec.ts`, `plays-list.spec.ts` and `new-play.spec.ts`).
 */
const titleBar = (page: Page) => page.locator("[data-phone-title-bar]");

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

/*
 * The dev server's own corner mark sits over the first tab; it is no part
 * of the app, so it steps aside before taps are measured.
 */
const hideDevMark = (page: Page) =>
  page.addStyleTag({ content: "nextjs-portal{display:none!important}" });

/* Every phone width Voydex is held to, with nothing off the side. */
const expectFitsEveryPhone = async (page: Page, path: string) => {
  for (const width of [390, 360, 320]) {
    await page.setViewportSize({ width, height: 664 });
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.locator("main")).toBeVisible();
    await hideDevMark(page);

    expect.soft(await overflow(page), `${path} at ${width}`).toBe(0);
    expect
      .soft(
        await findSmallTaps(page, { hitTest: true }),
        `${path} taps at ${width}`,
      )
      .toEqual([]);
  }
};

test.describe("Outside a Play on a phone", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, "The computer keeps Home, its list and its dialog.");
  });

  test("with no Plays the first tab offers Start a Play @phone", async ({
    page,
  }) => {
    await page.goto("/app", { waitUntil: "networkidle" });

    await expect(titleBar(page)).toContainText("Plays");
    await expect(
      page.getByRole("heading", { name: "Your first Play starts here" }),
    ).toBeVisible();
    /* The tab is the list of Plays: your trainer profile is on You. */
    await expect(
      page.getByRole("region", { name: "Your trainer card" }),
    ).toHaveCount(0);
    await expect(page.getByRole("search")).toHaveCount(0);
    /* New Play rides on the bar, as its icon. */
    await expect(
      titleBar(page).getByRole("button", { name: "New Play" }),
    ).toBeVisible();
    await expectAccessible(page);

    await page.getByRole("button", { name: "Start a Play" }).click();
    await expect(page.getByRole("dialog", { name: "New Play" })).toBeVisible();
  });

  test("the first tab is the Play you're on, then the rest as the same card @phone", async ({
    page,
  }) => {
    test.setTimeout(180_000);

    const label = uniquePlayName("Phone tab");
    const names = [`${label} one`, `${label} two`, `${label} three`];
    const ids: string[] = [];

    for (const [index, name] of names.entries()) {
      ids.push(
        await startPlay(page, {
          game: [
            "Pokémon Red, 1996",
            "Pokémon Blue, 1996",
            "Pokémon Gold, 1999",
          ][index]!,
          name,
          partner: null,
        }),
      );
    }

    await page.setViewportSize({ width: 390, height: 664 });

    for (const path of ["/app", "/app/plays"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(titleBar(page)).toContainText("Plays");

      /* The Play touched last is the one Continue opens, with its team. */
      const continueCard = page
        .getByRole("region", { name: "Continue" })
        .getByRole("link");

      await expect(continueCard).toContainText(names[2]!);
      await expect(continueCard).toHaveAttribute(
        "href",
        `/app/plays/play?id=${ids[2]}`,
      );
      await expect(continueCard.getByRole("listitem")).toHaveCount(6);

      /* The rest follow, newest first, and Continue's Play isn't said twice. */
      const library = page.getByRole("region", { name: "Play library" });

      await expect(library.getByRole("heading", { level: 3 })).toHaveText([
        names[1]!,
        names[0]!,
      ]);
      /* A card is its cover, name, status, team and a bar, not a ring. */
      await expect(
        library.getByRole("progressbar", { name: "Overall progress" }),
      ).toHaveCount(2);
      await expect(library.getByRole("meter")).toHaveCount(0);
      await expect(
        library.getByRole("list", { name: "Active team" }),
      ).toHaveCount(2);
      /* A handful of Plays needs no search. */
      await expect(page.getByRole("search")).toHaveCount(0);
      await expect(
        page.getByRole("region", { name: "Your trainer card" }),
      ).toHaveCount(0);
    }

    /*
     * A card is whole on a 390 x 664 screen, between the two bars, with
     * the next one showing under it: read from the cards' own boxes.
     */
    const fit = await page.evaluate(() => {
      const rows = Array.from(
        document.querySelectorAll('[aria-label="Play library"] li'),
      ).map((row) => row.getBoundingClientRect());
      const bar = document
        .querySelector("[data-phone-title-bar]")!
        .getBoundingClientRect();
      const tabs = document
        .querySelector("[data-tab-bar]")!
        .getBoundingClientRect();

      return {
        pitch: rows[1]!.top - rows[0]!.top,
        room: tabs.top - bar.bottom,
      };
    });

    expect(fit.room / fit.pitch).toBeGreaterThanOrEqual(2);
    await expectAccessible(page);

    /* `?play=` puts another Play on Continue, and the last one in the list. */
    await page.goto(`/app?play=${ids[0]}`, { waitUntil: "networkidle" });
    await expect(page.getByRole("region", { name: "Continue" })).toContainText(
      names[0]!,
    );
    await expect(
      page
        .getByRole("region", { name: "Play library" })
        .getByRole("heading", { level: 3 }),
    ).toHaveText([names[2]!, names[1]!]);
    /* The list leaves the address alone, so Continue keeps the Play asked for. */
    await page.waitForTimeout(600);
    await expect(page).toHaveURL(new RegExp(`play=${ids[0]}`));
    await expect(page.getByRole("region", { name: "Continue" })).toContainText(
      names[0]!,
    );

    /* A search is the answer: Continue steps aside and every match is listed. */
    await page.goto(`/app?q=${encodeURIComponent(label)}`, {
      waitUntil: "networkidle",
    });
    await expect(page.getByRole("region", { name: "Continue" })).toHaveCount(0);
    await expect(
      page.getByRole("region", { name: "Play library" }).getByRole("link"),
    ).toHaveCount(3);
    await expect(page.getByRole("search").getByRole("searchbox")).toHaveValue(
      label,
    );

    await expectFitsEveryPhone(page, "/app");
    await expectFitsEveryPhone(page, `/app?q=${encodeURIComponent(label)}`);
  });

  test("You is your trainer profile and the pages about you @phone", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    const name = uniquePlayName("Phone you");

    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name,
      partner: "Squirtle",
    });
    await page.goto("/app/you", { waitUntil: "networkidle" });

    /* The card carries what Home's does on a computer: the four figures. */
    const card = page.getByRole("region", { name: "Your trainer card" });

    for (const figure of ["Plays", "played", "Pokémon owned", "regions"]) {
      await expect(card.getByText(figure, { exact: true })).toBeVisible();
    }

    const pages = page.getByRole("navigation", { name: "About you" });

    await expect(pages.getByRole("link")).toHaveText([
      /^Statistics/,
      /^Collection/,
      /^Library/,
      /^Settings/,
    ]);

    /* The pages stay a thumb from the top: the profile's sections follow them. */
    const activity = page.getByRole("region", { name: "Activity history" });

    await expect(activity).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Your games" }),
    ).toBeVisible();
    expect((await activity.boundingBox())!.y).toBeGreaterThan(
      (await pages.boundingBox())!.y,
    );
    await expectAccessible(page);

    /* A tap on today opens every moment of the day in a bottom sheet. */
    await activity.getByRole("button", { name: /, 1 moment$/ }).tap();
    const sheet = page.getByRole("dialog", {
      name: /^[A-Z][a-z]{2}, [A-Z][a-z]{2} \d+, \d{4}$/,
    });

    await expect(sheet).toContainText(name);
    await expect(sheet).toContainText("Squirtle chose you");
    await expect(page.locator('[data-slot="popover-content"]')).toHaveCount(0);
    const box = (await sheet.boundingBox())!;

    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    await sheet.getByRole("button", { name: "Close" }).tap();
    await expect(sheet).toBeHidden();
    /* Closing by touch opens no tip over the grid. */
    await expect(page.locator('[data-slot="popover-content"]')).toHaveCount(0);

    await expectFitsEveryPhone(page, "/app/you");
  });

  test("You ends on one way out: Leave the app, the same button as Log out @phone", async ({
    page,
  }) => {
    await page.goto("/app/you", { waitUntil: "networkidle" });

    /* No Log in row: Leave the app ends on Log in. */
    await expect(page.getByRole("link", { name: /^Log in/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Log out" })).toHaveCount(0);

    const leave = page.getByRole("button", { name: "Leave the app" });

    /* Below the pages and the profile, full width for the thumb. */
    const pages = page.getByRole("navigation", { name: "About you" });
    const width = page.viewportSize()!.width;
    const box = (await leave.boundingBox())!;

    expect(box.y).toBeGreaterThan((await pages.boundingBox())!.y);
    expect(box.width).toBeGreaterThan(width * 0.8);

    await leave.click();
    await page.waitForURL("**/login");
  });

  test("New Play starts a Play in three screens, its buttons always in reach @phone", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app", { waitUntil: "networkidle" });
    await titleBar(page).getByRole("button", { name: "New Play" }).click();

    const dialog = page.getByRole("dialog", { name: "New Play" });
    const close = dialog.getByRole("button", { name: "Close New Play" });
    /* The whole screen, with nothing to scroll sideways or past the foot. */
    const expectScreen = async (step: string) => {
      /* The dialog opens with a short zoom: measure it once it is still. */
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            /*
             * Only what plays in time ends: a fade that follows the scroll
             * (more below) runs as long as the box can scroll.
             */
            .filter(
              (animation) =>
                animation.timeline === document.timeline &&
                animation.effect?.getTiming().iterations !== Infinity,
            )
            .map((animation) => animation.finished.catch(() => undefined)),
        ),
      );

      const box = (await dialog.boundingBox())!;

      expect(box.width, step).toBe(390);
      expect(box.height, step).toBe(664);
      await expect(close, step).toBeInViewport({ ratio: 1 });
      await hideDevMark(page);
      expect
        .soft(await findSmallTaps(page, { hitTest: true }), `${step} taps`)
        .toEqual([]);
    };

    /* One: the game. */
    await expect(
      dialog.getByRole("heading", { name: "Which game are you playing?" }),
    ).toBeVisible();
    await expectScreen("game");
    /* A game with expansions, so step three has them to show. */
    await dialog.getByRole("option", { name: "Pokémon Sword, 2019" }).click();
    await expect(dialog.getByRole("button", { name: "Next" })).toBeInViewport({
      ratio: 1,
    });
    await dialog.getByRole("button", { name: "Next" }).click();

    /* Two: the partner, or later. */
    await expect(
      dialog.getByRole("heading", { name: "Who's your partner?" }),
    ).toBeVisible();
    await expectScreen("partner");
    await dialog.getByRole("button", { name: "Decide later" }).click();

    /* Three: the name, with the expansions and Start in reach. */
    const start = dialog.getByRole("button", { name: /^Start/ });
    const more = dialog.getByRole("button", { name: "More options" });
    const tracking = dialog.getByRole("group", { name: "Tracking (optional)" });
    const rules = dialog.getByRole("group", { name: "Challenge rules" });

    await expect(
      dialog.getByRole("textbox", { name: "Play name" }),
    ).toHaveValue("Sword Journey");
    await expect(
      dialog.getByRole("group", { name: "Expansions (optional)" }),
    ).toBeVisible();
    await expect(start).toBeInViewport({ ratio: 1 });
    await expectScreen("name");

    /* Tracking and rules wait under More options, on your defaults. */
    await expect(more).toHaveAttribute("aria-expanded", "false");
    await expect(tracking).toBeHidden();
    await expect(rules).toBeHidden();
    await more.click();
    await expect(more).toHaveAttribute("aria-expanded", "true");
    await expect(tracking).toBeVisible();
    await expect(
      tracking.getByRole("list", { name: "Tracked" }).getByRole("listitem"),
    ).toHaveText(["Story", "Pokédex"]);
    await expect(rules).toBeVisible();
    /* The buttons and the close stay put while the fields scroll. */
    await expect(start).toBeInViewport({ ratio: 1 });
    await expectScreen("more options");
    await expectAccessible(page);
    await more.click();
    await expect(tracking).toBeHidden();

    await start.click();
    await page.waitForURL(/\/app\/plays\/play\?id=[0-9a-f-]{36}$/);
    await expect(titleBar(page)).toContainText("Sword Journey");
  });

  test("New Play's steps are lists that fit every phone width @phone", async ({
    page,
  }) => {
    test.setTimeout(180_000);

    for (const [width, height] of [
      [320, 568],
      [360, 740],
      [390, 844],
    ] as const) {
      const at = (what: string) => `${what} at ${width}`;

      await page.setViewportSize({ width, height });
      await page.goto("/app?new=1", { waitUntil: "networkidle" });
      const dialog = page.getByRole("dialog", { name: "New Play" });
      const steps = dialog.getByRole("list", { name: "Steps" });
      const games = dialog.getByRole("listbox", { name: "Games" });

      /* The steps are their marks alone: 1, 2, 3. */
      await expect(steps).toBeVisible();
      for (const word of ["Game", "Partner", "Name"]) {
        const label = steps.getByText(word, { exact: true });
        expect
          .soft((await label.boundingBox())?.width ?? 0, at(word))
          .toBeLessThanOrEqual(1);
      }

      /* One: a search over the games, newest generation first. */
      await expect(
        dialog.getByRole("group", { name: "Jump to a generation" }),
      ).toBeHidden();
      await expect(games.getByRole("group").first()).toHaveAttribute(
        "aria-label",
        "Generation IX",
      );
      const search = dialog.getByRole("searchbox", { name: "Search games" });
      /* No case or accents: "pokemon" finds "Pokémon". */
      await search.fill("pokemon sun");
      await expect(games.getByRole("option")).toHaveText([
        /Pokémon Ultra Sun/,
        /Pokémon Sun/,
      ]);
      await search.fill("");

      const scarlet = games.getByRole("option", {
        name: "Pokémon Scarlet, 2022",
      });
      await scarlet.click();
      await expect(scarlet).toHaveAttribute("aria-selected", "true");
      const check = (await scarlet.locator("svg").last().boundingBox())!;
      expect.soft(check.width, at("game check")).toBe(16);
      expect.soft(await overflow(page), at("game step")).toBe(0);
      await dialog.getByRole("button", { name: "Next" }).click();

      /* Two: one row per partner, whole names, the types still when picked. */
      const partners = dialog.getByRole("group", { name: "First partners" });
      const sprigatito = partners.getByRole("button", {
        name: "Sprigatito is my partner",
      });
      const fuecoco = partners.getByRole("button", {
        name: "Fuecoco is my partner",
      });
      const typesRight = async (tile: typeof sprigatito) =>
        (await tile
          .getByRole("img", { name: /^(Grass|Fire)$/ })
          .boundingBox())!;

      await expect(partners.getByRole("button")).toHaveCount(3);
      const typesBefore = await typesRight(sprigatito);
      await sprigatito.click();
      await expect(sprigatito).toHaveAttribute("aria-pressed", "true");
      const typesAfter = await typesRight(sprigatito);
      const typesOther = await typesRight(fuecoco);

      expect.soft(typesAfter.x, at("picked types")).toBe(typesBefore.x);
      expect.soft(typesAfter.x, at("types line up")).toBe(typesOther.x);
      expect
        .soft(
          (await sprigatito.locator("svg").last().boundingBox())!.width,
          at("partner check"),
        )
        .toBe(16);
      for (const name of ["Sprigatito", "Fuecoco", "Quaxly"]) {
        const cut = await partners
          .getByText(name, { exact: true })
          .evaluate((label) => label.scrollWidth > label.clientWidth);
        expect.soft(cut, at(`${name} whole`)).toBe(false);
      }
      await dialog.getByRole("button", { name: "Next" }).click();

      /* Three: the cover and the partner, then the name in view. */
      await expect(
        dialog.getByRole("img", { name: "Pokémon Scarlet" }),
      ).toBeInViewport();
      /* The partner's art is decorative: it stands over its name. */
      await expect(
        dialog.getByText("Sprigatito", { exact: true }),
      ).toBeInViewport();
      await expect(
        dialog.getByRole("textbox", { name: "Play name" }),
      ).toBeInViewport();

      /* The steps and the close stay on top while the fields scroll under them. */
      const close = dialog.getByRole("button", { name: "Close New Play" });
      await dialog.getByRole("button", { name: "More options" }).click();
      await dialog
        .getByRole("group", { name: "Challenge rules" })
        .scrollIntoViewIfNeeded();
      await expect(steps).toBeInViewport({ ratio: 1 });
      await expect(close).toBeInViewport({ ratio: 1 });
      const closeBox = (await close.boundingBox())!;
      const covered = await page.evaluate(
        ({ x, y }) =>
          document
            .elementFromPoint(x, y)
            ?.closest("button")
            ?.getAttribute("aria-label"),
        {
          x: closeBox.x + closeBox.width / 2,
          y: closeBox.y + closeBox.height / 2,
        },
      );
      expect.soft(covered, at("close on top")).toBe("Close New Play");
      expect.soft(await overflow(page), at("name step")).toBe(0);
    }
  });
});
