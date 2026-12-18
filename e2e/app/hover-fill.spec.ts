import { expect, test } from "../support/test";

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
