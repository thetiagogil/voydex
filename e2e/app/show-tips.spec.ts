import { expect, test, type Page } from "../support/test";

import { startPlay, uniquePlayName } from "../support/plays";

/*
 * "Show tips" (#434) dims the page and lights everything with a tip. The
 * Codex page of one Pokémon has some, and needs no Play.
 */
const path = "/app/codex/pokemon/pikachu";

const lights = (page: Page) => page.locator("[data-show-tips]");
const marks = (page: Page) => page.locator("[data-tip-mark]");
const openTip = (page: Page) =>
  page.locator('[data-slot="tooltip-content"], [data-slot="popover-content"]');

test("? lights what has a tip, a lit thing still opens it, and Done ends it", async ({
  page,
}) => {
  await page.goto(path, { waitUntil: "networkidle" });
  /* The page is drawn (and the trainer step passed) before a key is pressed. */
  await expect(
    page.getByRole("heading", { level: 1, name: "Pikachu" }),
  ).toBeVisible();
  await expect(lights(page)).toHaveCount(0);

  await page.keyboard.press("?");

  await expect.poll(() => marks(page).count()).toBeGreaterThan(0);
  await expect(page.getByText("Hover what is lit to read more")).toBeVisible();

  /* The dim takes no pointer, so the tip under a ring opens as usual. */
  const first = (await marks(page).first().boundingBox())!;
  await page.mouse.move(first.x + first.width / 2, first.y + first.height / 2, {
    steps: 4,
  });
  await expect(openTip(page)).toBeVisible();

  /* The first Escape closes the tip, and the lights stay. */
  await page.keyboard.press("Escape");
  await expect(openTip(page)).toHaveCount(0);
  await expect(lights(page)).toHaveCount(1);

  await page.getByRole("button", { name: "Done" }).click();
  await expect(lights(page)).toHaveCount(0);
  await expect(page.getByText("Showing tips")).toHaveCount(0);

  /* The account menu switches it on too, and Escape off. */
  await page.getByRole("button", { name: "You", exact: true }).click();
  await page.getByRole("menuitem", { name: /^Show tips/ }).click();
  await expect(lights(page)).toHaveCount(1);
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page.getByText("Showing tips")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(lights(page)).toHaveCount(0);
});

test("@phone You switches it on, and it stays on from page to page", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Phones only");

  await page.goto("/app/you", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^Show tips/ }).click();
  await expect(page.getByText("Nothing lit here")).toBeVisible();

  await page.getByRole("link", { name: /^Library/ }).click();
  await expect(page).toHaveURL(/\/library$/);
  await expect(lights(page)).toHaveCount(1);

  await page.getByRole("button", { name: "Done" }).click();
  await expect(lights(page)).toHaveCount(0);
});

test("@phone a lit thing opens its tip on a tap", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Phones only");

  const playId = await startPlay(page, {
    game: "Pokémon Red, 1996",
    name: uniquePlayName("Show tips"),
    partner: "Squirtle",
  });
  await page.goto(`/app/plays/play/team/analysis?id=${playId}`, {
    waitUntil: "networkidle",
  });
  await expect(page.getByRole("button", { name: /Team health/ })).toBeVisible();
  await page.keyboard.press("?");
  await expect.poll(() => marks(page).count()).toBeGreaterThan(0);

  const first = (await marks(page).first().boundingBox())!;
  await page.touchscreen.tap(
    first.x + first.width / 2,
    first.y + first.height / 2,
  );
  await expect(openTip(page)).toBeVisible();
  await expect(lights(page)).toHaveCount(1);
});
