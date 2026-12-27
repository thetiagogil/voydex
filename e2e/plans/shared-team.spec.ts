import { expect, test, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer } from "../support/actions";
import { savePlan } from "../support/plans";
import { startPlay, uniquePlayName } from "../support/plays";
import { findSmallTaps } from "../support/taps";

/*
 * Links as they were sent, so a change to the format that would stop them
 * opening fails here too. Shield: six Pokémon with their moves, four with
 * nicknames (Heat Rotom among them, whom a Plan has as Rotom), and each
 * one's level and build.
 */
const fullTeam =
  "AfEg9QXyXY7Uukq0-Q4QauOAM6CxhhALiCdhBIIKCHhiQSUBeA_gXeEbAuIIKGahDwK2A0hmILkDCgxwJU2lyIFRhbG9uAyo3sLm6PIAAy03t7ayuQAAaW6sWBJh4QZOBEpvaEBqDHwItl9Qh6Qa6BDmwZ0JeDKQHcmNLhWQZOA8MwokQQQA";

/* Shield: Corviknight with a build, and Koraidon, whom Shield never had. */
const partlyUnplannable =
  "AfIg9QXyxK4AM6AAAAAAAAAAAAAAAAAlTaXIgVGFsb24AYEmHhBk4ESgAA";

const planPath = /\/app\/plans\/plan\?id=[0-9a-f-]{36}/;

const teamOf = (page: Page) => page.getByRole("region", { name: "Your team" });

/* The link Share copied. */
const readCopiedLink = async (page: Page) => {
  await expect(page.getByText("Link copied")).toBeVisible();

  return page.evaluate(() => navigator.clipboard.readText());
};

test.describe("A team as a link", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  test("shares a Play's team, opens it and imports it as a Plan @phone", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Shared"),
      partner: "Squirtle",
    });

    await page.goto(`/app/plays/play/team?id=${playId}`);
    await page.getByRole("button", { name: "Share the team" }).click();
    const link = await readCopiedLink(page);
    expect(link).toMatch(/\/team#[\w-]+$/);

    await page.goto(link);
    await expect(
      page.getByRole("heading", { level: 1, name: "Shared team" }),
    ).toBeVisible();
    await expect(page.getByText("1 Pokémon in Red")).toBeVisible();
    await expect(
      page.getByRole("list", { name: "The team" }).getByText("Squirtle"),
    ).toBeVisible();

    await page.getByRole("link", { name: "Import as a Plan" }).click();
    await page.waitForURL(planPath);
    await expect(
      page.getByRole("heading", { level: 1, name: /Shared Red team/ }),
    ).toBeAttached();
    await expect(teamOf(page).getByText("1 of 6")).toBeVisible();

    /* Back is the shared team, and one import made one Plan. */
    await page.goBack();
    await expect(page).toHaveURL(link);
    await page.goto("/app/plans");
    await expect(
      page.getByRole("heading", { name: "Shared Red team" }),
    ).toHaveCount(1);
  });

  test("shows forms, nicknames, builds and moves without an account @phone", async ({
    page,
  }) => {
    /* Nothing about the team is asked of a server. */
    const asked: string[] = [];
    page.on("request", (request) => asked.push(request.url()));

    await page.goto(`/team#${fullTeam}`);
    const team = page.getByRole("list", { name: "The team" });

    await expect(page.getByText("6 Pokémon in Shield")).toBeVisible();
    const isPhone = (page.viewportSize()?.width ?? 0) < 768;
    const corviknight = team.getByRole("button", { name: /^Sir Talon\b/ });
    const comfortable = page.getByRole("button", { name: "Comfortable" });

    await expect(corviknight).toBeVisible();
    if (isPhone) {
      await expect(comfortable).toHaveCount(0);
      await expect(team.getByText("Mirror Armor")).toHaveCount(0);
    } else {
      /* Compact first: every build and move at once. */
      await expect(team.getByText("Mirror Armor")).toBeVisible();
      await expect(
        team
          .getByRole("list", { name: "Moves of Sir Talon" })
          .getByRole("button", { name: /Brave Bird/ }),
      ).toBeVisible();
      await expectAccessible(page);
      await comfortable.click();
      await expect(team.getByText("Mirror Armor")).toHaveCount(0);
      /* Kept for the next link. */
      await page.reload();
      await expect(corviknight).toBeVisible();
      await expect(team.getByText("Mirror Armor")).toHaveCount(0);
    }

    /* A card opens its sheet, with all its trainer recorded. */
    await corviknight.click();
    const sheet = page.getByRole("dialog", { name: "Sir Talon" });

    for (const part of [
      "Corviknight",
      "Lv. 64",
      "Mirror Armor",
      "Dusk Ball",
      "Can Gigantamax",
      "Brave Bird",
    ]) {
      await expect(sheet.getByText(part)).toBeVisible();
    }
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(corviknight).toBeFocused();
    await team.getByRole("button", { name: /^Toxtricity\b/ }).click();
    await expect(
      page.getByRole("dialog", { name: "Toxtricity" }).getByText("Shiny"),
    ).toBeVisible();
    await page.keyboard.press("Escape");

    await expectAccessible(page);
    if (isPhone) {
      expect(await findSmallTaps(page)).toEqual([]);
    }
    expect(asked.filter((url) => url.includes(fullTeam.slice(0, 12)))).toEqual(
      [],
    );
  });

  test("imports the build and moves, and says what a Plan can't have", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    /* A new device: your trainer first, then the Plan. */
    await page.goto(`/app/plans/import#${partlyUnplannable}`);
    await expect(
      page.getByText("Left out 1 Pokémon a Plan for Shield can't have."),
    ).toBeVisible(forTheAnswer);
    await expect(page).toHaveURL(planPath);
    await expect(teamOf(page).getByText("1 of 6")).toBeVisible();
    await teamOf(page)
      .getByRole("button", { name: /^Corviknight\b.*slot 1\. Edit$/ })
      .click();
    for (const part of ["Mirror Armor", "Impish", "Leftovers", "Brave Bird"]) {
      await expect(page.getByRole("dialog").getByText(part)).toBeVisible();
    }
  });

  test("shares a saved Plan from its card and takes a link in the Planner", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    const name = uniquePlayName("To share");
    await savePlan(page, name, ["Venusaur", "Pikachu"]);
    await page.goto("/app/plans");
    await page
      .getByRole("listitem")
      .filter({ hasText: name })
      .getByRole("button", { name: /actions/i })
      .click();
    await page.getByRole("menuitem", { name: "Share" }).click();
    const link = await readCopiedLink(page);

    /* Pasted for the same game, it fills a new Plan and saves nothing. */
    await page.goto("/app/planner?vg=rb");
    await page.getByRole("button", { name: "Share" }).click();
    const dialog = page.getByRole("dialog", { name: "Share or import a Plan" });
    const paste = dialog.getByRole("textbox", { name: "Import" });

    await paste.fill(link.slice(0, -3));
    await dialog.getByRole("button", { name: "Import" }).click();
    await expect(dialog.getByText(/This team link is broken/)).toBeVisible();
    await paste.fill(link);
    await dialog.getByRole("button", { name: "Import" }).click();
    await expect(dialog).toBeHidden();
    await expect(teamOf(page).getByText("2 of 6")).toBeVisible();

    /* One for another game opens that game's Planner with the team in. */
    await page.getByRole("button", { name: "Share" }).click();
    await paste.fill(`${new URL(link).origin}/team#${fullTeam}`);
    await dialog.getByRole("button", { name: "Import" }).click();
    await expect(
      page.getByRole("combobox", { name: /^Game:/ }),
    ).toHaveAccessibleName("Game: Shield");
    await expect(teamOf(page).getByText("6 of 6")).toBeVisible();
  });

  test("says what is wrong with a link that has no team @phone", async ({
    page,
  }) => {
    /* What a second version of the format would start with. */
    const newer = Buffer.from([2, 69, 7]).toString("base64url");

    for (const [hash, title] of [
      ["", "No team in this link"],
      [`#${fullTeam.slice(0, 40)}`, "This team link is broken"],
      ["#%E0%A4%A", "This team link is broken"],
      [`#${newer}`, "This link needs a newer Voydex"],
    ]) {
      /* A new page: a change after the "#" alone keeps the old one. */
      await page.goto("about:blank");
      await page.goto(`/team${hash}`);
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
      await page.goto("about:blank");
      await page.goto(`/app/plans/import${hash}`);
      await expect(page.getByRole("heading", { name: title })).toBeVisible(
        forTheAnswer,
      );
    }

    await page.getByRole("link", { name: "Go to Planner" }).click();
    await expect(page).toHaveURL("/app/plans");
  });

  test("still opens a Plan link from before team links", async ({ page }) => {
    const code = Buffer.from(
      JSON.stringify({ s: [["corviknight"], 0, ["pikachu"]], v: "swsh" }),
    ).toString("base64url");

    await page.goto(`/app/planner?vg=swsh#plan=${code}`);
    await expect(teamOf(page).getByText("2 of 6")).toBeVisible();
  });
});
