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

    /* A phone opens it from Plans, a computer from the bar's Planner menu. */
    if (isMobile) {
      await page.getByRole("link", { name: "Simulator" }).click();
    } else {
      await page
        .getByRole("navigation", { name: "Main" })
        .getByRole("button", { name: "Planner" })
        .click();
      await page
        .getByRole("link", { name: /^Simulator Put two teams/ })
        .click();
    }

    await page.waitForURL("**/app/simulator");

    /* It opens on the last Play's game, with its team as yours. */
    const yours = page.getByRole("region", { name: "Your team" });
    const theirs = page.getByRole("region", { name: "Their team" });
    const verdict = page.getByRole("region", { name: "Who wins" });

    await expect(yours.getByText(playName)).toBeAttached();
    await expect(
      yours.getByRole("button", { name: /^Squirtle/ }),
    ).toBeVisible();
    await expect(verdict).toContainText(
      "Put at least one Pokémon on each side",
    );

    await theirs.getByRole("button", { name: "Choose their team" }).click();

    const source = page.getByRole("dialog", { name: "Choose their team" });

    /* A rival's battle is one card, which asks what you chose as your starter. */
    await expect(
      source.getByRole("group", { name: /^Which team of/ }).first(),
    ).toBeVisible();
    await source.getByRole("searchbox").fill("brock");
    await expectAccessible(page);
    if (isMobile) expect(await findSmallTaps(page)).toEqual([]);

    /* One Pokémon adds alone and the sheet stays, the button takes them all. */
    await source
      .getByRole("button", { name: /^Add Geodude/ })
      .first()
      .click();
    await expect(source.getByRole("status")).toHaveText("1 of 6 on their team");
    await source
      .getByRole("button", { name: /^Use team: Brock/ })
      .first()
      .click();
    await expect(source).toBeHidden();
    await expect(theirs.getByRole("button", { name: /^Onix/ })).toBeVisible();
    await expect(verdict).toContainText(/Your team wins/);

    /* The battle itself opens turn by turn, as in Story. */
    await verdict.getByRole("button", { name: "Watch the battle" }).click();

    const battle = page.getByRole("dialog", {
      name: "Your team against theirs",
    });

    await battle.getByRole("button", { name: "Skip to the end" }).click();
    await expect(
      battle.getByRole("button", { name: "Watch again" }),
    ).toBeVisible();
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await expect(battle).toBeHidden();

    /* Every matchup and what the battle assumed wait behind one button. */
    await page.getByRole("button", { name: "More details" }).click();
    await expect(
      page.getByRole("region", { name: "One on one" }).getByRole("row"),
    ).toHaveCount(2);
    await expect(
      page.getByRole("region", { name: "What it assumes" }),
    ).toBeVisible();
    await expectAccessible(page);
    if (isMobile) expect(await findSmallTaps(page)).toEqual([]);

    /* A level out of reach for Brock settles it. */
    await yours.getByRole("button", { name: /^Squirtle/ }).click();

    const build = page.getByRole("dialog", { name: "Squirtle" });

    await build.getByRole("spinbutton", { name: "Level" }).fill("100");
    await expectAccessible(page);
    await build.getByRole("button", { exact: true, name: "Save" }).click();
    await expect(verdict).toContainText("Your team wins 95% or more");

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
    await expect(verdict).toContainText("Your team wins 95% or more");

    /* Taking one away leaves the keyboard on the button that changes the team. */
    await theirs
      .getByRole("button", { name: "Remove Geodude from their team" })
      .click();
    await expect(
      theirs.getByRole("button", { name: "Change their team" }),
    ).toBeFocused();
    await theirs
      .getByRole("button", { name: "Remove Onix from their team" })
      .click();
    await expect(
      theirs.getByRole("button", { name: "Choose their team" }),
    ).toBeFocused();
    await expect(verdict).toContainText(
      "Put at least one Pokémon on each side",
    );

    await page.getByRole("button", { name: "Saved setups (1)" }).click();

    const saved = page.getByRole("dialog", { name: "Saved setups" });

    await expectAccessible(page);
    if (isMobile) expect(await findSmallTaps(page)).toEqual([]);
    await saved.getByRole("button", { name: "Open Squirtle grown up" }).click();
    await expect(saved).toBeHidden();
    await expect(theirs.getByRole("button", { name: /^Onix/ })).toBeVisible();
    await expect(verdict).toContainText("Your team wins 95% or more");
  });

  test("keeps to one game, and asks before another game's takes its place", async ({
    page,
  }) => {
    await page.goto("/app/simulator?version=red");

    const yours = page.getByRole("region", { name: "Your team" });

    await yours.getByRole("button", { name: "Choose your team" }).click();

    const source = page.getByRole("dialog", { name: "Choose your team" });

    /* Red has the first 151 and nothing after them. */
    await source.getByRole("searchbox").fill("Pikachu");
    await source.getByRole("button", { name: "Add Pikachu" }).click();
    await expect(source.getByText("1 of 6 on your team")).toBeVisible();
    await source.getByRole("searchbox").fill("Chikorita");
    await expect(source.getByText("Nothing matches.")).toBeVisible();
    await source.getByRole("button", { name: "Done" }).click();

    const pickGame = async (name: string) => {
      await page.getByRole("combobox", { name: "Game" }).click();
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
