import { expect, test, type Locator, type Page } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import { savePlan } from "../support/plans";
import { findSmallTaps } from "../support/taps";
import { startPlay, uniquePlayName } from "../support/plays";

/*
 * Nothing a list leaves out is out of reach (#429). On the page, "and 4
 * more" is a link that opens the rest in the line (`CutList`), or a tip
 * where a longer line would move what sits beside it (`MoreTip`), and a
 * tip never cuts its own list ("+2", "and 3 more"), since a tip that opens
 * another tip is no place to stop.
 */
const tipCard = (page: Page) =>
  page.locator('[data-slot="popover-content"] [data-slot="tip-card"]');

/*
 * A count of things a list left out: "and 4 more", "+2", "12 other
 * types". Not a goal still to reach ("2 more regions" to a title).
 */
const cutCount = /\band \d+ more\b|^\+\d+$|\b\d+ other types?\b/;

/*
 * Every visible count of things left out on the page that is no control
 * of its own: words with nothing to open.
 */
const findDeadCounts = (page: Page) =>
  page.evaluate((source) => {
    const pattern = new RegExp(source);
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    const found: string[] = [];

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim() ?? "";
      const parent = node.parentElement;

      if (!text || !parent || !pattern.test(text)) continue;
      if (parent.closest("button, a, [role=button], .sr-only")) continue;
      if (!parent.checkVisibility()) continue;

      found.push(text);
    }

    return found;
  }, cutCount.source);

/* The words a tip shows that say something was cut from it. */
const expectWholeTip = async (tip: Locator) => {
  await expect(tip).toBeVisible();
  await expect(tip).not.toContainText(/\band \d+ more\b/);
  await expect(tip.getByText(/^\+\d+$/)).toHaveCount(0);
};

test.describe("A cut list opens the rest", () => {
  test("Codex: the types that hit normally open from their count", async ({
    isMobile,
    page,
  }) => {
    test.skip(isMobile, "A phone taps it (below).");
    await page.goto("/app/codex/pokemon/gyarados?game=sv");

    const matchups = page.locator("#type-matchups");
    /* Water and Flying: ten types hit Gyarados for 1×. */
    const count = matchups.getByRole("button", { name: "10 other types" });

    await expect(count).toBeVisible(forTheAnswer);
    await expect(count).toHaveAttribute("aria-haspopup", "dialog");
    expect(await findDeadCounts(page)).toEqual([]);

    /* Hover opens it. */
    await count.hover();
    const tip = tipCard(page);
    await expect(tip).toContainText("Normal damage");
    await expect(tip).toContainText("These hit Gyarados for 1×");
    for (const type of ["Normal", "Grass", "Ice", "Dragon", "Fairy"]) {
      await expect(tip.getByText(type, { exact: true })).toBeVisible();
    }
    /* Not what it resists or what hurts it. */
    await expect(tip.getByText("Electric", { exact: true })).toHaveCount(0);
    await expectAccessible(page);

    /* So does the keyboard, and Escape closes it where it was. */
    await page.mouse.move(0, 0);
    await expect(tip).toBeHidden();
    await count.focus();
    await page.keyboard.press("Enter");
    await expect(tip).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tip).toBeHidden();
    await expect(count).toBeFocused();
  });

  test("Statistics and Team analysis: tips list every item", async ({
    isMobile,
    page,
  }) => {
    test.skip(isMobile, "The whole lists are the same on a phone.");
    test.setTimeout(120_000);

    const name = uniquePlayName("Whole lists");
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name,
      partner: "Squirtle",
    });

    await page.goto("/app/statistics", { waitUntil: "networkidle" });
    expect(await findDeadCounts(page)).toEqual([]);

    /* A visited region is a button: its tip opens on a press too. */
    const kanto = page
      .getByRole("region", { name: "Regions you've travelled" })
      .getByRole("button", { name: /^Kanto/ });
    await kanto.click();
    const regionTip = tipCard(page);
    await expect(regionTip).toContainText(name);
    await expectWholeTip(regionTip);
    await expectAccessible(page);

    /*
     * One Squirtle against a whole game: Team health's tips list many
     * types. Each tip names every one of them and counts none away.
     */
    await page.goto(`/app/plays/play/team/analysis?id=${playId}`, {
      waitUntil: "networkidle",
    });
    expect(await findDeadCounts(page)).toEqual([]);
    const reasons = page.getByRole("button", {
      name: /^(Team health|Threat response|Knockout power|Weakness control)$/,
    });
    await expect(reasons.first()).toBeVisible(forTheAnswer);

    for (const reason of await reasons.all()) {
      await reason.click();
      await expectWholeTip(tipCard(page));
      await page.keyboard.press("Escape");
      await expect(tipCard(page)).toBeHidden();
    }
  });

  test("Plan compare: a Pokémon's places past three open in the line", async ({
    isMobile,
    page,
  }) => {
    test.skip(isMobile, "The sheet is the same on a phone.");
    test.setTimeout(120_000);

    const planName = uniquePlayName("Places plan");
    await savePlan(page, planName, ["Rattata"]);
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Places run"),
      partner: "Squirtle",
    });
    await page.goto(`/app/plays/play/team/plan?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: "Follow a Plan" }).click();
    const followed = waitForAction(page);
    await page
      .getByRole("menu", { name: "Follow a Plan" })
      .getByRole("menuitem", { name: new RegExp(planName) })
      .click();
    await followed;

    await page
      .getByRole("region", { name: "Planned team" })
      .getByRole("button", { name: /^Rattata\b/ })
      .click();
    const compare = page.getByRole("dialog", {
      name: /Target 1, Rattata, compared with this Play/,
    });
    await expect(
      compare.getByRole("heading", { name: "Where to find it" }),
    ).toBeVisible();
    expect(await findDeadCounts(page)).toEqual([]);

    /*
     * Three places said, the rest a count that opens them right in the
     * line: the sheet grows a line and nothing floats over it.
     */
    const line = compare.locator("li p").filter({ hasText: "Rattata:" });
    const more = line.getByRole("button", { name: /^\d+ more places$/ });
    await expect(more).toBeVisible();
    const left = Number((await more.textContent())!.split(" ")[0]);
    const before = (await line.textContent())!.split(", ").length;

    await more.click();
    await expect(more).toBeHidden();
    await expect(tipCard(page)).toHaveCount(0);
    /* Every place now, the last after "and", and none cut. */
    await expect(line).not.toContainText(/\bmore\b/);
    expect((await line.textContent())!.split(/, | and /).length).toBe(
      before + left,
    );
    /* The focus goes on to the first place it added, not to the page. */
    await expect(line.locator("[tabindex='-1']")).toBeFocused();
    await expect(compare).toBeVisible();
    await expectAccessible(page);
  });

  test("on a phone, a tap opens the rest @phone", async ({
    isMobile,
    page,
  }) => {
    test.skip(!isMobile, "A computer opens it on hover (above).");
    await page.goto("/app/codex/pokemon/gyarados?game=sv");

    /* A phone lists the entry's sections as rows that open. */
    const row = page.getByRole("button", { name: /^Type matchups/ });
    await expect(row).toBeVisible(forTheAnswer);
    await row.click();

    const count = page.getByRole("button", { name: "10 other types" });
    /* Short words still reach 44px under a finger. */
    expect(await findSmallTaps(page)).toEqual([]);
    await count.tap();
    await expect(tipCard(page)).toContainText("Normal damage");

    /* A tap outside closes it. */
    await page.mouse.click(5, 5);
    await expect(tipCard(page)).toBeHidden();
  });
});
