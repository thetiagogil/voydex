import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { waitForAction } from "../support/actions";
import { savePlan } from "../support/plans";
import { startPlay, uniquePlayName } from "../support/plays";
import { findSmallTaps } from "../support/taps";

/*
 * The Codex and every list on a phone (below 768px). A list keeps its
 * search and one Filters button on a row under the red bar, the rest in one
 * sheet. A Pokémon's entry leads with what you look up mid game and folds
 * the rest. A game's page switches between its two versions' exclusives and
 * sends Plan a team to the Planner tab (`plan-a-team.spec.ts`). The
 * computer keeps its folding toolbar and its pages (`codex.spec.ts`).
 */
const titleBar = (page: Page) => page.locator("[data-phone-title-bar]");

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

/* The dev server's own corner mark is no part of the app. */
const hideDevMark = (page: Page) =>
  page.addStyleTag({ content: "nextjs-portal{display:none!important}" });

/* Where a section starts on the page, in pixels from its top. */
const topOf = (page: Page, id: string) =>
  page.evaluate(
    (id) =>
      Math.round(
        document.getElementById(id)!.getBoundingClientRect().top +
          window.scrollY,
      ),
    id,
  );

type PhoneList = {
  label: string | RegExp;
  path: string;
  /* Stays under the red bar as the list scrolls; the Planner's scrolls along. */
  pinned?: boolean;
};

/*
 * The one phone filter row: a named search landmark with the search and a
 * Filters button, no fold to open first, and a sheet whose pickers open as
 * its next step.
 */
const expectPhoneFilterRow = async (
  page: Page,
  { label, path, pinned = true }: PhoneList,
) => {
  await page.goto(path, { waitUntil: "networkidle" });

  const row = page.getByRole("search", { name: label });

  await expect(row, path).toBeVisible();
  await expect(row.getByRole("searchbox")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /^(Show|Hide) search and filters$/ }),
    `${path} has no fold to open`,
  ).toHaveCount(0);
  /* One row: the search and Filters side by side. */
  const search = (await row.getByRole("searchbox").boundingBox())!;
  const button = (await row
    .getByRole("button", { name: /^Filters/ })
    .boundingBox())!;

  expect(
    Math.abs(search.y + search.height / 2 - (button.y + button.height / 2)),
    `${path} search and Filters on one line`,
  ).toBeLessThan(2);
  expect(button.x).toBeGreaterThan(search.x + search.width - 1);

  if (pinned) {
    const canScroll = await page.evaluate(
      () => document.documentElement.scrollHeight > window.innerHeight + 600,
    );

    if (canScroll) {
      await page.evaluate(() => window.scrollTo(0, 600));

      const bar = (await titleBar(page).boundingBox())!;
      const stuck = (await row.boundingBox())!;

      expect(
        Math.abs(stuck.y - (bar.y + bar.height)),
        `${path} stays under the red bar`,
      ).toBeLessThan(2);
      await page.evaluate(() => window.scrollTo(0, 0));
    }
  }

  await row.getByRole("button", { name: /^Filters/ }).click();

  const sheet = page.getByRole("dialog", { name: "Filters" });
  const pickers = sheet.getByRole("combobox");

  await expect(sheet).toBeVisible();

  /* No sheet on a sheet: each picker is the sheet's next step, with Back. */
  for (let index = 0; index < (await pickers.count()); index += 1) {
    const name = await pickers.nth(index).getAttribute("aria-label");

    await pickers.nth(index).click();
    await expect(sheet.getByRole("listbox"), `${path} ${name}`).toBeVisible();
    await expect(page.getByRole("dialog"), `${path} ${name}`).toHaveCount(1);
    await sheet.getByRole("button", { name: "Back" }).click();
    await expect(sheet.getByRole("listbox")).toHaveCount(0);
  }

  await sheet.getByRole("button", { name: /^Show / }).click();
  await expect(sheet).toBeHidden();
};

test.describe("The Codex and lists on a phone", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, "The computer keeps its folding toolbar.");
  });

  test("every Codex list keeps its search and Filters on one pinned row, with no sheet on a sheet @phone", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    for (const list of [
      { label: "Search and filter Pokémon", path: "/app/codex/pokemon" },
      { label: "Search and filter games", path: "/app/codex/games" },
      {
        label: "Search and filter the Kanto Pokédex",
        path: "/app/codex/games/rb/pokedexes/kanto",
      },
    ]) {
      await expectPhoneFilterRow(page, list);
    }
  });

  test("the app's own lists use the same row @phone", async ({ page }) => {
    test.setTimeout(240_000);

    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone lists"),
      partner: "Charmander",
    });

    /* A favourite and a Plan, so those lists have something to look through. */
    await page.goto("/app/codex/pokemon/charmander", {
      waitUntil: "networkidle",
    });
    const hearted = waitForAction(page);
    await page.getByRole("button", { name: "Favourite" }).click();
    await hearted;
    await savePlan(page, uniquePlayName("Phone lists"), ["Pikachu"]);

    for (const list of [
      {
        label: "Search and filter History",
        path: `/app/plays/play/history?id=${playId}`,
      },
      {
        label: /^Search and filter /,
        path: `/app/plays/play/progress/pokedex?id=${playId}`,
      },
      { label: /^Search and filter /, path: "/app/collection" },
      { label: /^Search and filter /, path: "/app/collection?view=favourites" },
      { label: /^Search and filter /, path: "/app/collection?view=games" },
      { label: /^Search and filter /, path: "/app/plans" },
      { label: /^Search and filter your /, path: "/app/library?tab=rules" },
      {
        label: "Search and filter the Pokémon in Red / Blue",
        path: "/app/planner?vg=rb",
        pinned: false,
      },
    ]) {
      await expectPhoneFilterRow(page, list);
    }
  });

  test("a list counts its matches only while you search or filter, and Reset clears it @phone", async ({
    page,
  }) => {
    await page.goto("/app/codex/pokemon", { waitUntil: "networkidle" });
    /* The red bar names the page: the heading stays for screen readers. */
    await expect(titleBar(page)).toContainText("Pokémon");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pokémon");
    await expect(page.getByText(/^Showing/)).toHaveCount(0);

    const search = page.getByRole("searchbox", { name: "Search Pokémon" });

    await search.fill("chariz");
    await expect(page.getByText("Showing 1 of 1,025 Pokémon")).toBeVisible();
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(search).toHaveValue("");
    await expect(page.getByText(/^Showing/)).toHaveCount(0);
  });

  test("a Pokémon's entry leads with where to find and evolution, inside two screens @phone", async ({
    page,
  }) => {
    test.setTimeout(180_000);

    const height = 664;

    await page.setViewportSize({ width: 390, height });
    await page.goto("/app/codex/pokemon/charizard?game=swsh", {
      waitUntil: "networkidle",
    });

    /* What you look up mid game, in order, then the fold. */
    const order = [
      "where-to-find",
      "evolution",
      "type-matchups",
      "abilities",
      "learnset",
      "more-facts",
    ];
    const tops = await Promise.all(order.map((id) => topOf(page, id)));

    expect(tops).toEqual([...tops].sort((first, second) => first - second));

    /* Pokémon with many places and long Pokédex words, on the narrower phones too. */
    for (const width of [390, 360]) {
      await page.setViewportSize({ width, height });

      for (const entry of [
        "charizard?game=swsh",
        "magikarp?game=swsh",
        "wooloo?game=swsh",
        "eevee?game=swsh",
        "fletchinder?game=sv",
        "crabominable?game=usum",
      ]) {
        await page.goto(`/app/codex/pokemon/${entry}`, {
          waitUntil: "networkidle",
        });
        await expect(page.locator("#evolution")).toBeVisible();

        expect
          .soft(await topOf(page, "where-to-find"), `${entry} at ${width}`)
          .toBeLessThan(2 * height);
        expect
          .soft(await topOf(page, "evolution"), `${entry} at ${width}`)
          .toBeLessThan(2 * height);
        expect.soft(await overflow(page), `${entry} at ${width}`).toBe(0);
      }
    }
  });

  test("an entry folds its stats, training and breeding, and the page ends where its content does @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app/codex/pokemon/charizard?game=swsh", {
      waitUntil: "networkidle",
    });

    const more = page.getByRole("button", {
      name: "Stats, training and breeding",
    });
    const panel = page.locator("#more-facts-panel");

    await expect(more).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toHaveAttribute("inert", "");
    expect((await panel.boundingBox())!.height).toBe(0);

    /*
     * A closed fold holds nothing open: the page is as tall as what it
     * shows. Words kept for screen readers inside a fold once stood below
     * it, leaving a blank screen under the last section.
     */
    const blank = await page.evaluate(() => {
      const main = document.querySelector("main")!;

      return (
        document.documentElement.scrollHeight -
        (main.getBoundingClientRect().bottom + window.scrollY)
      );
    });

    expect(blank).toBeLessThan(160);

    await more.click();
    await expect(more).toHaveAttribute("aria-expanded", "true");
    await expect(panel).not.toHaveAttribute("inert", "");

    for (const name of ["Base stats", "Training", "Breeding"]) {
      await expect(page.getByRole("region", { name })).toBeVisible();
    }

    await expectAccessible(page);
  });

  test("a link straight to a folded section opens the fold @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app/codex/pokemon/charizard?game=swsh#base-stats", {
      waitUntil: "networkidle",
    });

    await expect(
      page.getByRole("button", { name: "Stats, training and breeding" }),
    ).toHaveAttribute("aria-expanded", "true");
    await expect(
      page.getByRole("region", { name: "Base stats" }),
    ).toBeVisible();
  });

  test("an entry's sections are one tap away on a row pinned under the red bar @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app/codex/pokemon/charizard?game=swsh", {
      waitUntil: "networkidle",
    });
    await hideDevMark(page);

    const sections = page.getByRole("navigation", {
      name: "Charizard: sections",
    });

    /* In the order the page draws them; the folded ones under one link. */
    await expect(sections.getByRole("link")).toHaveText([
      "Where to find",
      "Evolution",
      "Matchups",
      "Abilities",
      "Learnset",
      "Stats & more",
      "Your Plays",
    ]);

    const bar = (await titleBar(page).boundingBox())!;
    const row = (await sections.boundingBox())!;

    expect(Math.abs(row.y - (bar.y + bar.height))).toBeLessThan(2);

    await sections.getByRole("link", { name: "Evolution" }).click();
    await expect(
      sections.getByRole("link", { name: "Evolution" }),
    ).toHaveAttribute("aria-current", "true");

    /* The section lands under the pinned row, not behind it. */
    const pinned = (await sections.boundingBox())!;
    const evolution = (await page.locator("#evolution").boundingBox())!;

    expect(Math.abs(pinned.y - (bar.y + bar.height))).toBeLessThan(2);
    expect(evolution.y).toBeGreaterThanOrEqual(pinned.y + pinned.height - 1);
    expect(evolution.y).toBeLessThan(pinned.y + pinned.height + 60);
  });

  test("where to find opens on the game you read, its versions as one row, with the rest a tap away @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app/codex/pokemon/magikarp?game=swsh", {
      waitUntil: "networkidle",
    });

    const whereToFind = page.getByRole("region", { name: "Where to find" });
    const rows = whereToFind.locator("dl").first().locator("dt");

    await expect(rows).toHaveText([
      "Sword and Shield",
      "The Isle of Armor",
      "The Crown Tundra",
    ]);
    /* Each game keeps its own page. */
    await expect(
      rows.first().getByRole("link", { name: "Shield" }),
    ).toHaveAttribute("href", /\/app\/codex\/games\/swsh/);

    /* A row's first two places, then all of them on a tap. */
    const swordAndShield = whereToFind
      .locator("dl")
      .first()
      .locator("dd")
      .first();

    await expect(swordAndShield.getByRole("listitem")).toHaveCount(2);
    await swordAndShield
      .getByRole("button", {
        name: /^Show all \d+ places in Sword and Shield$/,
      })
      .click();
    expect(await swordAndShield.getByRole("listitem").count()).toBeGreaterThan(
      3,
    );
    /* Show all is gone: the focus is on the first place it added. */
    await expect(swordAndShield.getByRole("listitem").nth(2)).toBeFocused();

    /* The generation's other games fold under one line. */
    const others = whereToFind.getByRole("button", {
      name: "Other Generation VIII games",
    });

    await expect(others).toHaveAttribute("aria-expanded", "false");
    await others.click();
    await expect(
      whereToFind.locator("#where-to-find-other-games dt").first(),
    ).toHaveText("Brilliant Diamond and Shining Pearl");
    await expect(
      whereToFind.locator("#where-to-find-other-games dt").first(),
    ).toBeVisible();
    await expectAccessible(page);
  });

  test("the learnset opens on Level up, with the other ways and All as tabs @phone", async ({
    page,
  }) => {
    await page.goto("/app/codex/pokemon/charizard?game=swsh", {
      waitUntil: "networkidle",
    });

    const learnset = page.getByRole("region", { name: "Learnset" });
    const ways = learnset.getByRole("group", { name: /learn/i });

    await expect(ways.getByRole("button").first()).toContainText("Level up");
    await expect(ways.getByRole("button").first()).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(ways.getByRole("button").last()).toContainText("All");

    /* A search starts on every move, and a tab picked after it narrows it. */
    await learnset.getByRole("searchbox", { name: "Search moves" }).fill("fl");
    await expect(ways.getByRole("button").last()).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await ways.getByRole("button").first().click();
    await expect(ways.getByRole("button").first()).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    /* Another game with the search still on: every move again. */
    await learnset
      .getByRole("group", { name: "Game" })
      .getByRole("button", { pressed: false })
      .first()
      .click();
    await expect(ways.getByRole("button").last()).toContainText("All");
    await expect(ways.getByRole("button").last()).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    /* With no search, another game opens on Level up as the entry did. */
    await learnset.getByRole("searchbox", { name: "Search moves" }).fill("");
    await learnset
      .getByRole("group", { name: "Game" })
      .getByRole("button", { pressed: false })
      .first()
      .click();
    await expect(ways.getByRole("button").first()).toContainText("Level up");
    await expect(ways.getByRole("button").first()).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("a game's page switches between its two versions' exclusives @phone", async ({
    page,
  }) => {
    await page.goto("/app/codex/games/swsh", { waitUntil: "networkidle" });

    const exclusives = page.getByRole("region", { name: "Version exclusives" });
    const versions = exclusives.getByRole("group", { name: "Exclusives of" });

    /* The page's own game first. */
    await expect(
      versions.getByRole("button", { name: /^Sword/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      exclusives.getByRole("heading", { name: "Only in Sword" }),
    ).toBeVisible();
    await expect(
      exclusives.getByRole("heading", { name: "Only in Shield" }),
    ).toHaveCount(0);

    await versions.getByRole("button", { name: /^Shield/ }).click();
    await expect(
      exclusives.getByRole("heading", { name: "Only in Shield" }),
    ).toBeVisible();
    await expect(exclusives.getByText("Trade for these")).toBeVisible();
    await expect(
      exclusives.getByRole("heading", { name: "Only in Sword" }),
    ).toHaveCount(0);
    await expectAccessible(page);

    /* Opening Shield's page starts the switch on Shield. */
    await page.goto("/app/codex/games/swsh?version=shield", {
      waitUntil: "networkidle",
    });
    await expect(
      page
        .getByRole("group", { name: "Exclusives of" })
        .getByRole("button", { name: /^Shield/ }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("a game's Pokédex is cards with the name, number and types, and no table @phone", async ({
    page,
  }) => {
    await page.goto("/app/codex/games/rb/pokedexes/kanto", {
      waitUntil: "networkidle",
    });

    await expect(page.getByRole("table")).toHaveCount(0);
    await expect(page.getByRole("columnheader")).toHaveCount(0);

    const bulbasaur = page.getByRole("link", { name: /Bulbasaur/ }).first();

    await expect(bulbasaur).toBeVisible();
    await expect(bulbasaur).toContainText("#001");

    /* The Filters sheet has no Display switch: a phone shows cards only. */
    await page
      .getByRole("search")
      .getByRole("button", { name: /^Filters/ })
      .click();

    const sheet = page.getByRole("dialog", { name: "Filters" });

    await expect(sheet).toBeVisible();
    await expect(sheet.getByText("Display")).toHaveCount(0);
  });

  test("the Codex fits every phone, each control a 44px tap @phone", async ({
    page,
  }) => {
    test.setTimeout(240_000);

    for (const width of [390, 360, 320]) {
      await page.setViewportSize({ width, height: 664 });

      for (const path of [
        "/app/codex/pokemon",
        "/app/codex/pokemon/crabominable?game=usum",
        "/app/codex/pokemon/magikarp?game=swsh",
        "/app/codex/games",
        "/app/codex/games/swsh",
        "/app/codex/games/swsh/pokedexes/galar",
      ]) {
        await page.goto(path, { waitUntil: "networkidle" });
        await expect(page.locator("main")).toBeVisible();
        await hideDevMark(page);

        expect.soft(await overflow(page), `${path} at ${width}`).toBe(0);
        expect
          .soft(await findSmallTaps(page), `${path} taps at ${width}`)
          .toEqual([]);
      }

      /* A long name stays whole on its own line or two, never cut mid word. */
      await page.goto("/app/codex/pokemon/crabominable?game=usum", {
        waitUntil: "networkidle",
      });
      expect
        .soft(
          await page.getByRole("heading", { level: 1 }).evaluate((heading) => {
            const range = document.createRange();

            range.selectNodeContents(heading);

            return range.getClientRects().length;
          }),
          `Crabominable on one line at ${width}`,
        )
        .toBe(1);
    }
  });
});
