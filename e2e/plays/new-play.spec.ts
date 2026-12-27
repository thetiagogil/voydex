import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { startPlay, uniquePlayName } from "../support/plays";

test.describe("New Play", () => {
  test("starts a Play with a partner @phone", async ({ page }) => {
    const name = uniquePlayName("Kanto run");
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name,
      partner: "Charmander",
    });

    await expect(
      /* Its card, or on a phone the small Pokémon in the team's row. */
      page.getByRole("region", { name: "Your team" }).getByRole("button", {
        name: /^Charmander( Fire| Lv\. \d+)?$/,
      }),
    ).toBeVisible();
    await expectAccessible(page);

    await page.goto(`/app/plays/play/history?id=${playId}`);
    await expect(page.getByText("Charmander chose you")).toBeVisible();

    await page.goto("/app/plays");
    await expect(
      page.getByRole("link", { name: new RegExp(name) }),
    ).toBeVisible();
  });

  test("lights only the generation jumped to while the shelf scrolls there", async ({
    page,
  }) => {
    await page.goto("/app?new=1");
    const marks = page
      .getByRole("dialog", { name: "New Play" })
      .getByRole("group", { name: "Jump to a generation" });
    const lit = () =>
      marks.evaluate((group) =>
        Array.from(group.querySelectorAll("[aria-current]")).map(
          (mark) => mark.textContent,
        ),
      );
    /* Every mark lit while the shelf travels, read each frame. */
    const watch = async () => {
      const seen = new Set<string>();

      for (let frame = 0; frame < 30; frame += 1) {
        for (const label of await lit()) seen.add(label ?? "");
        await page.waitForTimeout(30);
      }

      return [...seen];
    };

    await marks.getByRole("button", { name: "III", exact: true }).click();
    expect(await watch()).toEqual(["III"]);

    /* The newest generation stays lit though the shelf can't bring it to the left. */
    await marks.getByRole("button", { name: "IX", exact: true }).click();
    expect(await watch()).toEqual(["IX"]);
  });

  test("asks for a Play name and shows the game beside the partner", async ({
    page,
  }) => {
    await page.goto("/app?new=1");
    const dialog = page.getByRole("dialog", { name: "New Play" });

    await dialog.getByRole("option", { name: "Pokémon Red, 1996" }).click();
    await dialog.getByRole("button", { name: "Next" }).click();
    await dialog
      .getByRole("button", { name: "Charmander is my partner" })
      .click();
    await dialog.getByRole("button", { name: "Next" }).click();

    await expect(
      dialog.getByRole("img", { name: "Pokémon Red" }),
    ).toBeVisible();
    await expect(dialog.getByText("Red", { exact: true })).toBeVisible();
    const start = dialog.getByRole("button", { name: "Start with Charmander" });

    await dialog.getByRole("textbox", { name: "Play name" }).fill("  ");
    await expect(start).toBeDisabled();
    await dialog.getByRole("textbox", { name: "Play name" }).fill("Kanto");
    await expect(start).toBeEnabled();
    await expectAccessible(page);
  });

  test("names the Play after its game until you type a name @phone", async ({
    page,
  }) => {
    await page.goto("/app?new=1");
    const dialog = page.getByRole("dialog", { name: "New Play" });
    const name = dialog.getByRole("textbox", { name: "Play name" });
    const pickGame = async (game: string) => {
      await dialog.getByRole("option", { name: game }).click();
      await dialog.getByRole("button", { name: "Next" }).click();
      await dialog.getByRole("button", { name: "Decide later" }).click();
    };
    const backToGames = async () => {
      await dialog.getByRole("button", { name: "Back" }).click();
      await dialog.getByRole("button", { name: "Back" }).click();
    };

    await pickGame("Pokémon Blue, 1996");
    await expect(name).toHaveValue("Blue Journey");

    /* Another game, its name. */
    await backToGames();
    await pickGame("Pokémon Ruby, 2002");
    await expect(name).toHaveValue("Ruby Journey");

    /* A name of your own stays through a change of game. */
    await name.fill("Hoenn Nuzlocke");
    await backToGames();
    await pickGame("Pokémon Blue, 1996");
    await expect(name).toHaveValue("Hoenn Nuzlocke");

    /* An emptied field is no name of yours: it follows the game again. */
    await name.fill("");
    await expect(name).toHaveAttribute("placeholder", "Blue Journey");
    await backToGames();
    await pickGame("Pokémon Ruby, 2002");
    await expect(name).toHaveValue("Ruby Journey");

    await dialog.getByRole("button", { name: /^Start/ }).click();
    await page.waitForURL(/\/app\/plays\/play\?id=[0-9a-f-]{36}$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Ruby Journey" }),
    ).toBeVisible();
  });

  test("fits the widest default names on one line at 320px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });

    for (const [game, defaultName] of [
      ["Pokémon Let's Go, Pikachu!, 2018", "Let's Go, Pikachu! Journey"],
      ["Pokémon Brilliant Diamond, 2021", "Brilliant Diamond Journey"],
    ] as const) {
      await page.goto("/app?new=1");
      const dialog = page.getByRole("dialog", { name: "New Play" });
      const name = dialog.getByRole("textbox", { name: "Play name" });

      await dialog.getByRole("option", { name: game }).click();
      await dialog.getByRole("button", { name: "Next" }).click();
      /* A game that picks your partner says Next, the others Decide later. */
      await dialog
        .getByRole("button", { name: /^(Next|Decide later)$/ })
        .click();
      await expect(name).toHaveValue(defaultName);
      await page.evaluate(() => document.fonts.ready);
      /* The room inside the field, less the name as the field draws it. */
      const spare = await name.evaluate((field: HTMLInputElement) => {
        const style = getComputedStyle(field);
        const pen = document.createElement("canvas").getContext("2d")!;

        pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

        return (
          field.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight) -
          pen.measureText(field.value).width
        );
      });

      expect(spare, defaultName).toBeGreaterThanOrEqual(0);
    }
  });

  test("keeps the cover shelf, the standing partners and the step names on a computer", async ({
    page,
  }) => {
    await page.goto("/app?new=1");
    const dialog = page.getByRole("dialog", { name: "New Play" });
    const steps = dialog.getByRole("list", { name: "Steps" });

    await expect(steps.getByText("Game", { exact: true })).toBeVisible();
    await expect(
      dialog.getByRole("group", { name: "Jump to a generation" }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("searchbox", { name: "Search games" }),
    ).toBeHidden();

    await dialog.getByRole("option", { name: "Pokémon Scarlet, 2022" }).click();
    await dialog.getByRole("button", { name: "Next" }).click();
    await expect(steps.getByText("Partner", { exact: true })).toBeVisible();
    /* The partners stand in the band, each with its name on a pill. */
    const sprigatito = dialog.getByRole("button", {
      name: "Sprigatito is my partner",
    });
    await expect(sprigatito).toHaveCount(1);
    await expect(sprigatito).not.toHaveClass(/tile-link/);
  });

  test("keeps Next off until a game is picked", async ({ page }) => {
    await page.goto("/app?new=1");
    const dialog = page.getByRole("dialog", { name: "New Play" });

    await expect(dialog.getByRole("button", { name: "Next" })).toBeDisabled();
    await expectAccessible(page);

    await dialog.getByRole("button", { name: "Close New Play" }).click();
    await expect(dialog).toBeHidden();
  });
});
