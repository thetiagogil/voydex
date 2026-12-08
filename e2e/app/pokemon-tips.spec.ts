import { expect, test, type Page } from "../support/test";

import { forTheAnswer, waitForAction } from "../support/actions";
import { openAddPokemon, startPlay, uniquePlayName } from "../support/plays";
import {
  findPokemonWithoutTip,
  listPokemonPictureKinds,
} from "../support/pokemon-tips";

/*
 * Hovering a Pokémon, anywhere, shows its Pokémon tip (#428): its picture,
 * its name and every type it has. Tips are for a pointer, so these run on a
 * computer only.
 */
const tip = (page: Page) =>
  page.locator('[data-slot="tooltip-content"] [data-pokemon-tip]');

const checkPages = async (page: Page, paths: readonly string[]) => {
  for (const path of paths) {
    await test.step(path, async () => {
      await page.goto(path, { waitUntil: "networkidle" });
      /* The page has drawn its Pokémon before it is read, so none is missed. */
      await expect
        .poll(
          async () =>
            (await listPokemonPictureKinds(page)).map(({ kind }) => kind),
          forTheAnswer,
        )
        .not.toEqual([]);

      expect
        .soft(await findPokemonWithoutTip(page), `${path}: Pokémon with no tip`)
        .toEqual([]);
    });
  }
};

/* A second Pokémon on the team, so its moment shows in History too. */
const addRattata = async (page: Page) => {
  await openAddPokemon(page);
  const picker = page.getByRole("dialog", { name: "Which Pokémon?" });
  await picker
    .getByRole("searchbox", { name: "Search Pokémon" })
    .fill("rattata");
  await picker.getByRole("button", { name: /^Rattata,/ }).click();
  const details = page.getByRole("dialog", { name: "Rattata" });
  const added = waitForAction(page);
  await details.getByRole("button", { name: "Add Rattata" }).click();
  await added;
  await expect(details).toBeHidden(forTheAnswer);
};

test.describe("Every Pokémon opens its tip", () => {
  test("in a Play and round it", async ({ page }) => {
    test.setTimeout(240_000);

    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Pokémon tips"),
      partner: "Squirtle",
    });
    await page.goto(`/app/plays/play/team?id=${playId}`);
    await addRattata(page);

    await checkPages(page, [
      "/app",
      "/app/plays",
      ...["", "/team/analysis", "/progress", "/history"].map(
        (view) => `/app/plays/play${view}?id=${playId}`,
      ),
    ]);
  });

  test("a Play's team on its card shows the species and its types", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Team tip"),
      partner: "Squirtle",
    });
    await page.goto("/app/plays", { waitUntil: "networkidle" });

    await page
      .getByRole("list", { name: "Active team" })
      .first()
      .getByRole("img", { name: "Squirtle" })
      .hover();
    await expect(tip(page)).toContainText("Squirtle");
    await expect(tip(page).locator("[data-type-chip]")).toHaveText(/^water$/i);
  });

  test("a card that cuts a name short tips the whole Pokémon", async ({
    page,
  }) => {
    /* A regional Pokédex card gives the national number in its tip. */
    await page.goto("/app/codex/games/rb/pokedexes/kanto", {
      waitUntil: "networkidle",
    });
    await page.getByRole("link", { name: /^#001 Bulbasaur/ }).hover();
    await expect(tip(page)).toContainText("Bulbasaur National #001");
    await expect(tip(page).locator("[data-type-chip]")).toHaveCount(2);

    /* The Planner shows a form by its species and tips its own name. */
    await page.goto("/app/planner?vg=sm", { waitUntil: "networkidle" });
    await page
      .getByRole("button", { name: /^Alolan Raichu/ })
      .first()
      .hover();
    await expect(tip(page)).toContainText("Alolan Raichu");
    await expect(tip(page).locator("[data-type-chip]")).toHaveCount(2);
  });
});
