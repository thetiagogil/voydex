import { expect, test } from "../support/test";

/*
 * The one hover rule (docs/app/design-system.md, #35): on white the hover
 * fill is the pale blue, on a pale ground (a switch's grey track) a control
 * with no fill of its own turns white and takes the thin outline.
 */
const PALE_BLUE = "rgb(224, 232, 245)";
const WHITE = "rgb(255, 255, 255)";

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
  await expect.poll(() => fillOf(none)).toBe(WHITE);
  await expect.poll(() => ringOf(none)).toContain("inset");

  await page.goto("/app/settings?section=data", { waitUntil: "networkidle" });

  /* A white button on a white card keeps the pale blue, and no extra outline. */
  const exportButton = page
    .getByRole("region", { name: "Your data" })
    .getByRole("button", { name: "Export" });

  await exportButton.hover();
  await expect.poll(() => fillOf(exportButton)).toBe(PALE_BLUE);
  await expect.poll(() => ringOf(exportButton)).not.toContain("inset");
});
