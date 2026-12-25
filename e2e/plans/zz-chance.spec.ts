import { test } from "../support/test";

import { startPlay, uniquePlayName } from "../support/plays";

const dir = "/Users/tiago/Dev/library/voydex/simulator-scratch/round3";

const pairs: [string | null, string][] = [
  [null, "Nemona"],
  ["Bug Badge", "Grass Badge"],
  ["Grass Badge", "Electric Badge"],
  ["Electric Badge", "Water Badge"],
  ["Water Badge", "Normal Badge"],
  ["Ghost Badge", "Psychic Badge"],
  ["Psychic Badge", "Ice Badge"],
  ["Ice Badge", "Psychic Badge"],
  ["Rika", "Poppy"],
  ["Poppy", "Rika"],
  ["Poppy", "Hassel"],
  ["Hassel", "Geeta"],
  ["Geeta", "Hassel"],
  ["Geeta", "Geeta"],
];

test("zz chance cases", async ({ page }) => {
  test.setTimeout(540_000);
  await startPlay(page, {
    game: "Pokémon Scarlet, 2022",
    name: uniquePlayName("My run"),
    partner: "Sprigatito",
  });
  await page.goto("/app/simulator");

  const verdict = page.getByRole("region", { name: "Who wins" });
  const put = async (side: "your team" | "their team", query: string) => {
    const region = page.getByRole("region", {
      name: side === "your team" ? "Your team" : "Their team",
    });

    await region
      .getByRole("button", { name: new RegExp(`^(Choose|Change) ${side}`) })
      .click();

    const sheet = page.getByRole("dialog", { name: `Choose ${side}` });

    await sheet.getByText("Opponents", { exact: true }).click();
    await sheet.getByRole("searchbox").fill(query);
    await page.waitForTimeout(1500);
    await sheet
      .getByRole("button", { name: /^Use team/ })
      .first()
      .click();
    await sheet.waitFor({ state: "hidden" });
  };
  const settle = async () => {
    let last = "";

    for (let turn = 0; turn < 40; turn += 1) {
      await page.waitForTimeout(1500);

      const text = (await verdict.innerText()).replace(/\s+/g, " ");

      if (text === last && /%/.test(text)) return text;
      last = text;
    }

    return last;
  };

  for (const [index, [yours, theirs]] of pairs.entries()) {
    if (yours) await put("your team", yours);
    await put("their team", theirs);
    console.log(
      "CASE",
      index,
      yours ?? "Play",
      "vs",
      theirs,
      "|",
      await settle(),
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${dir}/chance-${index}-1280.png` });
  }
});
