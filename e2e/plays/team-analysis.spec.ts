import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";
import { findSmallTaps } from "../support/taps";

test.describe("Team analysis", () => {
  test("reads the team against a full six at its own level @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Analysis run"),
      partner: "Squirtle",
    });

    await page.goto(`/app/plays/play/team/analysis?id=${playId}`, {
      waitUntil: "networkidle",
    });

    for (const title of [
      "Team health",
      "Threat response",
      "Knockout power",
      "Weakness control",
    ]) {
      /* Each card's title opens why it reads the way it does. */
      await expect(
        page.getByRole("button", { name: title, exact: true }),
      ).toBeVisible(forTheAnswer);
    }

    /* The partner joins without a level or moves, so it reads at Lv. 50 by type. */
    await expect(
      page.getByText(
        "A rough read: 1 of yours has no level and 1 has no damaging move recorded.",
      ),
    ).toBeVisible();

    await page
      .getByRole("button", { name: "Team health", exact: true })
      .click();
    const why = page.getByRole("dialog");
    await expect(why).toContainText(
      "six typical Pokémon of mixed types, as strong as yours, at Lv. 50 (your levels aren't recorded). The types are shared across your whole team, so every Pokémon counts.",
    );
    await expect(why).toContainText("A full team has 6");
    await expectAccessible(page);
  });

  test("shows the four grades one a row on a phone's first screen, none wrapping @phone", async ({
    isMobile,
    page,
  }) => {
    test.skip(
      !isMobile,
      "The computer shows them two by two, then four across.",
    );
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Analysis phone run"),
      partner: "Squirtle",
    });

    /* An iPhone in Safari, the size the plan measured. */
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto(`/app/plays/play/team/analysis?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await expect(
      page.getByRole("button", { name: "Team health", exact: true }),
    ).toBeVisible(forTheAnswer);

    /* The tab names the page: no title, and its one summary line stays. */
    const title = page.getByRole("heading", { name: "Team analysis" });
    expect((await title.boundingBox())!.height).toBeLessThanOrEqual(1);
    /* Which team it reads, with a tip that says why. */
    const lineup = page.getByRole("button", { name: /^Active team: / });
    await expect(lineup).toBeVisible();
    await lineup.hover();
    await expect(page.locator('[data-slot="popover-content"]')).toContainText(
      "This Play is still going, so the analysis reads your team as it is now.",
    );
    await expect(page.getByText(/^1 Pokémon$/)).toBeVisible();

    const measure = () =>
      page.locator('main [data-slot="card"]').evaluateAll((cards) =>
        cards.slice(0, 4).map((card) => {
          const box = card.getBoundingClientRect();
          const heading = card.querySelector("h3")!;
          const range = document.createRange();

          range.selectNodeContents(heading);
          const line = range.getClientRects()[0];
          const tip = card.querySelector("button")!.getBoundingClientRect();
          const top = (selector: string) =>
            card.querySelector(selector)!.getBoundingClientRect().top;

          return {
            bottom: box.bottom,
            /* The title on one line: no wrap on a phone. */
            headingLines: range.getClientRects().length,
            left: box.left,
            /* The "i" against the middle of the title's first line. */
            tipOffLine: tip.top + tip.height / 2 - (line.top + line.height / 2),
            top: box.top,
            verdictTop: top("p.font-display"),
            scaleTop: top('[data-slot="grade-part"]'),
          };
        }),
      );

    for (const [width, height] of [
      [390, 664],
      [360, 640],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.scrollTo(0, 0));
      const cards = await measure();
      const size = `at ${width}px`;

      expect(cards, size).toHaveLength(4);
      /* One a row, the same height, each title on one line beside its verdict. */
      for (const [index, card] of cards.entries()) {
        expect(card.left, size).toBe(cards[0].left);
        /* A line with a type's dot in it may sit a pixel or two taller. */
        expect(
          Math.abs(card.bottom - card.top - (cards[0].bottom - cards[0].top)),
          size,
        ).toBeLessThan(2);
        expect(card.headingLines, size).toBe(1);
        expect(card.scaleTop, size).toBeGreaterThan(card.verdictTop);
        if (index)
          expect(card.top, size).toBeGreaterThan(cards[index - 1].bottom);
      }
      for (const card of cards) {
        expect(Math.abs(card.tipOffLine), size).toBeLessThan(1);
      }
      expect(await findSmallTaps(page), size).toEqual([]);
    }

    /* All four whole above the bar on the measured phone. */
    await page.setViewportSize({ width: 390, height: 664 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const barTop = (await page
      .getByRole("navigation", { name: "Play sections" })
      .boundingBox())!.y;

    for (const card of await measure()) {
      expect(card.top).toBeGreaterThanOrEqual(0);
      expect(card.bottom).toBeLessThanOrEqual(barTop);
    }
    await expectAccessible(page);
  });

  test.describe("Defensive matchups focus", () => {
    /* A touch screen at desktop width: taps arrive as touches, not hovers. */
    test.use({ hasTouch: true });

    test("picks out a row or a Pokémon by mouse and keyboard, never by a tap", async ({
      page,
    }) => {
      const playId = await startPlay(page, {
        game: "Pokémon Red, 1996",
        name: uniquePlayName("Matchups focus"),
        partner: "Squirtle",
      });

      await page.goto(`/app/plays/play/team/analysis?id=${playId}`, {
        waitUntil: "networkidle",
      });

      const table = page.getByRole("table", {
        name: "How each attacking type lands on each of your Pokémon",
      });
      const row = (type: string) => table.getByRole("row", { name: type });
      const fireCell = row("Fire").getByRole("cell").first();
      const waterCell = row("Water").getByRole("cell").first();
      const faded = /opacity-40/;

      await row("Fire").getByRole("rowheader").hover();
      await expect(fireCell).not.toHaveClass(faded);
      await expect(waterCell).toHaveClass(faded);

      /* Sorting moves the rows; Fire stays the one picked out. */
      await table.getByRole("button", { name: "Weak" }).click();
      await expect(table.getByRole("row").nth(1)).toContainText("Electric");
      await expect(fireCell).not.toHaveClass(faded);
      await expect(row("Electric").getByRole("cell").first()).toHaveClass(
        faded,
      );
      await table.getByRole("button", { name: "Attacking type" }).click();

      /* A Pokémon's head keeps its whole column. */
      const squirtle = table.getByRole("columnheader", { name: "Squirtle" });
      await squirtle.hover();
      await expect(fireCell).not.toHaveClass(faded);
      await expect(waterCell).not.toHaveClass(faded);
      await expect(row("Water").getByRole("rowheader")).toHaveClass(faded);

      await page.mouse.move(0, 0);
      await expect(table.locator(".opacity-40")).toHaveCount(0);

      /* Tab moves from the first sort head onto the partner's name. */
      await table.getByRole("button", { name: "Attacking type" }).focus();
      await page.keyboard.press("Tab");
      await expect(squirtle.getByText("Squirtle")).toBeFocused();
      await expect(row("Water").getByRole("rowheader")).toHaveClass(faded);
      await page.keyboard.press("Tab");
      await expect(table.locator(".opacity-40")).toHaveCount(0);

      /* A tap is not a hover: nothing stays faded. */
      await row("Fire").getByRole("rowheader").tap();
      await expect(table.locator(".opacity-40")).toHaveCount(0);
    });
  });
});
