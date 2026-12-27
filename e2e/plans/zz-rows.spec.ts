import { test } from "../support/test";

import { startPlay, uniquePlayName } from "../support/plays";

const dir = "/Users/tiago/Dev/library/voydex/simulator-scratch/round3";

test("zz team rows pictures @phone", async ({ isMobile, page }) => {
  test.setTimeout(240_000);
  await startPlay(page, {
    game: "Pokémon Scarlet, 2022",
    name: uniquePlayName("Rows look"),
    partner: "Sprigatito",
  });

  const widths = isMobile ? [390] : [1280, 820];

  for (const width of widths) {
    if (!isMobile) {
      await page.setViewportSize({ width, height: width === 820 ? 1100 : 900 });
    }

    await page.goto("/app/simulator");
    await page.getByRole("combobox", { name: "Game" }).waitFor();
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${dir}/chooser-${width}.png` });

    for (const look of ["now", "A", "B", "C"]) {
      await page.goto("/app/simulator");
      await page.evaluate((value) => {
        if (value === "now") window.localStorage.removeItem("zz-rows");
        else window.localStorage.setItem("zz-rows", value);
      }, look);

      const theirs = page.getByRole("region", { name: "Their team" });

      await theirs
        .getByRole("button", { name: /^(Choose|Change) their team/ })
        .click();

      const sheet = page.getByRole("dialog", { name: "Choose their team" });

      await sheet
        .getByRole("button", { name: /^Use team/ })
        .first()
        .waitFor();
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${dir}/rows-${look}-top-${width}.png` });
      await sheet.getByRole("searchbox").fill("Champion");
      await page.waitForTimeout(2500);
      console.log(
        "ROWS",
        look,
        width,
        (await sheet.locator("li h3").allInnerTexts()).slice(0, 6).join(" / "),
        "overflow-x",
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        ),
      );
      await page.screenshot({ path: `${dir}/rows-${look}-six-${width}.png` });
    }

    /* The battle view, from the page. */
    await page.goto("/app/simulator");

    const theirs = page.getByRole("region", { name: "Their team" });

    await theirs
      .getByRole("button", { name: /^(Choose|Change) their team/ })
      .click();

    const sheet = page.getByRole("dialog", { name: "Choose their team" });

    await sheet.getByRole("searchbox").fill("Champion");
    await page.waitForTimeout(1500);
    await sheet
      .getByRole("button", { name: /^Use team/ })
      .first()
      .click();
    await sheet.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: "Watch the battle" }).waitFor();
    await page.waitForTimeout(3000);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${dir}/page-${width}.png` });
    await page.getByRole("button", { name: "Watch the battle" }).click();
    await page.getByRole("button", { name: "Start the battle" }).waitFor();
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${dir}/battle-start-${width}.png` });
    await page.getByRole("button", { name: "Skip to the end" }).click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${dir}/battle-end-${width}.png` });
  }
});
