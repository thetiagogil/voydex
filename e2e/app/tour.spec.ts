import type { Page } from "@playwright/test";

import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { newDevice } from "../support/accounts";
import { startPlay, uniquePlayName } from "../support/plays";

test.use({ storageState: newDevice, tourOffer: "stop" });

const card = (page: Page) => page.locator("[data-tour-card]");

/* Reads one part through and returns its steps' titles. */
const readPart = async (page: Page) => {
  const titles: string[] = [];

  await expect(card(page)).toBeVisible({ timeout: 30_000 });

  for (;;) {
    titles.push((await card(page).locator("h2").textContent()) ?? "");
    /* What the step is about is ringed, and drawn on the screen. */
    await expect(page.locator("[data-tour-ring]")).toBeInViewport();
    /* Enter goes on: the focus is never on Skip tour. */
    await expect(
      card(page).getByRole("button", { name: /^(Next|Done)$/ }),
    ).toBeFocused();

    const next = card(page).getByRole("button", { name: /^(Next|Done)$/ });
    const isLast = (await next.textContent()) === "Done";

    await next.click();

    if (isLast) break;

    await expect(card(page).locator("h2")).not.toHaveText(titles.at(-1)!);
  }

  return titles;
};

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;

const takeTheTour = async (page: Page) => {
  await page.goto("/app");
  await page
    .getByRole("dialog", { name: "Take the tour?" })
    .getByRole("button", { name: "Take the tour" })
    .click({ timeout: 30_000 });
};

test("the tour shows each place's part the first time there @phone", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await takeTheTour(page);

  await expect(card(page)).toBeVisible({ timeout: 30_000 });
  await expectAccessible(page);

  expect(await readPart(page)).toEqual(
    isPhone(page)
      ? ["Plays", "Planner", "Codex", "You"]
      : ["Plays", "Planner", "Codex", "Collection", "You"],
  );

  const playId = await startPlay(page, {
    game: "Pokémon Sword, 2019",
    name: uniquePlayName("Tour"),
    partner: "Grookey",
  });
  const play = await readPart(page);

  expect(play.slice(0, 4)).toEqual(["Overview", "Team", "Progress", "History"]);
  /* A phone's red + is Record; a computer has no bar button for it. */
  expect(play.slice(4)).toEqual(isPhone(page) ? ["Record"] : []);

  await page.goto(`/app/plays/play/team?id=${playId}`);
  expect(await readPart(page)).toEqual(["Add your Pokémon"]);

  await page.goto(`/app/plays/play/progress/story?id=${playId}`);
  expect(await readPart(page)).toEqual(["Progress views"]);

  for (const [address, titles] of [
    ["/app/plans", ["New Plan"]],
    ["/app/planner?vg=swsh", ["Your six", "Team check"]],
    ["/app/codex/pokemon", ["Pokémon"]],
    ["/app/codex/pokemon/eevee", ["Choose a game"]],
    ["/app/codex/games", ["Games"]],
    ["/app/collection", ["Collection"]],
    ["/app/statistics", ["Statistics"]],
    ["/app/library", ["Library"]],
    ["/app/settings", ["Your data"]],
  ] as const) {
    await page.goto(address);
    expect(await readPart(page), address).toEqual(titles);
  }

  /* Seen once: a place already shown stays quiet. */
  await page.goto("/app/library");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(card(page)).toHaveCount(0);
});

test("Skip tour ends it, and Settings starts it again @phone", async ({
  page,
}) => {
  await takeTheTour(page);
  await card(page)
    .getByRole("button", { name: "Skip tour" })
    .click({ timeout: 30_000 });
  await expect(card(page)).toHaveCount(0);

  await page.goto("/app/codex/games");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(card(page)).toHaveCount(0);

  await page.goto("/app/settings?section=about");
  await page.getByRole("button", { name: "Take the tour" }).click();
  await expect(card(page)).toBeVisible({ timeout: 30_000 });
});

test("Not now is not asked again", async ({ page }) => {
  await page.goto("/app");
  await page
    .getByRole("dialog", { name: "Take the tour?" })
    .getByRole("button", { name: "Not now" })
    .click({ timeout: 30_000 });
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the question waits until New Play is closed @phone", async ({ page }) => {
  await page.goto("/app?new=1");

  const newPlay = page.getByRole("dialog", { name: "New Play" });
  const offer = page.getByRole("dialog", { name: "Take the tour?" });

  await expect(newPlay).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  await expect(offer).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(offer).toBeVisible();
});
