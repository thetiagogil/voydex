import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { startPlay, uniquePlayName } from "../support/plays";
import { forTheAnswer, waitForAction } from "../support/actions";

test.describe("Play settings", () => {
  let playId: string;
  let playName: string;

  test.beforeEach(async ({ page }) => {
    playName = uniquePlayName("Settings run");
    playId = await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: playName,
      partner: null,
    });
    /* Wait for the page to finish loading, so the first tap is heard. */
    await page.goto(`/app/plays/play/settings?id=${playId}`, {
      waitUntil: "networkidle",
    });
  });

  test("renames the Play and pauses it", async ({ page }) => {
    const general = page.getByRole("region", { name: "General" });
    const newName = uniquePlayName("Renamed run");

    await general.getByRole("textbox", { name: "Play name" }).fill(newName);
    await general
      .getByRole("group", { name: "Status" })
      .getByRole("button", { name: "Paused" })
      .click();
    await expect(general.getByText("Unsaved changes")).toBeVisible();
    await expectAccessible(page);
    const saved = waitForAction(page);
    await general.getByRole("button", { name: "Save" }).click();
    await saved;
    await expect(general.getByText("Unsaved changes")).toBeHidden(forTheAnswer);

    await page.reload();
    await expect(
      page.getByRole("heading", { level: 1, name: newName }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("region", { name: newName })
        .getByRole("button", { name: "Paused" }),
    ).toBeVisible();
  });

  test("archives the Play and stays, with Undo and Restore", async ({
    page,
  }) => {
    const settings = page.url();
    const section = page.getByRole("region", { name: "Archive or delete" });
    const archive = section.getByRole("button", { name: "Archive" });
    const restore = section.getByRole("button", { name: /^Restore/ });

    /* The row turns into Restore, with the focus, and Undo turns it back. */
    const saved = waitForAction(page);
    await archive.click();
    await saved;
    await expect(page.getByText(`${playName} archived`)).toBeVisible(
      forTheAnswer,
    );
    await expect(restore).toBeFocused(forTheAnswer);
    expect(page.url()).toBe(settings);
    const undone = waitForAction(page);
    await page.getByRole("button", { name: "Undo" }).click();
    await undone;
    await expect(archive).toBeVisible(forTheAnswer);

    /* Archived, it is out of the Plays list. */
    const again = waitForAction(page);
    await archive.click();
    await again;
    await expect(restore).toBeVisible(forTheAnswer);
    await page.goto("/app/plays", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plays");
    await expect(
      page.getByRole("link", { name: new RegExp(playName) }),
    ).toBeHidden();
  });

  test("deletes the Play after confirming", async ({ page }) => {
    await page
      .getByRole("region", { name: "Archive or delete" })
      .getByRole("button", { name: "Delete Play" })
      .click();

    const confirm = page.getByRole("alertdialog", {
      name: `Delete ${playName}?`,
    });
    await expectAccessible(page);
    /* From here on, Plays never shows it again, not even while it reads. */
    await page.evaluate((name) => {
      const seen = window as unknown as { sawDeletedPlay: boolean };

      seen.sawDeletedPlay = false;
      new MutationObserver(() => {
        if (
          location.pathname === "/app/plays" &&
          document
            .querySelector("main [aria-label='Play library']")
            ?.textContent?.includes(name)
        ) {
          seen.sawDeletedPlay = true;
        }
      }).observe(document.body, { childList: true, subtree: true });
    }, playName);
    /* The message comes with the save and may be gone once Plays loads. */
    const saved = waitForAction(page);
    await confirm.getByRole("button", { name: "Delete Play" }).click();
    await saved;
    await expect(page.getByText(`${playName} deleted`)).toBeVisible(
      forTheAnswer,
    );

    await page.waitForURL("**/app/plays");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plays");
    expect(
      await page.evaluate(
        () => (window as unknown as { sawDeletedPlay: boolean }).sawDeletedPlay,
      ),
    ).toBe(false);

    await page.goto(`/app/plays/play?id=${playId}`);
    await expect(
      page.getByRole("heading", { name: "This page wandered off" }),
    ).toBeVisible();
  });

  test("keeps the expansions you own in their own card", async ({ page }) => {
    const swordId = await startPlay(page, {
      game: "Pokémon Sword, 2019",
      name: uniquePlayName("Galar run"),
      partner: null,
    });

    await page.goto(`/app/plays/play/settings?id=${swordId}`, {
      waitUntil: "networkidle",
    });
    const expansions = page.getByRole("region", { name: "Expansions" });

    await expect(
      page.getByRole("region", { name: "Tracking" }).getByRole("button", {
        name: "The Isle of Armor",
      }),
    ).toHaveCount(0);
    await expansions.getByRole("button", { name: "The Isle of Armor" }).click();
    const saved = waitForAction(page);
    await expansions.getByRole("button", { name: "Save" }).click();
    await saved;
    await expect(expansions.getByText("Unsaved changes")).toBeHidden(
      forTheAnswer,
    );

    await page.reload();
    await expect(
      page
        .getByRole("region", { name: "Expansions" })
        .getByRole("button", { name: "The Isle of Armor" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("leaves the Expansions card out for a game without DLC", async ({
    page,
  }) => {
    await expect(page.getByRole("region", { name: "Expansions" })).toHaveCount(
      0,
    );
  });
});
