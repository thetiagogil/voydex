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

const hasSidePanel = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;

const takeTheTour = async (page: Page) => {
  await page.goto("/app");
  await page
    .getByRole("dialog", { name: "Take the tour?" })
    .getByRole("button", { name: "Take the tour" })
    .click({ timeout: 30_000 });
};

/* One game's file, held so the downloads can't end before their note is read. */
const holdDownloads = async (page: Page) => {
  const file = "**/game-data/swsh-learnsets.*.json.gz";
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));

  await page.route(file, async (route) => {
    await released;
    await route.continue();
  });

  return release;
};

/* The whole tour, place by place, at the size the test runs at. */
const walkTheTour = async (page: Page) => {
  const releaseDownloads = await holdDownloads(page);

  await takeTheTour(page);

  await expect(card(page)).toBeVisible({ timeout: 30_000 });
  await expectAccessible(page);

  expect(await readPart(page)).toEqual(
    isPhone(page)
      ? ["Plays", "Planner", "Codex", "You"]
      : ["Plays", "Planner", "Codex", "Collection", "You"],
  );

  /* The games are still downloading on a new device: its ring is explained. */
  expect(await readPart(page)).toEqual(["Getting ready for offline"]);
  releaseDownloads();

  const playId = await startPlay(page, {
    game: "Pokémon Scarlet, 2022",
    name: uniquePlayName("Tour"),
    partner: "Sprigatito",
  });
  const play = (view: string) => `/app/plays/play${view}?id=${playId}`;

  expect(await readPart(page)).toEqual([
    "Overview",
    "Team",
    "Progress",
    "History",
    /* A phone's red + is Record. A computer has no bar button for it. */
    ...(isPhone(page) ? ["Record"] : []),
  ]);
  expect(await readPart(page)).toEqual([
    "This Play",
    "Next objective",
    "Stamp card",
  ]);

  await page.goto(play("/progress/story"));
  expect(await readPart(page)).toEqual(["Progress views"]);

  for (const [address, titles] of [
    [
      play("/progress/story"),
      [
        "Your next step",
        "Places on the way",
        /* The step opens beside the list from 1024 wide, with its Record. */
        ...(hasSidePanel(page) ? ["Record"] : []),
        /* The starter you chose is behind you, rolled up over the list. */
        "What you've recorded",
        ...(isPhone(page) ? ["Story options"] : []),
      ],
    ],
    [play("/progress/pokedex"), ["Mark a Pokémon", "Search and filter"]],
    [play("/progress/collectibles"), ["Collectibles", "Tick what you find"]],
    [
      play("/team"),
      [
        "Add your Pokémon",
        "Open a Pokémon",
        "More about your team",
        "Share it",
      ],
    ],
    [play("/team/plan"), ["Follow a Plan"]],
    [
      play("/team/analysis"),
      ["Team health", "Defensive matchups", "Move coverage"],
    ],
    [
      play("/history"),
      [
        "Moments",
        ...(isPhone(page) ? [] : ["Add a note"]),
        "Search and filter",
      ],
    ],
    [play("/settings"), ["Play settings"]],
    ["/app/plans", ["New Plan"]],
    [
      "/app/planner?vg=swsh",
      [
        "The game",
        "Pick a Pokémon",
        "Search and filter",
        "Your six",
        "Random team",
        "Team check",
        "Save",
      ],
    ],
    ["/app/codex/pokemon", ["Pokémon", "Search and filter"]],
    ["/app/codex/pokemon/eevee", ["Choose a game", "This Pokémon"]],
    ["/app/codex/games", ["Games"]],
    [
      "/app/codex/games/swsh",
      [
        "This game's Pokédex",
        "Versions",
        "The big battles",
        "Version exclusives",
      ],
    ],
    [
      "/app/codex/games/swsh/pokedexes/galar",
      ["Open a Pokémon", "Other Pokédexes", "Search and filter"],
    ],
    ["/app/collection", ["Collection", "Open a Pokémon"]],
    ["/app/statistics", ["Statistics"]],
    ["/app/library", ["Library", "Make your own"]],
    ["/app/settings", ["Your trainer", "New Plays", "Your data", "This tour"]],
  ] as const) {
    await page.goto(address);
    expect(await readPart(page), address).toEqual(titles);
  }

  /* Seen once: a place already shown stays quiet. */
  await page.goto("/app/library");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(card(page)).toHaveCount(0);
};

test("the tour shows each place's part the first time there @phone", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await walkTheTour(page);
});

test.describe("on a tablet", () => {
  /* The narrowest screen with the computer's bar. */
  test.use({ hasTouch: true, viewport: { width: 768, height: 1024 } });

  test("the tour shows each place's part the first time there", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await walkTheTour(page);
  });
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
