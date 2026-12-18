import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import {
  openPlayHead,
  pickRule,
  openNewPlayOptions,
  pickType,
  startPlay,
  uniquePlayName,
} from "../support/plays";

test.describe("Challenge rules", () => {
  test("a new Play starts with Voydex's rules and their options @phone", async ({
    page,
  }) => {
    const name = uniquePlayName("Mono run");

    await page.goto("/app?new=1");
    const dialog = page.getByRole("dialog", { name: "New Play" });

    await dialog.getByRole("option", { name: "Pokémon Red, 1996" }).click();
    await dialog.getByRole("button", { name: "Next" }).click();
    await dialog.getByRole("button", { name: "Decide later" }).click();
    await dialog.getByRole("textbox", { name: "Play name" }).fill(name);
    await openNewPlayOptions(page);
    const rules = dialog.getByRole("group", { name: "Challenge rules" });

    /* Monotype asks for its type at once, from the types Red has. */
    await rules.getByRole("combobox", { name: "Add rule" }).click();
    /* Nothing leads out of New Play to the Library. */
    await expect(
      page.getByRole("link", { name: "Manage in Library" }),
    ).toBeHidden();
    await pickRule(page, "Monotype");
    const monotype = page.getByRole("dialog", { name: "Monotype" });

    await expect(monotype).toBeVisible();
    await monotype.getByRole("combobox", { name: "Type" }).click();
    await expect(
      page.getByRole("option", { name: "Water", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("option", { name: "Fairy", exact: true }),
    ).toBeHidden();
    await expect(
      page.getByRole("option", { name: "Dark", exact: true }),
    ).toBeHidden();
    await page.keyboard.press("Escape");
    await expectAccessible(page);
    await pickType(page, "Monotype", "Water");
    await expect(rules.getByText("Monotype: Water")).toBeVisible();

    /* First catch per area offers its shiny exception. */
    await rules.getByRole("combobox", { name: "Add rule" }).click();
    await pickRule(page, "First catch per area");
    const firstCatch = page.getByRole("dialog", {
      name: "First catch per area",
    });

    await firstCatch
      .getByRole("checkbox", { name: "Shinies can always be caught" })
      .check();
    await firstCatch.getByRole("button", { name: "Done" }).click();
    await expect(
      rules.getByText("First catch per area: except shinies"),
    ).toBeVisible();

    await dialog.getByRole("button", { name: /^Start/ }).click();
    await page.waitForURL(/\/app\/plays\/play\?id=[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

    await openPlayHead(page);
    await page.getByRole("button", { name: "Play details" }).click();
    const details = page.getByRole("dialog", { name: "Play details" });
    const kept = details.getByRole("list", { name: "Rules" });

    /* When it started, as a figure. The head above already says its playtime. */
    const started = details.locator(".tile");

    await expect(started).toHaveCount(1);
    await expect(
      started.getByText("Started on", { exact: true }),
    ).toBeVisible();
    await expect(started.getByText(/^Last updated/)).toBeVisible();
    await expect(details.getByText("Playtime")).toHaveCount(0);

    await expect(kept.getByText("Monotype: Water")).toBeVisible();
    await expect(
      kept.getByText("First catch per area: except shinies"),
    ).toBeVisible();
  });

  test("Play settings keeps Monotype's type and asks for it first", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon X, 2013",
      name: uniquePlayName("Kalos run"),
      partner: null,
    });

    await page.goto(`/app/plays/play/settings?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const rules = page.getByRole("region", { name: "Challenge rules" });

    /* Closing without a type leaves it waiting, and Save says so. */
    await rules.getByRole("combobox", { name: "Add rule" }).click();
    await pickRule(page, "Monotype");
    await page
      .getByRole("dialog", { name: "Monotype" })
      .getByRole("button", { name: "Done" })
      .click();
    await expect(rules.getByText("Monotype: Pick a type")).toBeVisible();
    await rules.getByRole("button", { name: "Save" }).click();
    await expect(rules.getByText("Pick a type for Monotype.")).toBeVisible();

    /* Fairy is there in a Generation VI game. */
    await rules
      .getByRole("button", { name: "Monotype: Pick a type: change options" })
      .click();
    await pickType(page, "Monotype", "Fairy");
    await expectAccessible(page);
    const saved = waitForAction(page);
    await rules.getByRole("button", { name: "Save" }).click();
    await saved;
    await expect(rules.getByText("Unsaved changes")).toBeHidden(forTheAnswer);

    await page.reload();
    await expect(
      page
        .getByRole("region", { name: "Challenge rules" })
        .getByText("Monotype: Fairy"),
    ).toBeVisible();

    /* No Pokémon reuse counts species until a Play says otherwise. */
    const kept = page.getByRole("region", { name: "Challenge rules" });

    await kept.getByRole("combobox", { name: "Add rule" }).click();
    await pickRule(page, "No Pokémon reuse");
    const reuse = page.getByRole("dialog", { name: "No Pokémon reuse" });

    await reuse
      .getByRole("combobox", { name: "Counts as the same Pokémon" })
      .click();
    await page
      .getByRole("option", { name: "Its whole evolution family" })
      .click();
    await reuse.getByRole("button", { name: "Done" }).click();
    await expect(
      kept.getByText("No Pokémon reuse: by evolution family"),
    ).toBeVisible();
    const reuseSaved = waitForAction(page);
    await kept.getByRole("button", { name: "Save" }).click();
    await reuseSaved;
    await page.reload();
    await expect(
      page
        .getByRole("region", { name: "Challenge rules" })
        .getByText("No Pokémon reuse: by evolution family"),
    ).toBeVisible();
  });

  test("the Library shows Voydex's rules locked, in full and apart from yours", async ({
    page,
  }) => {
    await page.goto("/app/library?tab=rules", {
      waitUntil: "networkidle",
    });
    /* Apart from yours: under Made by Voydex, never under Yours. */
    const voydex = page.getByRole("region", { name: "Made by Voydex" });
    const card = voydex.getByRole("listitem").filter({
      has: page.getByRole("heading", { name: "No Pokémon reuse" }),
    });

    await expect(card).toBeVisible();
    await expect(
      page
        .getByRole("region", { name: "Yours" })
        .getByRole("heading", { name: "No Pokémon reuse" }),
    ).toHaveCount(0);
    /* Locked: no ⋯ to edit or delete it. */
    await expect(
      card.getByRole("button", { name: /more actions/ }),
    ).toHaveCount(0);

    /* Tapping it opens it in full, with the options each Play sets. */
    await card.getByRole("button", { name: /^No Pokémon reuse, / }).click();
    const details = page.getByRole("dialog", { name: "No Pokémon reuse" });

    await expect(
      details.getByText(
        "Don't use a Pokémon you've already used in another Play.",
      ),
    ).toBeVisible();
    await expect(
      details.getByText(/Each Play picks what counts as the same Pokémon/),
    ).toBeVisible();
    await expect(details.getByRole("button", { name: "Edit" })).toHaveCount(0);
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await expect(details).toBeHidden();
  });

  test("a rule's corner × never reaches the next rule @phone", async ({
    isMobile,
    page,
  }) => {
    test.skip(!isMobile, "On touch screens every × always shows.");

    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Rule gaps run"),
      partner: "Bulbasaur",
      rules: [{ name: "Level caps" }, { name: "Set battle mode" }],
    });

    await page.setViewportSize({ height: 800, width: 360 });
    await page.goto(`/app/plays/play/settings?id=${playId}&section=rules`, {
      waitUntil: "networkidle",
    });
    const rules = page.getByRole("group", { name: "Challenge rules" });
    const first = rules.getByRole("button", { name: "Remove Level caps" });

    await expect(first).toBeVisible();
    const [cross, next] = await Promise.all([
      first.boundingBox(),
      rules
        .getByRole("button", { name: "Remove Set battle mode" })
        .evaluate((button) => {
          const box = button.parentElement!.getBoundingClientRect();

          return { left: box.left, top: box.top };
        }),
    ]);

    /* On one line, the first rule's × ends before the next rule starts. */
    expect(Math.abs(next.top - (cross!.y + 10))).toBeLessThan(1);
    expect(cross!.x + cross!.width).toBeLessThan(next.left);
  });
});
