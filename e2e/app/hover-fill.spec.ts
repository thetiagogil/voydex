import { expect, test } from "../support/test";

import { startPlay, uniquePlayName } from "../support/plays";

/*
 * The one hover rule (docs/app/design-system.md, #35): on white the hover
 * fill is the pale blue, on a pale ground (a switch's grey track) the same
 * fill a step deeper, and never an outline.
 */
const PALE_BLUE = "rgb(224, 232, 245)";
const DEEP_BLUE = "rgb(208, 220, 240)";

const fillOf = (locator: import("@playwright/test").Locator) =>
  locator.evaluate((element) => getComputedStyle(element).backgroundColor);

const ringOf = (locator: import("@playwright/test").Locator) =>
  locator.evaluate((element) => getComputedStyle(element).boxShadow);

test("a hover reads clearly on white and on a pale ground", async ({
  page,
}) => {
  await page.goto("/app/settings?section=look", { waitUntil: "networkidle" });

  /* Full is the pick, so None rests bare in the grey track. */
  const none = page
    .getByRole("region", { name: "Look and feel" })
    .getByRole("button", { name: "None", exact: true });

  await none.hover();
  await expect.poll(() => fillOf(none)).toBe(DEEP_BLUE);
  await expect.poll(() => ringOf(none)).not.toContain("inset");

  await page.goto("/app/settings?section=data", { waitUntil: "networkidle" });

  /* A white button on a white card keeps the pale blue. */
  const exportButton = page
    .getByRole("region", { name: "Your data" })
    .getByRole("button", { name: "Export" });

  await exportButton.hover();
  await expect.poll(() => fillOf(exportButton)).toBe(PALE_BLUE);
  await expect.poll(() => ringOf(exportButton)).not.toContain("inset");
});

test("a card rises under the pointer, and keeps still on Motion None", async ({
  page,
}) => {
  await startPlay(page, {
    game: "Pokémon Red, 1996",
    name: uniquePlayName("Still run"),
    partner: "Squirtle",
  });

  /* A Play's card, a Pokémon to look up, and one to pick for a Plan. */
  const places = [
    ["/app/plays", '[data-slot="card"]:has(a[href*="/app/plays/play"])'],
    ["/app/codex/pokemon", ".plain-card"],
    ["/app/planner?vg=rb", ".plain-card"],
  ] as const;

  /* How far each place's first card goes up when the pointer is on it. */
  const measureRises = async () => {
    const rises: number[] = [];

    for (const [path, selector] of places) {
      await page.goto(path, { waitUntil: "networkidle" });
      const card = page.locator("main").locator(selector).first();
      const topOf = () =>
        card.evaluate((element) => element.getBoundingClientRect().top);

      await card.scrollIntoViewIfNeeded();
      await page.mouse.move(0, 0);
      const rest = await topOf();

      await card.hover();
      /* Longer than the rise itself (150ms). */
      await page.waitForTimeout(400);
      rises.push(Math.round((rest - (await topOf())) * 10) / 10);
    }

    return rises;
  };

  expect(await measureRises()).toEqual([2, 3, 3]);

  await page.goto("/app/settings?section=look", { waitUntil: "networkidle" });
  const look = page.getByRole("region", { name: "Look and feel" });

  await look.getByRole("button", { name: "None", exact: true }).click();
  await look.getByRole("button", { name: "Save" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "none");

  expect(await measureRises()).toEqual([0, 0, 0]);
});
