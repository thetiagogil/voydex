import { expect, test, type Locator, type Page } from "../support/test";

import { forTheAnswer, waitForAction } from "../support/actions";
import {
  openAddPokemon,
  openPlayHead,
  startPlay,
  uniquePlayName,
} from "../support/plays";
import {
  findPokemonWithoutTip,
  listPokemonPictureKinds,
} from "../support/pokemon-tips";
import { pickStoryList } from "../support/story";

/*
 * Hovering a Pokémon, anywhere, shows its Pokémon tip (#428): its picture,
 * its name and every type it has. Tips are for a pointer, so these run on a
 * computer only.
 */
const tip = (page: Page) =>
  page.locator('[data-slot="tooltip-content"] [data-pokemon-tip]');

const checkPages = async (
  page: Page,
  paths: readonly string[],
  /* Brings out what the page keeps folded, before it is read. */
  show?: () => Promise<void>,
) => {
  for (const path of paths) {
    await test.step(path, async () => {
      await page.goto(path, { waitUntil: "networkidle" });
      await show?.();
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

/*
 * Moves the pointer away, then onto a part as a hand does: in steps to its
 * centre, then a pixel more, so it rests there.
 */
const pointAt = async (page: Page, part: Locator) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('[data-slot="tooltip-content"]')).toHaveCount(0);
  await part.scrollIntoViewIfNeeded();
  const box = await part.boundingBox();

  if (!box) {
    throw new Error("The part to point at is not on screen");
  }

  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  await page.mouse.move(x, y, { steps: 8 });
  await page.mouse.move(x + 1, y + 1);
};

/*
 * Pointing at a part of a row that isn't its picture or its name opens no
 * tip: it waits past the tip's delay (`tooltipDelay`, 300 ms) twice over.
 */
const expectNoTipOver = async (page: Page, part: Locator) => {
  await pointAt(page, part);
  await page.waitForTimeout(700);
  await expect(tip(page)).toHaveCount(0);
};

/* Pointing at its picture or its name opens its tip. */
const expectTipOver = async (page: Page, part: Locator, name: string) => {
  await pointAt(page, part);
  await expect(tip(page)).toContainText(name);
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
    /* Story's Pokémon are in its list, and Red opens on the map. */
    await pickStoryList(page);
    const roll = page.locator("[data-route-roll]");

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
      ...["", "/team/analysis", "/history"].map(
        (view) => `/app/plays/play${view}?id=${playId}`,
      ),
    ]);
    /* The partner you chose is on a recorded step, rolled up until asked for. */
    await checkPages(page, [`/app/plays/play/progress?id=${playId}`], () =>
      roll.click(),
    );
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

  /*
   * A card that is only the Pokémon tips all over. One that says more (the
   * rules it breaks) tips over its picture and name alone.
   */
  test("a rule break's row tips over its picture and name only", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Rule tip"),
      partner: "Squirtle",
      rules: [{ name: "Nickname everything" }],
    });

    await page.goto(`/app/plays/play/team?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await openPlayHead(page);
    await page.getByRole("button", { name: "1 rule broken" }).click();
    const breaks = page.getByRole("dialog", { name: "1 rule broken" });
    /* The sheet has stopped moving, so a row stays under the pointer. */
    await expect(breaks).toBeVisible();
    await breaks.evaluate((sheet) =>
      Promise.all(
        sheet.getAnimations({ subtree: true }).map((motion) => motion.finished),
      ),
    );
    const row = breaks.getByRole("listitem").filter({
      has: page.getByRole("link", { name: "Squirtle" }),
    });

    await expectTipOver(page, row.locator("img").first(), "Squirtle");
    /* Its name's words, not the whole width its link takes. */
    await expectTipOver(
      page,
      row.getByText("Squirtle", { exact: true }),
      "Squirtle",
    );
    await expectNoTipOver(page, row.getByText("Squirtle has no nickname."));

    /* The picture opens the Pokémon, as the rest of the row does. */
    await row.locator("img").first().click();
    await expect(page).toHaveURL(/\/app\/plays\/play\/team\?.*pokemon=/);
    await expect(breaks).toBeHidden();
  });
});
