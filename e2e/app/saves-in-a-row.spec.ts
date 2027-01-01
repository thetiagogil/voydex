import { expect, type Locator, type Page, test } from "../support/test";

import { forTheAnswer, waitForAction } from "../support/actions";
import {
  holdQueriesAfterSave,
  releaseQueries,
  watchDeviceQueries,
} from "../support/device-queries";
import { openSearchBar } from "../support/filters";
import { savePlan } from "../support/plans";
import { openAddPokemon, startPlay, uniquePlayName } from "../support/plays";
import { pickStoryList, showAllSteps, storyDetail } from "../support/story";

/*
 * A slow device: the first save is in, and the page can't read it yet. The
 * second one's press counts all the same, and both are kept.
 */
const saveBeforeThePageReads = async (page: Page, save: Locator) => {
  await expect(save).toBeEnabled();
  await expect(save).not.toHaveAttribute("aria-busy");
  const saved = waitForAction(page);

  await save.click();
  await expect(save).toHaveAttribute("aria-busy", "true");
  await releaseQueries(page);
  await saved;
};

const openRedPlay = async (page: Page, path = "") => {
  await watchDeviceQueries(page);
  const playId = await startPlay(page, {
    game: "Pokémon Red, 1996",
    name: uniquePlayName("Two saves"),
    partner: "Squirtle",
  });

  await page.goto(`/app/plays/play${path}?id=${playId}`, {
    waitUntil: "networkidle",
  });
};

test.describe("Two saves in a row", () => {
  test("adds a second Pokémon", async ({ page }) => {
    await openRedPlay(page, "/team");
    const pick = async (name: string) => {
      await openAddPokemon(page);
      await page
        .getByRole("dialog", { name: "Which Pokémon?" })
        .getByRole("button", { name: new RegExp(`^${name}, #`) })
        .click();

      return page
        .getByRole("dialog", { name })
        .getByRole("button", { name: `Add ${name}` });
    };

    await holdQueriesAfterSave(page);
    const first = await pick("Pikachu");

    await first.click();
    await expect(first).toBeHidden(forTheAnswer);
    await saveBeforeThePageReads(page, await pick("Pidgey"));

    const team = page.getByRole("region", { name: /^Active team/ });

    await expect(team).toHaveAccessibleDescription("3 / 6", forTheAnswer);
    await expect(
      team.getByRole("button", { name: /\bPikachu\b.*, Active slot 2$/ }),
    ).toBeVisible();
    await expect(
      team.getByRole("button", { name: /\bPidgey\b.*, Active slot 3$/ }),
    ).toBeVisible();
  });

  test("records a second milestone in Story", async ({ page }) => {
    await pickStoryList(page);
    await openRedPlay(page, "/progress/story");
    const record = (name: string) =>
      storyDetail(page, name).getByRole("button", { name: `Record ${name}` });

    await page.getByRole("button", { name: /^Receive Pokédex/ }).click();
    await holdQueriesAfterSave(page);
    await record("Receive Pokédex").click();
    await expect(page.getByText("2 of 19 milestones")).toBeVisible();

    await showAllSteps(page);
    await page.getByRole("button", { name: /^Boulder Badge(?!,)/ }).click();
    await saveBeforeThePageReads(page, record("Boulder Badge"));
    await expect(page.getByText("3 of 19 milestones")).toBeVisible();

    await page.reload();
    await expect(page.getByText("3 of 19 milestones")).toBeVisible();
  });

  test("keeps a Pokémon's first change with its second", async ({ page }) => {
    await openRedPlay(page, "/team");
    const editor = page.getByRole("dialog", { name: /^Squirt/ });
    const save = editor.getByRole("button", { name: "Save", exact: true });
    const nickname = editor.getByRole("textbox", { name: "Nickname" });

    await page.getByRole("button", { name: "Edit Squirtle" }).click();
    await nickname.fill("Squirty");
    await holdQueriesAfterSave(page);
    await save.click();
    await expect(editor).toBeHidden();

    /* It opens again on what was just saved, not on what the page still shows. */
    await page.getByRole("button", { name: /^Edit Squirt/ }).click();
    await expect(nickname).toHaveValue("Squirty");
    await expect(save).toBeDisabled();
    await editor
      .getByRole("spinbutton", { exact: true, name: "Level" })
      .fill("20");
    await saveBeforeThePageReads(page, save);

    await expect(
      page
        .getByRole("region", { name: /^Active team/ })
        .getByRole("button", { name: /^Squirty Lv\. 20.*, Active slot 1$/ }),
    ).toBeVisible(forTheAnswer);
  });

  test("changes a Play's status again from its header", async ({ page }) => {
    await openRedPlay(page);
    const status = page.getByRole("dialog", { name: "Status" });
    const badge = page.getByRole("button", {
      name: /^(Not started|Playing|Paused|Completed|Abandoned)$/,
    });
    const save = status.getByRole("button", { name: "Save" });

    await badge.click();
    await status.getByRole("radio", { name: "Paused" }).click();
    await holdQueriesAfterSave(page);
    await save.click();
    await expect(status).toBeHidden();

    await badge.click();
    await status.getByRole("radio", { name: "Completed" }).click();
    await saveBeforeThePageReads(page, save);
    await expect(badge).toHaveText("Completed", forTheAnswer);
  });

  test("saves a Plan's next change", async ({ page }) => {
    await watchDeviceQueries(page);
    await savePlan(page, uniquePlayName("Two saves"), ["Venusaur"]);
    await page.waitForLoadState("networkidle");
    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    const team = page.getByRole("region", { name: "Your team" });
    const save = page.getByRole("button", { name: "Save changes" });
    const pick = async (name: string) => {
      await picker.getByRole("searchbox").fill(name);
      await picker
        .getByRole("button", { name: new RegExp(`^${name}\\b(?!:)`) })
        .click();
    };

    await openSearchBar(page);
    await pick("Charizard");
    await holdQueriesAfterSave(page);
    await save.click();
    await expect(save).toBeDisabled();

    await pick("Blastoise");
    await saveBeforeThePageReads(page, save);
    await expect(team.getByText("3 of 6")).toBeVisible(forTheAnswer);

    await page.reload();
    await expect(team.getByText("3 of 6")).toBeVisible();
  });

  test("keeps what you type in a Play's settings after a save", async ({
    page,
  }) => {
    await openRedPlay(page, "/settings");
    const general = page.getByRole("region", { name: "General" });
    const name = general.getByRole("textbox", { name: "Play name" });
    const trainer = general.getByRole("textbox", { name: "Trainer name" });
    const save = general.getByRole("button", { name: "Save" });
    const newName = uniquePlayName("Typed on");

    await name.fill(newName);
    await holdQueriesAfterSave(page);
    await save.click();
    await expect(save).toBeHidden();

    await trainer.fill("Misty");
    await releaseQueries(page);
    await expect(
      page.getByRole("heading", { level: 1, name: newName }),
    ).toBeVisible(forTheAnswer);
    await expect(name).toHaveValue(newName);
    await expect(trainer).toHaveValue("Misty");
    await expect(general.getByText("Unsaved changes")).toBeVisible();
  });

  test("keeps a Pokémon picked before a Plan's rename", async ({ page }) => {
    await savePlan(page, uniquePlayName("Picked on"), ["Venusaur"]);
    await page.waitForLoadState("networkidle");
    const picker = page.getByRole("region", { name: "Pick your Pokémon" });
    const newName = uniquePlayName("Renamed");

    await openSearchBar(page);
    await picker.getByRole("searchbox").fill("Charizard");
    await picker.getByRole("button", { name: /^Charizard\b(?!:)/ }).click();
    await page.getByRole("button", { name: "Rename" }).click();
    const dialog = page.getByRole("dialog", { name: "Rename Plan" });

    await dialog.getByRole("textbox", { name: "Plan name" }).fill(newName);
    const renamed = waitForAction(page);

    await dialog.getByRole("button", { name: "Rename" }).click();
    await renamed;
    await page.waitForLoadState("networkidle");
    await expect(
      page.getByRole("region", { name: "Your team" }).getByText("2 of 6"),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Save changes" }),
    ).toBeEnabled();
  });
});
