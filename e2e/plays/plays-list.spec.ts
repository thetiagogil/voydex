import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { openFilters, openSearchBar } from "../support/filters";
import { forTheAnswer, waitForAction } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";

test.describe("Plays list", () => {
  test("is one list, and the Status filter picks out what you're playing @phone", async ({
    page,
  }) => {
    const label = uniquePlayName("Status list");
    const playing = `${label} playing`;
    const paused = `${label} paused`;

    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: playing,
      partner: null,
    });
    const pausedId = await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: paused,
      partner: null,
    });

    await page.goto(`/app/plays/play/settings?id=${pausedId}&section=general`, {
      waitUntil: "networkidle",
    });
    const saved = waitForAction(page);
    const general = page.getByRole("region", { name: "General" });

    /* A segment on a computer, a row each on a phone. */
    await general
      .getByRole("radio", { name: "Paused" })
      .or(
        general
          .getByRole("group", { name: "Status" })
          .getByRole("button", { name: "Paused" }),
      )
      .click();
    await page
      .getByRole("region", { name: "General" })
      .getByRole("button", { name: "Save" })
      .click();
    await saved;

    await page.goto(`/app/plays?q=${encodeURIComponent(label)}`);
    const library = page.getByRole("region", { name: "Play library" });

    await expect(library.getByRole("link")).toHaveCount(2, forTheAnswer);
    /* One list under one heading: no status groups. */
    await expect(library.getByRole("heading", { level: 2 })).toHaveCount(1);
    await expect(
      library.getByRole("heading", { level: 2, name: "Your Plays" }),
    ).toBeAttached();
    await expect(library.getByText("Paused", { exact: true })).toBeVisible();

    await openSearchBar(page);
    const { filters, close } = await openFilters(page);
    await filters
      .getByRole("combobox", { name: "Filter Plays by status" })
      .click();
    await page.getByRole("option", { name: "Paused", exact: true }).click();
    await close();

    await expect(library.getByRole("link")).toHaveCount(1, forTheAnswer);
    await expect(
      library.getByRole("link", { name: new RegExp(paused) }),
    ).toBeVisible();
    await expect(page).toHaveURL(/status=paused/);

    await page.goto(`/app/plays?q=${encodeURIComponent(label)}&status=paused`);
    await expect(library.getByRole("link")).toHaveCount(1, forTheAnswer);
  });

  test("renames a Play, changes its status and archives it from its ⋯ @phone", async ({
    page,
  }) => {
    const name = uniquePlayName("Old name");
    const renamed = uniquePlayName("New name");
    const pick = async (play: string, action: string) => {
      await page.getByRole("button", { name: `${play}: more actions` }).click();
      await page.getByRole("menuitem", { name: action }).click();
    };

    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name,
      partner: null,
    });
    await page.goto("/app/plays", { waitUntil: "networkidle" });

    /* A Play is deleted in its settings, which say what goes with it. */
    await page.getByRole("button", { name: `${name}: more actions` }).click();
    await expect(page.getByRole("menuitem")).toHaveText([
      "Rename",
      "Change status",
      "Archive",
    ]);
    await page.getByRole("menuitem", { name: "Rename" }).click();

    const rename = page.getByRole("dialog", { name: "Rename Play" });
    await rename.getByRole("textbox", { name: "Play name" }).fill(renamed);
    await rename.getByRole("button", { name: "Rename" }).click();
    await expect(rename).toBeHidden(forTheAnswer);
    await expect(page.getByText(`Renamed to ${renamed}`)).toBeVisible();

    await pick(renamed, "Change status");
    const status = page.getByRole("dialog", { name: "Status" });
    await status.getByRole("radio", { name: "Paused" }).click();
    await status.getByRole("button", { name: "Save" }).click();
    await expect(status).toBeHidden(forTheAnswer);

    const card = page.getByRole("link", { name: new RegExp(renamed) });
    await pick(renamed, "Archive");
    await expect(card).toBeHidden(forTheAnswer);
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(card).toBeVisible(forTheAnswer);
  });

  test("puts the Play you touched last on top, even for a team change", async ({
    page,
  }) => {
    const label = uniquePlayName("Recent list");
    const older = `${label} older`;
    const newer = `${label} newer`;

    await page.goto("/app/plays");
    const olderId = await startPlay(page, {
      game: "Pokémon Gold, 1999",
      name: older,
      partner: null,
    });
    await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: newer,
      partner: null,
    });

    await page.goto(`/app/plays?q=${encodeURIComponent(label)}`);
    const titles = page
      .getByRole("region", { name: "Play library" })
      .getByRole("heading", { level: 3 });
    await expect(titles).toHaveText([newer, older], forTheAnswer);

    await page.goto(`/app/plays/play?id=${olderId}`, {
      waitUntil: "networkidle",
    });
    const saved = waitForAction(page);
    await page.getByRole("button", { name: "Totodile is my partner" }).click();
    await saved;

    await page.goto(`/app/plays?q=${encodeURIComponent(label)}`);
    await expect(titles).toHaveText([older, newer], forTheAnswer);
  });

  test("filters by tag, and shows the Plays one way, as cards @phone", async ({
    page,
  }) => {
    const label = uniquePlayName("Tag grid");
    const tagged = `${label} tagged`;
    const plain = `${label} plain`;
    /* Names no other run shares, as both browsers use one trainer. */
    const tagName = `Grid tag ${Math.random().toString(36).slice(2, 7)}`;

    const taggedId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: tagged,
      partner: null,
    });
    await startPlay(page, {
      game: "Pokémon Blue, 1996",
      name: plain,
      partner: null,
    });

    await page.goto(`/app/plays/play/settings?id=${taggedId}&section=tags`, {
      waitUntil: "networkidle",
    });
    const tags = page.getByRole("region", { name: "Tags" });

    await tags.getByRole("combobox", { name: "Add tag" }).click();
    await page
      .getByRole("combobox", { name: "Search or name a new tag" })
      .fill(tagName);
    /* Making the tag saves only the tag; the section's Save keeps it on the Play. */
    await page.getByRole("option", { name: `Create “${tagName}”` }).click();
    await expect(tags.getByText(tagName, { exact: true })).toBeVisible();
    const saved = waitForAction(page);
    await tags.getByRole("button", { name: "Save" }).click();
    await saved;

    await page.goto(`/app/plays?q=${encodeURIComponent(label)}`);
    const library = page.getByRole("region", { name: "Play library" });

    await expect(library.getByRole("link")).toHaveCount(2, forTheAnswer);

    const { filters, close } = await openFilters(page);
    await filters
      .getByRole("combobox", { name: "Filter Plays by tag" })
      .click();
    await page.getByRole("option", { name: tagName, exact: true }).click();
    await close();

    await expect(library.getByRole("link")).toHaveCount(1, forTheAnswer);
    await expect(
      library.getByRole("link", { name: new RegExp(tagged) }),
    ).toBeVisible();
    await expect(page).toHaveURL(/tag=grid-tag-/);

    /* On a wide screen the whole toolbar stays on one line, a long tag too. */
    if ((page.viewportSize()?.width ?? 0) >= 1280) {
      const tagBox = await page
        .getByRole("combobox", { name: "Filter Plays by tag" })
        .boundingBox();
      const sortBox = await page
        .getByRole("combobox", { name: "Sort Plays" })
        .boundingBox();

      expect(Math.abs((tagBox?.y ?? 0) - (sortBox?.y ?? 99))).toBeLessThan(20);
    }

    /* The page shows the Plays one way: Filters offers no display. */
    if ((page.viewportSize()?.width ?? 0) < 768) {
      const phone = await openFilters(page);

      await expect(
        phone.filters.getByRole("combobox", { name: "Filter Plays by tag" }),
      ).toBeVisible();
      await expect(
        phone.filters.getByRole("group", { name: "Plays display" }),
      ).toHaveCount(0);
      await phone.close();
      await expectAccessible(page);

      await page.getByRole("button", { name: "Reset" }).click();
      await expect(page).not.toHaveURL(/tag=/);
      return;
    }

    /* One card, one way: its team and one bar, and no List and Grid switch. */
    await expect(
      page.getByRole("group", { name: "Plays display" }),
    ).toHaveCount(0);
    await expect(library.getByRole("progressbar")).toHaveCount(1);
    await expect(
      library.getByRole("list", { name: "Active team" }),
    ).toHaveCount(1);
    await expectAccessible(page);

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(page).not.toHaveURL(/tag=/);
  });
});
