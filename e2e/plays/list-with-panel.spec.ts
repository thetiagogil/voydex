import { expect, test, type Page } from "../support/test";

import { measureListWithPanel } from "../support/boxes";
import { startPlay, uniquePlayName } from "../support/plays";
import { forTheAnswer, waitForAction } from "../support/actions";
import { pickStoryList } from "../support/story";

/*
 * A list with its detail panel beside it (Team's roster, Story's route):
 * the panel's card starts level with the list's first card, never with the
 * list's title above it. Measured, since 40px off reads as "about level".
 */

/* Half a pixel either way: boxes on a fractional layout. */
const level = 0.5;

const expectPanelLevel = async (
  page: Page,
  { hasHead }: { hasHead: boolean },
) => {
  /*
   * Read once the page has drawn both sides (pictures load after), at the
   * top of the page: further down, the panel sticks under the bar.
   */
  await expect
    .poll(async () => {
      await page.evaluate(() => window.scrollTo(0, 0));
      const box = await measureListWithPanel(page);

      return box.panelShown
        ? Math.abs(box.panelCardTop - box.firstCardTop)
        : Number.POSITIVE_INFINITY;
    })
    .toBeLessThanOrEqual(level);
  const box = await measureListWithPanel(page);

  if (hasHead) {
    /* The title stands above both: nothing beside it. */
    expect(box.headBottom).not.toBeNull();
    expect(box.headBottom!).toBeLessThan(box.firstCardTop);
  } else {
    expect(box.headBottom).toBeNull();
  }
};

for (const width of [1024, 1440]) {
  test.describe(`The detail panel at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    let playId: string;

    test.beforeEach(async ({ page }) => {
      await pickStoryList(page);
      playId = await startPlay(page, {
        game: "Pokémon Red, 1996",
        name: uniquePlayName("Panel run"),
        partner: "Squirtle",
      });
    });

    test("starts on the roster's first card, with and without a reserve", async ({
      page,
    }) => {
      await page.goto(`/app/plays/play/team?id=${playId}`, {
        waitUntil: "networkidle",
      });
      const reserve = page.getByRole("region", { name: /^Reserve/ });

      /* No one in reserve: the roster ends early, the panel still starts on its cards. */
      await expect(reserve).toHaveAccessibleDescription("0 / 6");
      await expectPanelLevel(page, { hasHead: true });

      /* With a Pokémon in reserve below, the team's cards still lead. */
      await reserve.getByRole("button", { name: "Add to reserve" }).click();
      await page
        .getByRole("dialog", { name: "Which Pokémon?" })
        .getByRole("button", { name: "Pidgey, #016" })
        .click();
      const details = page.getByRole("dialog", { name: "Pidgey" });
      const added = waitForAction(page);
      await details.getByRole("button", { name: "Add Pidgey" }).click();
      await added;
      await expect(details).toBeHidden(forTheAnswer);
      await expect(reserve).toHaveAccessibleDescription("1 / 6", forTheAnswer);
      await expectPanelLevel(page, { hasHead: true });
    });

    test("starts on Story's first chapter card", async ({ page }) => {
      await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
        waitUntil: "networkidle",
      });
      await expect(page.getByText("1 of 19 milestones")).toBeVisible();
      await expectPanelLevel(page, { hasHead: false });
    });
  });
}
