import { expect, test } from "../support/test";

import { startPlay, uniquePlayName } from "../support/plays";
import { findSmallTaps, measureTapArea } from "../support/taps";
import { pickStoryList } from "../support/story";

/*
 * A thumb's 44px on every screen of a Play (#417): every control takes a
 * tap at least 44px across and down, by what the browser hits, from the
 * smallest phone up. A new Play shows its first steps, an open team place,
 * the stamp card and Story's folded chapter heads; a rule puts a × in Settings.
 */
test.describe("Taps on a Play's phone screens", () => {
  test.beforeEach(({ page }) => pickStoryList(page));

  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, "The computer is used with a pointer.");
  });

  test("every control is a 44px tap at 390, 360 and 320 @phone", async ({
    page,
  }) => {
    test.setTimeout(240_000);

    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone taps run"),
      partner: "Bulbasaur",
      rules: [{ name: "Level caps" }],
    });
    const views = [
      "",
      "/team",
      "/team/plan",
      "/team/analysis",
      "/progress/story",
      "/progress/pokedex",
      "/progress/collectibles",
      "/history",
      "/settings",
      /* A phone opens each card of a Play's settings on its own page. */
      "/settings?section=rules",
    ];

    for (const width of [390, 360, 320]) {
      await page.setViewportSize({ width, height: 800 });

      for (const view of views) {
        const [path, query] = view.split("?");

        await page.goto(
          `/app/plays/play${path}?id=${playId}${query ? `&${query}` : ""}`,
          {
            waitUntil: "networkidle",
          },
        );
        await expect(page.locator("main")).toBeVisible();

        expect
          .soft(
            await findSmallTaps(page, { hitTest: true }),
            `${view || "/"} at ${width}`,
          )
          .toEqual([]);

        /* The small ones by name: a folded chapter's head, a rule's ×. */
        const small =
          view === "/progress/story"
            ? page.getByRole("button", { exact: true, name: "Post Game" })
            : view === "/settings?section=rules"
              ? page.getByRole("button", { name: "Remove Level caps" })
              : null;

        if (small) {
          await expect(small.first()).toBeVisible();
          for (const control of await small.all()) {
            await control.scrollIntoViewIfNeeded();
            const tap = await measureTapArea(control);

            expect(tap.width, `${view} at ${width}`).toBeGreaterThanOrEqual(44);
            expect(tap.height, `${view} at ${width}`).toBeGreaterThanOrEqual(
              44,
            );
          }
        }
      }
    }
  });
});
