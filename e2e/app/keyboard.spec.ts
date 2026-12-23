import { expect, test } from "../support/test";

import { findKeyboardProblems, pressEnterOn } from "../support/keyboard";
import { startPlay, uniquePlayName } from "../support/plays";

/*
 * The main functions with the keyboard alone: Tab shows where you are on
 * every page, and closing something puts you back where you were, never at
 * the top of the page. What each part's ring looks like, and that no parent
 * cuts it, is in `focus-rings.spec.ts`.
 */
const appPages = [
  "/app",
  "/app/plays",
  "/app/planner?vg=rb",
  "/app/library",
  "/app/collection",
  "/app/statistics",
  "/app/settings",
  "/app/codex/pokemon",
  "/app/codex/pokemon/pikachu",
  "/app/codex/games",
] as const;

const playViews = [
  "",
  "/team",
  "/team/analysis",
  "/progress/story",
  "/progress/pokedex",
  "/progress/collectibles",
  "/history",
  "/settings",
] as const;

/* As far as Tab goes on each page: past its bars, head and first rows. */
const stopsPerPage = 36;

test.describe("The keyboard alone", () => {
  for (const [label, toPaths] of [
    ["the app's pages", () => appPages],
    [
      "a Play's views",
      (playId: string) =>
        playViews.map((view) => `/app/plays/play${view}?id=${playId}`),
    ],
  ] as const) {
    test(`Tab always shows where you are on ${label} @phone`, async ({
      page,
    }) => {
      test.setTimeout(180_000);

      const playId = await startPlay(page, {
        game: "Pokémon Red, 1996",
        name: uniquePlayName("Keyboard"),
        partner: "Squirtle",
      });

      for (const path of toPaths(playId)) {
        await test.step(path, async () => {
          await page.goto(path, { waitUntil: "networkidle" });
          /* Past the start screen, which has no title, and its lists drawn. */
          await expect(
            page
              .getByRole("heading", { level: 1 })
              .filter({ visible: true })
              .first(),
          ).toBeVisible();
          await expect(page.locator("main [aria-busy=true]")).toHaveCount(0);
          expect
            .soft(await findKeyboardProblems(page, stopsPerPage), path)
            .toEqual([]);
        });
      }
    });
  }

  test("a tip opens as you reach its words, and focus stays on them", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Keyboard"),
      partner: "Squirtle",
    });

    await page.goto(`/app/plays/play/team/analysis?id=${playId}`, {
      waitUntil: "networkidle",
    });

    const tips = page.locator('[data-slot="popover-content"]');
    const health = page.getByRole("button", { name: /Team health/ }).first();
    const threat = page
      .getByRole("button", { name: /Threat response/ })
      .first();

    /* The step before, so a real Tab reaches the words. */
    await health.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(tips.filter({ hasText: "Team health" })).toBeVisible();
    await expect(health).toBeFocused();
    await expect(health).toHaveAccessibleDescription(/\w/);

    /* The next words are one Tab away, and the first tip closes. */
    await page.keyboard.press("Tab");
    await expect(threat).toBeFocused();
    await expect(tips).toHaveCount(1);

    await page.keyboard.press("Escape");
    await expect(tips).toHaveCount(0);
    await expect(threat).toBeFocused();
  });

  test("a name dialog closes back on the button that opened it", async ({
    page,
  }) => {
    for (const [path, button] of [
      ["/app/library?tab=rules", "New rule"],
      ["/app/library?tab=tags", "New tag"],
    ] as const) {
      await page.goto(path, { waitUntil: "networkidle" });

      const opener = page.getByRole("button", { name: button });

      await pressEnterOn(page, opener);
      await expect(
        page.getByRole("dialog", { name: button }).getByRole("textbox").first(),
      ).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(opener).toBeFocused();
    }
  });

  test("a dialog opened from a ⋯ menu closes back on the ⋯", async ({
    page,
  }) => {
    const name = uniquePlayName("Keyboard");

    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name,
      partner: "Squirtle",
    });
    await page.goto("/app/plays", { waitUntil: "networkidle" });

    const menu = page.getByRole("button", { name: `${name}: more actions` });

    await pressEnterOn(page, menu);
    await pressEnterOn(page, page.getByRole("menuitem", { name: "Rename" }));
    await expect(page.getByRole("dialog").getByRole("textbox")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
  });

  test("a Pokémon moved in the Planner keeps focus in its new slot", async ({
    page,
  }) => {
    await page.goto("/app/planner?vg=rb", { waitUntil: "networkidle" });
    await pressEnterOn(
      page,
      page.getByRole("button", { name: /^Bulbasaur\b/ }),
    );
    await pressEnterOn(page, page.getByRole("button", { name: /^Pikachu\b/ }));

    const team = page.getByRole("region", { name: "Your team" });

    await pressEnterOn(
      page,
      team.getByRole("button", { name: /slot 1\. Edit$/ }),
    );

    const sheet = page.getByRole("dialog", { name: "Bulbasaur" });

    await pressEnterOn(page, sheet.getByRole("button", { name: /slot 2/ }));
    await pressEnterOn(page, sheet.getByRole("button", { name: "Save" }));
    await expect(sheet).toBeHidden();
    await expect(
      team.getByRole("button", { name: /^Bulbasaur.*slot 2\. Edit$/ }),
    ).toBeFocused();
  });

  test("a new tag leaves focus on Add tag", async ({ page }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Keyboard"),
      partner: "Squirtle",
    });

    await page.goto(`/app/plays/play/settings?id=${playId}`, {
      waitUntil: "networkidle",
    });

    const addTag = page.getByRole("combobox", { name: "Add tag" });

    await pressEnterOn(page, addTag);
    await page
      .getByRole("combobox", { name: "Search or name a new tag" })
      .fill("Keyboard run");

    await expect(
      page.getByRole("option", { name: /Keyboard run/ }),
    ).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("button", { name: "Remove Keyboard run" }),
    ).toBeAttached();
    await expect(addTag).toBeFocused();
  });
});
