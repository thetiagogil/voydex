import type { Page } from "@playwright/test";

import { expect, test } from "../support/test";

import { startPlay, uniquePlayName } from "../support/plays";
import { findSmallTaps } from "../support/taps";

/*
 * The app's search: ⌘K (Ctrl+K off a Mac) or the bar's Search button opens
 * it on any page, and it finds anything you can open. Playwright's
 * `ControlOrMeta` is the machine's own.
 */
const quickKey = "ControlOrMeta+k";

const panel = (page: Page) => page.getByRole("dialog", { name: "Search" });
const field = (page: Page) => panel(page).getByRole("combobox");
const rows = (page: Page) => panel(page).getByRole("option");

/*
 * Presses the key until the panel is up: a page drawn ahead shows its bar a
 * moment before it listens, and a second press would close the panel again.
 */
const openSearch = (page: Page) =>
  expect(async () => {
    if (!(await panel(page).count())) await page.keyboard.press(quickKey);

    await expect(field(page)).toBeFocused({ timeout: 1000 });
  }).toPass();

test.describe("The search", () => {
  test("finds a Pokémon, a form, a game, a Pokédex and your Play, and opens what you pick", async ({
    page,
  }) => {
    test.setTimeout(120_000);

    const name = uniquePlayName("Findable");

    await startPlay(page, {
      game: "Pokémon Scarlet, 2022",
      name,
      partner: "Sprigatito",
    });
    await page.goto("/app/codex/games", { waitUntil: "networkidle" });
    await openSearch(page);

    await field(page).fill(name);
    await expect(rows(page)).toHaveText([
      new RegExp(`^${name}Pokémon Scarlet`),
    ]);
    await expect(rows(page).first()).toHaveAttribute(
      "href",
      /\/app\/plays\/play\?id=[0-9a-f-]{36}$/,
    );

    /* A Play is found by its game too, and its grey line shows the letters. */
    await field(page).fill("scarlet");
    await expect(
      panel(page)
        .getByRole("group", { name: "Your Plays" })
        .getByRole("option"),
    ).toContainText([name]);
    await expect(
      panel(page).getByRole("group", { name: "Games" }).getByRole("option"),
    ).toHaveText([/^Scarlet and Violet/]);

    await field(page).fill("paldea");
    await expect(
      panel(page)
        .getByRole("group", { name: "Pokédexes" })
        .getByRole("option")
        .first(),
    ).toHaveAttribute("href", "/app/codex/games/sv/pokedexes/paldea");

    await field(page).fill("alolan vul");
    await expect(rows(page)).toHaveText([/^VulpixForm: Alolan Vulpix/]);
    await expect(rows(page).first()).toHaveAttribute(
      "href",
      "/app/codex/pokemon/vulpix?form=alolan-vulpix",
    );

    /* The typed letters are marked, and Enter opens the marked row. */
    await field(page).fill("swamp");
    await expect(rows(page).first()).toHaveText(/^Swampert/);
    await expect(rows(page).first().locator("mark")).toHaveText("Swamp");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/app\/codex\/pokemon\/swampert$/);
    await expect(panel(page)).toHaveCount(0);

    /* With nothing typed, what you last opened from it. */
    await openSearch(page);
    await expect(
      panel(page).getByRole("group", { name: "Recent" }).getByRole("option"),
    ).toHaveText([/^Swampert/]);
  });

  test("moves along the rows with the arrows, shows a whole kind, and offers the closest names", async ({
    page,
  }) => {
    await page.goto("/app/codex/games", { waitUntil: "networkidle" });
    await openSearch(page);
    await field(page).fill("sw");

    const pokemon = panel(page).getByRole("group", { name: "Pokémon" });
    const marked = panel(page).locator('[role="option"][aria-selected="true"]');

    await expect(pokemon.getByRole("option")).toHaveCount(4);
    await expect(marked).toHaveText(/^Swinub/);
    await page.keyboard.press("ArrowDown");
    await expect(marked).toHaveText(/^Swampert/);
    await expect(field(page)).toHaveAttribute(
      "aria-activedescendant",
      (await marked.getAttribute("id"))!,
    );
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    /* Past the top is the last row. */
    await expect(marked).toHaveText(/Pokédex/);

    const all = pokemon.getByRole("button", { name: /^All \d+$/ });
    const count = Number((await all.textContent())!.replace("All ", ""));

    /* Quiet words on the heading's own line, never a pill. */
    const fill = (name: RegExp | string) =>
      pokemon
        .getByRole("button", { name })
        .evaluate((element) => getComputedStyle(element).backgroundColor);
    const wordsBottom = (text: string | RegExp) =>
      pokemon
        .getByText(text, { exact: true })
        .first()
        .evaluate((element) => {
          const range = document.createRange();

          range.selectNodeContents(element.firstChild!);

          return Math.round(range.getBoundingClientRect().bottom);
        });

    expect(await wordsBottom(/^All \d+$/)).toBe(await wordsBottom("Pokémon"));
    await all.hover();
    expect(await fill(/^All \d+$/)).toBe("rgba(0, 0, 0, 0)");

    await all.click();
    await expect(pokemon.getByRole("option")).toHaveCount(count);
    await expect(field(page)).toBeFocused();
    expect(await fill("Show fewer")).toBe("rgba(0, 0, 0, 0)");
    await pokemon.getByRole("button", { name: "Show fewer" }).click();
    await expect(pokemon.getByRole("option")).toHaveCount(4);

    await field(page).fill("charzard");
    await expect(panel(page)).toContainText(
      "Nothing called “charzard”. Closest names:",
    );
    await expect(rows(page).first()).toHaveText(/^Charizard/);

    await field(page).fill("zzzzzzq");
    await expect(rows(page)).toHaveCount(0);
    await expect(panel(page)).toContainText("Nothing called “zzzzzzq”.");
  });

  test("opens from the bar's button, closes with Esc and gives the focus back", async ({
    page,
  }) => {
    await page.goto("/app/codex/games", { waitUntil: "networkidle" });

    const button = page
      .getByRole("banner")
      .getByRole("button", { name: /^Search/ })
      .filter({ visible: true });

    await button.click();
    await expect(field(page)).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(panel(page)).toHaveCount(0);
    await expect(button).toBeFocused();

    /* The key opens it from a field too, and closes it again. */
    await page.keyboard.press("/");
    await expect(page.locator("input:focus")).toBeVisible();
    await openSearch(page);
    await page.keyboard.press(quickKey);
    await expect(panel(page)).toHaveCount(0);
  });

  test("stays shut behind another dialog", async ({ page }) => {
    await page.goto("/app/library?tab=rules", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "New rule" }).click();
    await expect(page.getByRole("dialog", { name: "New rule" })).toBeVisible();
    await page.keyboard.press(quickKey);
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(panel(page)).toHaveCount(0);
  });

  test("inside a Play, a Pokémon opens on the Play's game", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Scarlet, 2022",
      name: uniquePlayName("Search in a Play"),
      partner: "Sprigatito",
    });
    await openSearch(page);
    await field(page).fill("sprigat");
    await expect(rows(page).first()).toHaveAttribute(
      "href",
      "/app/codex/pokemon/sprigatito?game=sv",
    );
  });

  test.describe("on a phone", () => {
    test.skip(
      ({ viewport }) => (viewport?.width ?? 0) >= 768,
      "The magnifier on the red bar is the phone's: below 768px.",
    );

    test("the red bar's magnifier opens it over the whole screen @phone", async ({
      page,
    }) => {
      await page.goto("/app/codex/games", { waitUntil: "networkidle" });
      await page
        .locator("[data-phone-title-bar]")
        .getByRole("button", { name: "Search", exact: true })
        .click();
      await expect(field(page)).toBeFocused();

      const box = await panel(page).boundingBox();
      const screen = page.viewportSize()!;

      expect(box).toEqual({
        height: screen.height,
        width: screen.width,
        x: 0,
        y: 0,
      });

      await field(page).fill("sw");
      await expect(
        panel(page)
          .getByRole("button", { name: /^All \d+$/ })
          .first(),
      ).toBeVisible();
      /* Every tap in the panel is a thumb's size, the quiet "All" too. */
      expect(await findSmallTaps(page, { hitTest: true })).toEqual([]);

      await field(page).fill("swamp");
      await expect(rows(page).first()).toHaveText(/^Swampert/);
      await panel(page).getByRole("button", { name: "Close search" }).click();
      await expect(panel(page)).toHaveCount(0);
    });
  });
});
