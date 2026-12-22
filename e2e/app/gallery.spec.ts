import { expect, test, type Page } from "../support/test";

/*
 * The component gallery (`/gallery`), which only `next dev` draws: the built
 * app answers its address with Not found, so there these check just that.
 */
test.beforeEach(async ({ page, request }) => {
  const built = await request.get("/sw.js");

  await page.goto("/gallery");

  if (built.ok()) {
    await expect(
      page.getByRole("heading", { name: "Component gallery" }),
    ).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }

  test.skip(built.ok(), "Only the dev server draws the gallery.");

  await expect(
    page.getByRole("heading", { level: 1, name: "Component gallery" }),
  ).toBeVisible();
});

const piece = (page: Page, job: string) =>
  page.getByRole("article", { exact: true, name: job });

test("jumps to a family and marks the one you're reading", async ({ page }) => {
  const families = page.getByRole("navigation", { name: "Families" });

  await expect(families.getByRole("link")).toHaveCount(14);

  const fields = families.getByRole("link", { name: "Fields and selects" });
  await fields.focus();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/#fields$/);
  await expect(
    page.getByRole("heading", { level: 2, name: "Fields and selects" }),
  ).toBeInViewport();
  await expect(fields).toHaveAttribute("aria-current", "location");
});

test("says which of two alike pieces to pick, and goes to it", async ({
  page,
}) => {
  const rows = page.getByRole("region", { name: "Rows, lists and toolbars" });
  const pick = rows.getByRole("link", {
    name: "A control or two with no toolbar FilterBarControls",
  });
  await pick.focus();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/#filter-bar-controls$/);
  await expect(
    piece(page, "The controls inside a filter bar"),
  ).toBeInViewport();
});

test("keeps the parts no screen uses folded", async ({ page }) => {
  const overlays = page.getByRole("region", { name: "Overlays" });
  const part = piece(page, "The sheet primitive");

  await expect(part).toHaveCount(0);

  await overlays.getByRole("button", { name: /^Inside parts/ }).focus();
  await page.keyboard.press("Enter");
  await expect(part).toBeVisible();
});

test("shows a piece's job, name, options and looks, also in a phone's window", async ({
  page,
}) => {
  const entry = piece(page, "One of a few");
  await entry.scrollIntoViewIfNeeded();

  await expect(entry).toContainText("SegmentedControl");
  await expect(entry.getByText("On a phone", { exact: true })).toBeVisible();
  await expect(
    entry.getByRole("group", { name: "Desktop" }).getByRole("figure").first(),
  ).toBeVisible();

  const frame = entry.locator("iframe");
  await expect(frame).toHaveAccessibleName("SegmentedControl on a phone");
  const phone = frame.contentFrame();
  await expect(phone.getByRole("figure").first()).toBeVisible();
  expect(await phone.locator("html").evaluate(() => window.innerWidth)).toBe(
    390,
  );
  /* As tall as its looks, so nothing scrolls inside. */
  await expect
    .poll(() =>
      phone
        .locator("html")
        .evaluate((root) => root.scrollHeight - window.innerHeight),
    )
    .toBeLessThanOrEqual(0);
});

test("opens a sheet inside the phone's window alone", async ({ page }) => {
  const entry = piece(page, "A side or bottom sheet");
  await entry.scrollIntoViewIfNeeded();
  const phone = entry.locator("iframe").contentFrame();

  /* The window is drawn before it answers a press. */
  await expect(async () => {
    await phone
      .getByRole("button", { name: "Open a sheet" })
      .click({ timeout: 1000 });
    await expect(phone.getByRole("dialog")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(phone.getByRole("dialog")).toHaveCount(0);
});

test("opens phone windows only as their piece comes near", async ({ page }) => {
  const opened = page.locator("iframe[src]");

  await expect(opened).not.toHaveCount(0);
  expect(await opened.count()).toBeLessThan(6);
});

test("says which pieces have no sample", async ({ page }) => {
  await expect(
    piece(page, "Lay a form's fields out").getByText("No sample yet"),
  ).toBeVisible();
});

test("draws each piece once on a phone, with no sideways scroll @phone", async ({
  page,
}) => {
  await page.setViewportSize({ height: 844, width: 390 });
  await expect(
    piece(page, "The page's main action").getByRole("figure").first(),
  ).toBeVisible();
  await expect(page.locator("iframe:visible")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
});
