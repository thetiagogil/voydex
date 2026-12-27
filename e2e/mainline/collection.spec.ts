import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { openFilters } from "../support/filters";
import { startPlay, uniquePlayName } from "../support/plays";

test.describe("Collection", () => {
  test("the Games view keeps its place in the address, filters like the Pokémon view and stamps what you've played", async ({
    page,
  }) => {
    const errors: string[] = [];

    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    const playName = uniquePlayName("Collection games");
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: playName,
      partner: "Charmander",
    });

    await page.goto("/app/collection", { waitUntil: "networkidle" });
    /* On desktop the bar's Collection menu switches views; the title names the one you're in. */
    const collectionMenu = page
      .getByRole("navigation", { name: "Main" })
      .getByRole("button", { name: "Collection" });

    await expect(
      page.getByRole("heading", { level: 1, name: "Your Pokémon" }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Collection views" }),
    ).toBeHidden();

    /* Each card says how many Plays it was in; Generation is a filter. */
    const charmander = page.getByRole("button", { name: /Charmander/ });

    await expect(charmander).toContainText("1 Play");
    const { close, filters } = await openFilters(page);

    await filters
      .getByRole("combobox", { name: "Filter by generation" })
      .click();
    await page
      .getByRole("option", { exact: true, name: "Generation II" })
      .click();
    await close();
    await expect(page.getByText("No Pokémon match.")).toBeVisible();
    await page
      .getByRole("button", { name: /^Reset/ })
      .first()
      .click();
    await expect(charmander).toBeVisible();

    await collectionMenu.click();
    await page.getByRole("link", { name: /^Games The games/ }).click();
    await expect(page).toHaveURL(/\/app\/collection\?view=games$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Your games" }),
    ).toBeVisible();

    /* The header's numbers are the marks' own: one game, one Play. */
    await expect(
      page.getByText(/^You've played 1 of \d+ games, across 1 Play$/),
    ).toBeVisible();
    const played = page.getByRole("button", { name: /^Pokémon .* \d+ Plays?/ });

    await expect(played).toHaveCount(1);
    await expect(played).toContainText("1 Play");

    /* The Pokémon views' toolbar: a generation you haven't played shows none. */
    const gameFilters = await openFilters(page);

    await gameFilters.filters
      .getByRole("combobox", { name: "Filter by generation" })
      .click();
    await page
      .getByRole("option", { exact: true, name: "Generation II" })
      .click();
    await gameFilters.close();
    await expect(page.getByText("No games match.")).toBeVisible();
    await page
      .getByRole("button", { name: /^Reset/ })
      .first()
      .click();

    /* Only the played game is listed; it opens its sheet. */
    const shelf = page.getByRole("region", { name: "Your games" });

    await expect(shelf.getByRole("button")).toHaveCount(1);
    await expect(page.getByRole("link", { name: /^Pokémon Blue/ })).toHaveCount(
      0,
    );
    const red = page.getByRole("button", { name: /^Pokémon Red/ });

    await expect(red).toContainText("1 Play");
    await red.click();
    const sheet = page.getByRole("dialog", { name: "Red" });

    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("link", { name: playName })).toHaveAttribute(
      "href",
      `/app/plays/play?id=${playId}`,
    );
    await expect(
      sheet.getByRole("link", { name: "Open in Codex" }),
    ).toBeVisible();
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();

    /* The way back keeps the Pokémon view's address clean. */
    await collectionMenu.click();
    await page.getByRole("link", { name: /^Pokémon Every Pokémon/ }).click();
    await expect(page).toHaveURL(/\/app\/collection$/);
    expect(errors).toEqual([]);
  });

  test("an empty Collection adds your first Pokémon in place", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("First catch"),
      partner: null,
    });
    await page.goto("/app/collection", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Add to your team" }).click();
    const picker = page.getByRole("dialog", { name: "Which Pokémon?" });

    await picker
      .getByRole("searchbox", { name: "Search Pokémon" })
      .fill("pidgey");
    await picker.getByRole("button", { name: /^Pidgey,/ }).click();
    await page
      .getByRole("dialog", { name: "Pidgey" })
      .getByRole("button", { name: "Add Pidgey" })
      .click();

    /* It takes its place in the Collection, on the same page. */
    await expect(
      page.getByRole("main").getByRole("button", { name: /Pidgey/ }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/app\/collection$/);
  });
});
