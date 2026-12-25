import { expect, test, type Locator, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import { expectNoClippedFocusRings } from "../support/clipping";
import { savePlan } from "../support/plans";
import { startPlay, uniquePlayName } from "../support/plays";
import { findSidewaysScrollers } from "../support/sideways";
import { findSmallTaps } from "../support/taps";

/*
 * The Codex and every list on a phone (below 768px). A list keeps its
 * search and one Filters button on a row under the red bar, the rest in one
 * sheet. A Pokémon's entry is one card of rows that open, what you look up
 * mid game first. Nothing but a table scrolls sideways: a few tabs share
 * the row, and a longer pick (the generation, a game's Pokédex) is a menu.
 * A game's page switches between its two versions' exclusives and sends
 * Plan a team to the Planner tab (`plan-a-team.spec.ts`). The computer
 * keeps its folding toolbar and its pages (`codex.spec.ts`).
 */
const titleBar = (page: Page) => page.locator("[data-phone-title-bar]");

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

/* The dev server's own corner mark is no part of the app. */
const hideDevMark = (page: Page) =>
  page.addStyleTag({ content: "nextjs-portal{display:none!important}" });

/* A row of a Pokémon's entry, by its id, and the button that opens it. */
const entryRow = (page: Page, id: string) => {
  const row = page.locator(`#${id}`);

  return { row, trigger: row.getByRole("button").first() };
};

/* How many screens tall the page is. */
const screens = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollHeight / window.innerHeight,
  );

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

/*
 * The strip of wall between a page's band and the search row under it, or
 * null when the row doesn't sit under a band.
 */
const gapUnderBand = (row: Locator) =>
  row.evaluate((element) => {
    const band = element.previousElementSibling;

    return band?.classList.contains("page-band")
      ? element.getBoundingClientRect().top -
          band.getBoundingClientRect().bottom
      : null;
  });

type PhoneList = {
  /* Its row sits right under the page's band (its title and tabs). */
  band?: boolean;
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
  { band = false, label, path, pinned = true }: PhoneList,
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

  /*
   * Under a band the row is one piece with it: no strip of the wall shows
   * between the page's head and its search (the Collection once had one).
   */
  const above = await gapUnderBand(row);

  if (band) {
    expect(above, `${path} row sits under its band`).not.toBeNull();
  }

  if (above !== null) {
    expect(Math.abs(above), `${path} row joins its band`).toBeLessThan(1);
  }

  expect(await findSidewaysScrollers(page), `${path} sideways`).toEqual([]);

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
        band: true,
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
      { band: true, label: /^Search and filter /, path: "/app/collection" },
      {
        band: true,
        label: /^Search and filter /,
        path: "/app/collection?view=favourites",
      },
      {
        band: true,
        label: /^Search and filter /,
        path: "/app/collection?view=games",
      },
      { band: true, label: /^Search and filter /, path: "/app/plans" },
      {
        band: true,
        label: /^Search and filter your /,
        path: "/app/library?tab=rules",
      },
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

  test("a Pokémon's entry is rows that open, Where to find first and open, inside three screens @phone", async ({
    page,
  }) => {
    test.setTimeout(180_000);

    const height = 664;

    await page.setViewportSize({ width: 390, height });
    await page.goto("/app/codex/pokemon/charizard?game=swsh", {
      waitUntil: "networkidle",
    });
    await expect(
      page.getByRole("heading", { level: 1, name: "Charizard" }),
    ).toBeVisible(forTheAnswer);

    /* What you look up mid game, in order, then the facts you rarely need. */
    const order = [
      "where-to-find",
      "evolution",
      "type-matchups",
      "abilities",
      "learnset",
      "base-stats",
      "training",
      "breeding",
      "pokedex-numbers",
      "pokedex-entry",
    ];
    const tops = await Promise.all(order.map((id) => topOf(page, id)));

    expect(tops).toEqual([...tops].sort((first, second) => first - second));
    /* Each row is a card of its own, with no group titles over them. */
    for (const id of order) {
      expect(
        await page
          .locator(`#${id}`)
          .evaluate((row) => row.parentElement?.dataset.slot),
        id,
      ).toBe("card");
    }
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: /^(Finding it|Battling|Raising)$/,
      }),
    ).toHaveCount(0);

    /* Only Where to find is open, and every closed row says its answer. */
    for (const id of order) {
      await expect(entryRow(page, id).trigger, id).toHaveAttribute(
        "aria-expanded",
        id === "where-to-find" ? "true" : "false",
      );
    }

    await expect(entryRow(page, "evolution").trigger).toContainText(
      "Charmander → Charmeleon → Charizard",
    );
    await expect(entryRow(page, "type-matchups").trigger).toContainText(
      /Weak to.*Rock/,
    );
    await expect(entryRow(page, "abilities").trigger).toContainText(
      "Blaze, Solar Power",
    );
    await expect(entryRow(page, "learnset").trigger).toContainText(
      /\d+ moves in Sword and Shield/,
    );
    await expect(entryRow(page, "base-stats").trigger).toContainText(
      "Total 534",
    );

    /* The band keeps to the Pokémon: its Pokédex words wait in their row. */
    await expect(
      page.getByRole("region", { name: "Charizard" }),
    ).not.toContainText("tall and");

    /* Pokémon with many places and long Pokédex words, on the narrower phones too. */
    for (const width of [390, 360, 320]) {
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
          .soft(await screens(page), `${entry} at ${width}`)
          .toBeLessThan(3.5);
        expect.soft(await overflow(page), `${entry} at ${width}`).toBe(0);
        expect
          .soft(await findSidewaysScrollers(page), `${entry} at ${width}`)
          .toEqual([]);
      }
    }
  });

  test("a row opens in place and the entry remembers it for the next Pokémon @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app/codex/pokemon/charizard?game=swsh", {
      waitUntil: "networkidle",
    });
    await expect(
      page.getByRole("heading", { level: 1, name: "Charizard" }),
    ).toBeVisible(forTheAnswer);

    const stats = entryRow(page, "base-stats");
    const before = await topOf(page, "base-stats");

    await stats.trigger.click();
    await expect(stats.trigger).toHaveAttribute("aria-expanded", "true");
    await expect(stats.row.getByRole("meter").first()).toBeVisible();
    /* It opens where it is: the row doesn't move. */
    expect(await topOf(page, "base-stats")).toBe(before);

    /* Where to find closes and the page shrinks to its rows. */
    await entryRow(page, "where-to-find").trigger.click();
    await expect(entryRow(page, "where-to-find").trigger).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(entryRow(page, "where-to-find").trigger).toContainText(
      /Sword and Shield, /,
    );

    /* The next Pokémon opens the same way. */
    await page.goto("/app/codex/pokemon/pikachu?game=swsh", {
      waitUntil: "networkidle",
    });
    await expect(entryRow(page, "base-stats").trigger).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(entryRow(page, "where-to-find").trigger).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    await expectAccessible(page);
  });

  test("an entry with every row open still fits, ends where its content does and reads to a screen reader @phone", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 360, height: 664 });
    await page.goto("/app/codex/pokemon/eevee?game=swsh", {
      waitUntil: "networkidle",
    });
    await hideDevMark(page);

    for (const id of [
      "evolution",
      "type-matchups",
      "abilities",
      "learnset",
      "base-stats",
      "training",
      "breeding",
      "pokedex-numbers",
      "pokedex-entry",
    ]) {
      await entryRow(page, id).trigger.click();
      await expect(entryRow(page, id).trigger).toHaveAttribute(
        "aria-expanded",
        "true",
      );
    }

    expect(await overflow(page)).toBe(0);
    expect(await findSidewaysScrollers(page)).toEqual([]);
    expect(await findSmallTaps(page)).toEqual([]);
    /* What starts an open row (a stage, the Game menu) shows its whole ring. */
    await expectNoClippedFocusRings(page);

    /* The page is as tall as what it shows: nothing blank under the last row. */
    const blank = await page.evaluate(() => {
      const main = document.querySelector("main")!;

      return (
        document.documentElement.scrollHeight -
        (main.getBoundingClientRect().bottom + window.scrollY)
      );
    });

    expect(blank).toBeLessThan(160);
    await expectAccessible(page);
  });

  test("a link straight to a row opens it, clear of the red bar @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app/codex/pokemon/charizard?game=swsh#base-stats", {
      waitUntil: "networkidle",
    });

    const stats = entryRow(page, "base-stats");

    await expect(stats.trigger).toHaveAttribute("aria-expanded", "true");
    await expect(stats.row.getByRole("meter").first()).toBeVisible();

    const bar = (await titleBar(page).boundingBox())!;

    /* The page went to it: on screen, and not under the bar. */
    const box = (await stats.row.boundingBox())!;

    expect(box.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
    expect(box.y).toBeLessThan(664 / 2);
    /* No row of section links: the rows are their own index. */
    await expect(
      page.getByRole("navigation", { name: "Charizard: sections" }),
    ).toHaveCount(0);
  });

  test("the generation is the path's last step, a menu with each generation's games @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app/codex/pokemon/pikachu?game=swsh", {
      waitUntil: "networkidle",
    });

    const generation = page
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("combobox", { name: /^Choose another generation/ });

    await expect(generation).toContainText("Generation VIII");
    /* Each slash sits as far from what ends before it as the first one does. */
    const gaps = await page
      .getByRole("navigation", { name: "Breadcrumb" })
      .locator("li")
      .evaluateAll((items) =>
        items.slice(1).map((item) => {
          const slash = item.querySelector("[aria-hidden]")!;
          const before = item.previousElementSibling!.querySelectorAll(
            "a, button:not([hidden]) svg",
          );
          const end = [...before]
            .map((element) => element.getBoundingClientRect())
            .filter((box) => box.width > 0)
            .at(-1)!;

          return Math.round(slash.getBoundingClientRect().left - end.right);
        }),
      );

    expect(gaps).toHaveLength(2);
    expect(Math.abs(gaps[1]! - gaps[0]!)).toBeLessThanOrEqual(2);
    /* No row of nine pills to scroll through. */
    await expect(
      page.getByRole("navigation", { name: "Generation" }),
    ).toHaveCount(0);

    await generation.click();

    const options = page.getByRole("option");

    await expect(options).toHaveCount(9);
    await expect(options.filter({ hasText: "Generation VIII" })).toContainText(
      "Sword and Shield",
    );
    await options.filter({ hasText: /^Generation I(?!I|V|X)/ }).click();
    await expect(page).toHaveURL(/game=(rb|yellow)/);
    await expect(generation).toContainText(/Generation I(?![IVX])/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pikachu");
  });

  test("a generation the Pokémon isn't in can't be picked @phone", async ({
    page,
  }) => {
    await page.goto("/app/codex/pokemon/wooloo?game=swsh", {
      waitUntil: "networkidle",
    });
    await page
      .getByRole("combobox", { name: /^Choose another generation/ })
      .click();

    const first = page.getByRole("option").first();

    await expect(first).toContainText("Not in these games");
    await expect(first).toHaveAttribute("aria-disabled", "true");
  });

  test("the evolution chart draws no arrow between branches, and its marks say their words on a tap @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app/codex/pokemon/eevee?game=swsh", {
      waitUntil: "networkidle",
    });

    const evolution = entryRow(page, "evolution");

    await expect(evolution.trigger).toContainText("Eevee and 8 evolutions");
    await evolution.trigger.click();

    /*
     * A group for each generation they came in, Eevee before each, its
     * three or fewer stacked beside it. The keyboard meets Eevee once.
     */
    const stages = evolution.row.getByRole("link");

    await expect(stages).toHaveCount(9);
    await expect(stages.first()).toHaveAttribute("aria-current", "page");
    await expect(stages.nth(1)).toContainText("Vaporeon");
    await expect(
      evolution.row.locator('a[aria-hidden="true"][tabindex="-1"]:visible'),
    ).toHaveCount(3);

    const boxes = await stages.evaluateAll((links) =>
      links.map((link) => {
        const box = link.getBoundingClientRect();

        return { left: Math.round(box.left), top: Math.round(box.top) };
      }),
    );

    expect(boxes[0]!.left).toBeLessThan(boxes[1]!.left);
    /* Vaporeon, Jolteon and Flareon stacked, then the next group under them. */
    expect(boxes[2]!.left).toBe(boxes[1]!.left);
    expect(boxes[3]!.left).toBe(boxes[1]!.left);
    expect(boxes[2]!.top).toBeGreaterThan(boxes[1]!.top);
    expect(boxes[4]!.top).toBeGreaterThan(boxes[3]!.top);

    /* The arrow shows a mark, its words open on a tap. */
    const water = evolution.row.getByRole("button", {
      name: "Into Vaporeon: Use Water Stone",
    });

    await expect(
      water.locator(':scope > span[aria-hidden="true"]'),
    ).not.toContainText("Water Stone");
    await water.click();
    await expect(page.locator('[data-slot="popover-content"]')).toContainText(
      "Use Water Stone",
    );
    await page.keyboard.press("Escape");

    await stages.nth(1).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Vaporeon",
    );
    /* The row stays open on the next entry, with Vaporeon the one picked. */
    await expect(
      entryRow(page, "evolution").row.locator('[aria-current="page"]:visible'),
    ).toContainText("Vaporeon");

    /* Three stages read down, two branches side by side, each going on alone. */
    await page.goto("/app/codex/pokemon/wurmple?game=oras", {
      waitUntil: "networkidle",
    });
    /* A full load opens the device first, as every app page does. */
    await expect(
      page.getByRole("heading", { level: 1, name: "Wurmple" }),
    ).toBeVisible(forTheAnswer);

    const line = await entryRow(page, "evolution")
      .row.getByRole("link")
      .evaluateAll((links) =>
        Object.fromEntries(
          links.map((link) => {
            const box = link.getBoundingClientRect();

            return [
              link.textContent?.replace(/^#\d+/, "").trim(),
              { left: Math.round(box.left), top: Math.round(box.top) },
            ];
          }),
        ),
      );

    expect(line.Silcoon!.top).toBeGreaterThan(line.Wurmple!.top);
    expect(line.Silcoon!.top).toBe(line.Cascoon!.top);
    expect(line.Beautifly!.left).toBe(line.Silcoon!.left);
    expect(line.Beautifly!.top).toBeGreaterThan(line.Silcoon!.top);
    expect(line.Dustox!.left).toBe(line.Cascoon!.left);

    /* Two marks on an arrow still leave both cards whole on a 320px phone. */
    await page.setViewportSize({ width: 320, height: 664 });
    await page.goto("/app/codex/pokemon/burmy?game=platinum", {
      waitUntil: "networkidle",
    });

    const burmy = entryRow(page, "evolution").row;
    const edges = await burmy.evaluate((row) => {
      const card = row.closest('[data-slot="card"]')!.getBoundingClientRect();
      const links = [...row.querySelectorAll("a")].map(
        (link) => link.getBoundingClientRect().right,
      );

      return { card: card.right, links: Math.max(...links) };
    });

    expect(edges.links).toBeLessThanOrEqual(edges.card - 8);

    /* Milcery's nine, three groups of three, whole on a 320px phone. */
    await page.goto("/app/codex/pokemon/milcery?game=swsh", {
      waitUntil: "networkidle",
    });

    const milcery = await entryRow(page, "evolution").row.evaluate((row) => {
      const card = row.closest('[data-slot="card"]')!.getBoundingClientRect();
      const links = [...row.querySelectorAll("a")]
        .filter((link) => link.checkVisibility())
        .map((link) => link.getBoundingClientRect());

      return {
        card: { left: card.left, right: card.right },
        links: links.map((link) => ({ left: link.left, right: link.right })),
      };
    });

    /* Milcery three times, each before three Alcremie. */
    expect(milcery.links).toHaveLength(12);
    for (const link of milcery.links) {
      expect(link.left).toBeGreaterThanOrEqual(milcery.card.left);
      expect(link.right).toBeLessThanOrEqual(milcery.card.right);
    }
  });

  test("where to find opens on the game you read, its versions as one row, with the rest a tap away @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app/codex/pokemon/magikarp?game=swsh", {
      waitUntil: "networkidle",
    });

    const whereToFind = page.locator("#where-to-find");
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
    /* The places say how it is met: no "Native Encounter" over them. */
    await expect(swordAndShield).not.toContainText("Encounter");

    /* A place and how it is met share a line, set apart by space. */
    await expect(
      swordAndShield
        .getByRole("listitem")
        .first()
        .locator('[data-slot="fact-row"]')
        .first(),
    ).toContainText(", ");
    /* An expansion is part of its games: no line inside the block. */
    expect(
      await whereToFind
        .locator("dl")
        .first()
        .locator(":scope > div")
        .first()
        .evaluate((row) => getComputedStyle(row).borderBottomWidth),
    ).toBe("0px");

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
    /* A thin line sets each block of games apart from the next. */
    expect(
      await whereToFind
        .locator("#where-to-find-other-games dl")
        .first()
        .evaluate((block) => getComputedStyle(block).borderBottomWidth),
    ).toBe("1px");
    await expectAccessible(page);
  });

  test("the learnset opens on Level up, with the other ways and All as tabs @phone", async ({
    page,
  }) => {
    await page.goto("/app/codex/pokemon/charizard?game=swsh", {
      waitUntil: "networkidle",
    });

    const { row: learnset, trigger } = entryRow(page, "learnset");
    const ways = learnset.getByRole("group", { name: /learn/i });
    const game = learnset.getByRole("combobox", { name: "Game" });
    /* The game is a menu and the ways wrap: nothing to scroll sideways. */
    const pickAnotherGame = async () => {
      await game.click();
      await page
        .getByRole("option", { selected: false })
        .and(page.locator(":not([aria-disabled=true])"))
        .first()
        .click();
    };

    await trigger.click();
    expect(await findSidewaysScrollers(page)).toEqual([]);

    await expect(ways.getByRole("button").first()).toContainText("Level up");
    await expect(ways.getByRole("button").first()).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(ways.getByRole("button").last()).toContainText("All");

    /* A move is one line, and its name opens what it does. */
    await learnset.getByRole("button", { name: "Flamethrower" }).click();
    await expect(
      page.getByText("May burn the target (10% chance)."),
    ).toBeVisible();
    await page.keyboard.press("Escape");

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
    await pickAnotherGame();
    await expect(ways.getByRole("button").last()).toContainText("All");
    await expect(ways.getByRole("button").last()).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    /* With no search, another game opens on Level up as the entry did. */
    await learnset.getByRole("searchbox", { name: "Search moves" }).fill("");
    await pickAnotherGame();
    await expect(ways.getByRole("button").first()).toContainText("Level up");
    await expect(ways.getByRole("button").first()).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("a learnset's words stay in their column down to 320px @phone", async ({
    page,
  }) => {
    /* Long names, long ways to learn ("Move Reminder") and DLC names. */
    await page.goto("/app/codex/pokemon/blaziken?game=sv", {
      waitUntil: "networkidle",
    });

    const { row: learnset, trigger } = entryRow(page, "learnset");

    await trigger.click();
    await learnset
      .getByRole("group", { name: /learn/i })
      .getByRole("button", { name: /^All/ })
      .click();
    await expect(learnset.getByText("Move Reminder").first()).toBeAttached();

    for (const width of [390, 380, 360, 320]) {
      await page.setViewportSize({ height: 800, width });

      expect(
        await learnset.locator("tbody td").evaluateAll((cells) =>
          cells.flatMap((cell) => {
            const edge = cell.getBoundingClientRect().right;
            const words = [...cell.querySelectorAll("*"), cell].filter(
              (part) => !part.closest(".sr-only, .max-md\\:sr-only"),
            );
            const right = Math.max(
              ...words.flatMap((part) =>
                [...part.childNodes]
                  .filter((node) => node.nodeType === Node.TEXT_NODE)
                  .flatMap((node) => {
                    const range = document.createRange();

                    range.selectNodeContents(node);

                    return [...range.getClientRects()].map(
                      (rect) => rect.right,
                    );
                  }),
              ),
            );

            return right > edge + 0.5 ? [cell.textContent] : [];
          }),
        ),
        `at ${width}px`,
      ).toEqual([]);
      expect(await findSidewaysScrollers(page)).toEqual([]);
    }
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
    /* The switch names the game: nothing under it says "Only in Sword" again. */
    await expect(exclusives.getByText(/Only in/)).toHaveCount(0);
    await expect(exclusives.getByRole("heading", { level: 3 })).toHaveCount(0);
    await expect(
      exclusives.getByRole("list", { name: "Sword exclusives" }),
    ).toBeVisible();
    await expect(exclusives.getByText("Trade for these")).toHaveCount(0);

    /* A form shows its species' name, read out by its own. */
    await exclusives.getByRole("button", { name: /^Show all/ }).click();
    const darumaka = exclusives.getByRole("link", {
      name: "Galarian Darumaka",
    });

    await expect(darumaka.locator("b")).toHaveText(/^Darumaka/);
    await expect(darumaka.locator('b [aria-hidden="true"]')).toHaveText(
      "Darumaka",
    );

    await versions.getByRole("button", { name: /^Shield/ }).click();
    await expect(
      exclusives.getByRole("list", { name: "Shield exclusives" }),
    ).toBeVisible();
    await expect(exclusives.getByText("Trade for these")).toBeVisible();
    await expect(
      exclusives.getByRole("list", { name: "Sword exclusives" }),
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

  test("a game's Pokédexes are a menu at the end of the path @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/app/codex/games/swsh/pokedexes/galar", {
      waitUntil: "networkidle",
    });

    /* No row of Pokédexes to scroll through, and no line of words over the list. */
    await expect(
      page.getByRole("navigation", { name: /Pokédexes/ }),
    ).toBeHidden();
    await expect(page.getByText(/Pokémon of this Pokédex in/)).toBeHidden();
    expect(await findSidewaysScrollers(page)).toEqual([]);

    const picker = page.getByRole("combobox", {
      name: "Choose another Pokédex. Now showing the Galar Pokédex",
    });

    await picker.click();
    await expect(page.getByRole("option")).toHaveText([
      /Galar.*400 Pokémon/,
      /Isle of Armor.*Pokémon/,
      /Crown Tundra.*Pokémon/,
    ]);
    await page.getByRole("option", { name: /Isle of Armor/ }).click();
    await expect(page).toHaveURL(/pokedexes\/isle-of-armor/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Isle of Armor Pokédex",
    );

    /* A game with one Pokédex has nothing to pick: its name ends the path. */
    await page.goto("/app/codex/games/rb/pokedexes/kanto", {
      waitUntil: "networkidle",
    });
    await expect(
      page.getByRole("combobox", { name: /Choose another Pokédex/ }),
    ).toHaveCount(0);
  });

  test("a page's few tabs share the row and its words step aside @phone", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    /* 700px is a phone too, where the page's column steps wider from 640px. */
    for (const width of [700, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 664 });

      for (const { path, tabs } of [
        { path: "/app/collection", tabs: "Collection" },
        { path: "/app/library", tabs: "Library sections" },
      ]) {
        await page.goto(path, { waitUntil: "networkidle" });

        /* The search row, where the list has one, is one piece with the band. */
        const search = page.getByRole("search");

        if (await search.count()) {
          expect(
            Math.abs((await gapUnderBand(search.first())) ?? 0),
            `${path} at ${width}`,
          ).toBeLessThan(1);
        }

        const row = page.getByRole("navigation", { name: tabs });
        const links = row.getByRole("link");

        await expect(links).toHaveCount(3);
        expect(
          await findSidewaysScrollers(page),
          `${path} at ${width}`,
        ).toEqual([]);

        /* Every tab is on screen, whole, on one line. */
        const boxes = await links.evaluateAll((items) =>
          items.map((item) => {
            const box = item.getBoundingClientRect();

            return {
              cut: item.scrollWidth > item.clientWidth + 1,
              left: box.left,
              right: box.right,
              top: Math.round(box.top),
            };
          }),
        );

        expect(new Set(boxes.map((box) => box.top)).size).toBe(1);
        expect(boxes.every((box) => !box.cut)).toBe(true);
        expect(boxes[0]!.left).toBeGreaterThanOrEqual(0);
        expect(boxes.at(-1)!.right).toBeLessThanOrEqual(width);
        expect(await overflow(page), `${path} at ${width}`).toBe(0);
      }
    }

    /* The words under a title are for a wider screen. */
    await page.goto("/app/library", { waitUntil: "networkidle" });
    await expect(page.getByText(/^Your rules, presets and tags/)).toBeHidden();
    await page.goto("/app/codex/games/swsh", { waitUntil: "networkidle" });
    await expect(page.getByText(/^Galar's debut/)).toBeHidden();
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
