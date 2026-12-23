import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { startPlay, uniquePlayName } from "../support/plays";
import { findSmallTaps } from "../support/taps";

test.describe("Simulator", () => {
  test("puts your team against a Gym Leader, edits, saves and opens it again @phone", async ({
    isMobile,
    page,
  }) => {
    const playName = uniquePlayName("Simulator run");

    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: playName,
      partner: "Squirtle",
    });
    await page.goto("/app/plans");
    await page.getByRole("link", { name: "Simulator" }).click();
    await page.waitForURL("**/app/simulator");

    /* It opens on the last Play's game, with its team on your side. */
    const yours = page.getByRole("region", { name: "Your side" });
    const theirs = page.getByRole("region", { name: "Their side" });
    const verdict = page.getByRole("region", { name: "Who wins" });

    await expect(yours.getByText(playName)).toBeAttached();
    await expect(
      yours.getByRole("button", { name: /^Squirtle/ }),
    ).toBeVisible();
    await expect(verdict).toContainText(
      "Put at least one Pokémon on each side",
    );

    await theirs.getByRole("button", { name: "Pick a team" }).click();

    const source = page.getByRole("dialog", { name: "Fill their side" });

    await source.getByRole("searchbox").fill("brock");
    await expectAccessible(page);
    if (isMobile) expect(await findSmallTaps(page)).toEqual([]);
    await source.getByRole("button", { name: /^Use team: Brock/ }).click();
    await expect(source).toBeHidden();
    await expect(theirs.getByRole("button", { name: /^Onix/ })).toBeVisible();
    await expect(verdict).toContainText(/Your side wins/);
    await expect(
      page.getByRole("region", { name: "One on one" }).getByRole("row"),
    ).toHaveCount(2);
    await expectAccessible(page);
    if (isMobile) expect(await findSmallTaps(page)).toEqual([]);

    /* A level out of reach for Brock settles it. */
    await yours.getByRole("button", { name: /^Squirtle/ }).click();

    const build = page.getByRole("dialog", { name: "Squirtle" });

    await build.getByRole("spinbutton", { name: "Level" }).fill("100");
    await expectAccessible(page);
    await build.getByRole("button", { exact: true, name: "Save" }).click();
    await expect(verdict).toContainText("Your side wins 95% or more");

    await page.getByRole("button", { name: "Save setup" }).click();
    await page
      .getByRole("dialog", { name: "Save setup" })
      .getByRole("textbox")
      .fill("Squirtle grown up");
    await page
      .getByRole("dialog", { name: "Save setup" })
      .getByRole("button", { exact: true, name: "Save" })
      .click();

    /* The setup and the saved ones are still there after a reload. */
    await page.reload();
    await expect(verdict).toContainText("Your side wins 95% or more");
    await theirs.getByRole("button", { name: "Clear their side" }).click();
    await expect(
      theirs.getByRole("button", { name: "Pick a team" }),
    ).toBeFocused();
    await expect(verdict).toContainText(
      "Put at least one Pokémon on each side",
    );
    await page.getByRole("button", { name: "Open Squirtle grown up" }).click();
    await expect(theirs.getByRole("button", { name: /^Onix/ })).toBeVisible();
    await expect(verdict).toContainText("Your side wins 95% or more");
  });

  test("keeps to one game, and asks before another game's takes its place", async ({
    page,
  }) => {
    await page.goto("/app/simulator?version=red");

    const yours = page.getByRole("region", { name: "Your side" });

    await yours.getByRole("button", { name: "Pick a team" }).click();

    const source = page.getByRole("dialog", { name: "Fill your side" });

    /* Red has the first 151 and nothing after them. */
    await source.getByRole("searchbox").fill("Pikachu");
    await source.getByRole("button", { name: "Add Pikachu" }).click();
    await expect(source.getByText("1 of 6 on your side")).toBeVisible();
    await source.getByRole("searchbox").fill("Chikorita");
    await expect(source.getByText("Nothing matches.")).toBeVisible();
    await source.getByRole("button", { name: "Done" }).click();

    const pickGame = async (name: string) => {
      await page.getByLabel(/^Game: /).click();
      await page
        .getByRole("option", { name: new RegExp(`^${name}\\b`) })
        .click();
    };
    const pikachu = yours.getByRole("button", { name: /^Pikachu/ });

    /* The other version of the same games takes the setup along. */
    await pickGame("Blue");
    await page.waitForURL("**/app/simulator?version=blue");
    await expect(pikachu).toBeVisible();

    await pickGame("Crystal");

    const question = page.getByRole("alertdialog");

    await expect(question).toContainText("Change to Crystal?");
    await question.getByRole("button", { name: "Stay here" }).click();
    await expect(pikachu).toBeVisible();
    await pickGame("Crystal");
    await question.getByRole("button", { name: "Change game" }).click();
    await page.waitForURL("**/app/simulator?version=crystal");
    await expect(yours.getByText("Nobody yet")).toBeVisible();
  });
});
