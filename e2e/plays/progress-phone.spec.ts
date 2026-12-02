import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";
import { findSmallTaps } from "../support/taps";

/*
 * Progress on a phone (#378): the Pokédex's search and chips pinned on top
 * with Caught or Seen by the thumb, Story on the next objective with its
 * empty places folded away and Record in the dock, and Collectibles one
 * area at a time. The computer keeps its own layout, so these run in the phone
 * project only.
 */

test.describe("Progress on a phone", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, "The computer keeps its layout (progress.spec.ts).");
  });

  test("finds a Pokémon by name and marks it in one tap, Seen from the dock @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone Pokédex run"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/progress/pokedex?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const search = page.getByRole("search").getByRole("searchbox");

    const chips = page.getByRole("group", { name: "Filters" });

    /* The chips carry the counts, so no head takes room over the list. */
    await expect(chips.getByRole("button", { name: "All 151" })).toBeVisible();
    await expect(chips.getByRole("button", { name: "Caught 0" })).toBeVisible();
    expect(await findSmallTaps(page)).toEqual([]);
    await expectAccessible(page);

    /* Four across, one layout. */
    const columns = await page
      .getByRole("button", { name: /^Mark .+ as Caught$/ })
      .evaluateAll(
        (cards) =>
          new Set(
            cards.slice(0, 8).map((card) => card.getBoundingClientRect().x),
          ).size,
      );
    expect(columns).toBe(4);

    /* Typed, then one tap marks it. */
    await search.fill("pidg");
    const caught = waitForAction(page);
    await page.getByRole("button", { name: "Mark Pidgey as Caught" }).click();
    await caught;
    await expect(
      page.getByRole("button", { name: "Clear recorded progress for Pidgey" }),
    ).toHaveAttribute("aria-pressed", "true");
    await search.fill("");
    await expect(chips.getByRole("button", { name: "Caught 1" })).toBeVisible();
    await search.fill("pidg");

    /* What a tap marks waits by the thumb. */
    await page
      .getByRole("region", { name: "What a tap marks" })
      .getByRole("button", { name: "Seen" })
      .click();
    const seen = waitForAction(page);
    await page.getByRole("button", { name: "Mark Pidgeotto as Seen" }).click();
    await seen;
    await expect(
      page.getByRole("button", { name: "Remove Seen from Pidgeotto" }),
    ).toBeVisible();

    /* The chips filter at once, and the search stays pinned as the list scrolls. */
    await search.fill("");
    await page
      .getByRole("group", { name: "Filters" })
      .getByRole("button", { name: "Caught 1" })
      .click();
    await expect(page.getByText("Showing 1 of 151 Pokémon")).toBeVisible();
    await page
      .getByRole("group", { name: "Filters" })
      .getByRole("button", { name: /^All/ })
      .click();
    await page.mouse.wheel(0, 2500);
    await expect(search).toBeInViewport();
  });

  test("opens Story on the next objective with empty places folded and Record in the dock @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone Story run"),
      partner: "Charmander",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const dock = page.getByRole("region", { name: "Next objective" });
    const record = dock.getByRole("button", { name: /^Record / });

    await expect(record).toBeInViewport();
    const firstName = (await record.textContent())!.replace(/^Record /, "");

    /* Places with nothing to do there fold away; one with a battle stays. */
    await expect(page.getByRole("button", { name: /^Route 1\b/ })).toHaveCount(
      0,
    );
    await expect(
      page.getByRole("button", { name: /^Route 22\b/ }).first(),
    ).toBeVisible();
    expect(await findSmallTaps(page)).toEqual([]);
    await expectAccessible(page);
    await page.getByRole("button", { name: "All places" }).click();
    await expect(
      page.getByRole("button", { name: /^Route 1\b/ }).first(),
    ).toBeVisible();

    /* One tap records it where you are, and the dock moves on. */
    const recorded = waitForAction(page);
    await record.click();
    await recorded;
    await expect(page.getByText(`${firstName} recorded`)).toBeVisible();
    await expect(record).not.toHaveText(`Record ${firstName}`);
  });

  test("shows collectibles one area at a time, with big tiles to tick and Hide collected @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Gold, 1999",
      name: uniquePlayName("Phone Unown run"),
      partner: "Cyndaquil",
    });

    await page.goto(`/app/plays/play/progress/collectibles?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const areas = page.getByRole("list", { name: "Areas" });

    await expect(areas.getByRole("button")).toHaveCount(4, forTheAnswer);
    expect(await findSmallTaps(page)).toEqual([]);
    await expectAccessible(page);

    /* An area opens on its own list; the rest stay behind Areas. */
    await areas
      .getByRole("button", { name: /^After the west chamber/ })
      .click();
    const ticks = page.getByRole("button", { name: /^Unown .+ found$/ });
    const count = await ticks.count();

    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(26);
    expect(await findSmallTaps(page)).toEqual([]);

    /* A tick marks it found with no toast over the list; Hide collected leaves what's still missing. */
    const found = waitForAction(page);
    await ticks.first().click();
    await found;
    await expect(ticks.first()).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
    await page.getByRole("button", { name: "Hide collected" }).click();
    await expect(ticks).toHaveCount(count - 1);

    await page.getByRole("button", { name: "Areas" }).click();
    await expect(areas).toBeVisible();
  });
});
