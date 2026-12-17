import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { waitForAction } from "../support/actions";
import { measurePlayRows } from "../support/boxes";
import { openPlayHead, startPlay, uniquePlayName } from "../support/plays";

/*
 * Statistics reads the Plays on this device: every section always shows,
 * from no Play at all, however small its numbers. One or two Plays earn the plain
 * title; the specialist and hopper titles are covered by the stats model's
 * unit tests.
 */
test.describe("Statistics", () => {
  test("shows every section from no Play at all, then one, then two @phone", async ({
    page,
  }) => {
    const sections = [
      "Most picked",
      "Types you pick",
      "Old friends",
      "Regions you've travelled",
      "Where your time went",
    ];
    const expectEverySection = async () => {
      for (const section of sections) {
        await expect(page.getByRole("region", { name: section })).toBeVisible();
      }
    };

    /* No Play yet: the page is all there, and says how each part fills in. */
    await page.goto("/app/statistics", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("heading", { level: 1, name: "Pokémon Trainer" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Your first Play starts here" }),
    ).toBeVisible();
    await expectEverySection();
    await expect(
      page.getByRole("region", { name: "Most picked" }),
    ).toContainText("No favourite yet");
    await expectAccessible(page);

    await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: uniquePlayName("Stats run"),
      partner: "Charmander",
    });
    await page.goto("/app/statistics", { waitUntil: "networkidle" });

    /* One Play: the same page as with many, its numbers small. */
    await expect(
      page.getByRole("heading", { level: 1, name: "Pokémon Trainer" }),
    ).toBeVisible();
    await expect(page.getByText("Pokémon met")).toBeVisible();
    await expectEverySection();
    await expect(
      page.getByRole("heading", { name: "Your first Play starts here" }),
    ).toHaveCount(0);
    await expectAccessible(page);

    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Stats run"),
      partner: "Squirtle",
    });
    await page.goto("/app/statistics", { waitUntil: "networkidle" });

    await expect(
      page.getByRole("heading", { level: 1, name: "Pokémon Trainer" }),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Regions you've travelled" }),
    ).toContainText("2 Plays");
    await expectAccessible(page);
  });

  /*
   * Where your time went shows the Plays with the most time (five, three on
   * a phone) and a last row that opens them all: that row lines up with the
   * Plays above it, measured, not looked at.
   */
  test("See all lines up with the Plays above it @phone", async ({ page }) => {
    test.slow();

    const games = [
      "Pokémon Red, 1996",
      "Pokémon Blue, 1996",
      "Pokémon Gold, 1999",
      "Pokémon Silver, 1999",
      "Pokémon Crystal, 2000",
      "Pokémon Ruby, 2002",
    ];

    for (const [index, game] of games.entries()) {
      await startPlay(page, {
        game,
        name: uniquePlayName("Time run"),
        partner: null,
      });
      await openPlayHead(page);
      await page.getByRole("button", { name: "Add playtime" }).click();
      const playtime = page.getByRole("dialog", { name: "Playtime" });

      await playtime
        .getByRole("spinbutton", { name: "Hours" })
        .fill(String(30 - index * 4));
      const saved = waitForAction(page);

      await playtime.getByRole("button", { name: "Save" }).click();
      await saved;
      await expect(playtime).toBeHidden();
    }

    await page.goto("/app/statistics", { waitUntil: "networkidle" });

    const time = page.getByRole("region", { name: "Where your time went" });
    const seeAll = time.getByRole("button", { name: "See all 6 Plays" });

    await expect(seeAll).toBeVisible();

    const rows = await measurePlayRows(time.getByRole("list"));
    const [first] = rows;

    expect(rows.length).toBeGreaterThan(2);
    for (const row of rows) {
      expect(Math.abs(row.height - first!.height)).toBeLessThanOrEqual(1);
      expect(Math.abs(row.wordsLeft - first!.wordsLeft)).toBeLessThanOrEqual(1);
      expect(Math.abs(row.arrowRight - first!.arrowRight)).toBeLessThanOrEqual(
        1,
      );
    }

    await seeAll.click();
    await expect(
      page
        .getByRole("dialog", { name: "Where your time went" })
        .getByRole("link"),
    ).toHaveCount(6);
  });
});
