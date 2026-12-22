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

/* A piece's card on its family's wall. */
const card = (page: Page, name: string) =>
  page.getByRole("link", { exact: true, name });

const sidewaysScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test("shows one family at a time", async ({ page }) => {
  const families = page.getByRole("navigation", { name: "Families" });

  await expect(families.getByRole("link")).toHaveCount(14);
  await expect(
    page.getByRole("heading", { level: 2, name: "Actions and links" }),
  ).toBeVisible();

  const fields = families.getByRole("link", { name: "Fields and selects" });
  await fields.focus();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/family=fields$/);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    "Fields and selects",
  );
  await expect(fields).toHaveAttribute("aria-current", "location");
});

test("shows a family's pieces a level at a time", async ({ page }) => {
  await page.goto("/gallery?family=overlays");
  await expect(card(page, "A side or bottom sheet OverlaySheet")).toBeVisible();

  const inside = page
    .getByRole("navigation", { name: "Which pieces" })
    .getByRole("link", { name: /^Inside parts/ });
  await inside.focus();
  await page.keyboard.press("Enter");

  await expect(card(page, "The sheet primitive Sheet")).toBeVisible();
  await expect(card(page, "A side or bottom sheet OverlaySheet")).toHaveCount(
    0,
  );
});

test("opens a piece from its card, and goes back to its level", async ({
  page,
}) => {
  await page.goto("/gallery?family=choices");
  await card(page, "One of a few SegmentedControl").focus();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/piece=segmented-control$/);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    "One of a few",
  );
  await expect(page.getByRole("figure")).toHaveCount(1);

  const options = page.getByRole("button", { name: "Options" });
  await expect(options).toHaveAttribute("aria-expanded", "false");
  await options.click();
  await expect(options).toHaveAttribute("aria-expanded", "true");

  await page.getByRole("link", { name: "Option pickers" }).last().click();
  await expect(page).toHaveURL(/family=choices$/);
});

test("switches a piece's look, on a desktop and in a phone's window", async ({
  page,
}) => {
  await page.goto("/gallery?piece=segmented-control");
  await expect(page.getByRole("figure")).toContainText("Under a page's title");

  await page
    .getByRole("group", { name: "Look" })
    .getByText("pills, soft", { exact: true })
    .click();
  await expect(page.getByRole("figure")).toContainText("A filter");

  await page
    .getByRole("group", { name: "Screen" })
    .getByText("Phone", { exact: true })
    .click();
  const frame = page.locator("iframe");
  await expect(frame).toHaveAccessibleName("SegmentedControl on a phone");
  const phone = frame.contentFrame();
  await expect(phone.getByRole("figure")).toContainText("A filter");
  expect(await phone.locator("html").evaluate(() => window.innerWidth)).toBe(
    390,
  );
  /* As tall as its look, so nothing scrolls inside. */
  await expect
    .poll(() =>
      phone
        .locator("html")
        .evaluate((root) => root.scrollHeight - window.innerHeight),
    )
    .toBeLessThanOrEqual(0);
});

test("opens a sheet inside the phone's window alone", async ({ page }) => {
  await page.goto("/gallery?piece=overlay-sheet");
  await page
    .getByRole("group", { name: "Screen" })
    .getByText("Phone", { exact: true })
    .click();
  const phone = page.locator("iframe").contentFrame();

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

test("draws a bar in a phone window of its own", async ({ page }) => {
  await page.goto("/gallery?piece=bottom-tab-bar");

  const phone = page.frameLocator("iframe");

  await expect(phone.getByRole("navigation").first()).toBeVisible();
  await expect(page.locator("[role=group][aria-label=Screen]")).toHaveCount(0);
});

test("fits every picture in its card", async ({ page }) => {
  for (const family of ["surfaces", "labels", "rows"]) {
    await page.goto(`/gallery?family=${family}`);
    const pictures = page.locator("[data-slot=gallery-card] > [inert]");

    await expect(pictures.first()).toBeVisible();
    await expect
      .poll(() =>
        pictures.evaluateAll((all) =>
          Math.max(
            ...all.map(
              (picture) => picture.scrollHeight - picture.clientHeight,
            ),
          ),
        ),
      )
      .toBeLessThanOrEqual(1);
  }
});

test("keeps a picture as big as its card allows, with less motion too", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/gallery?family=pokemon-and-games");
  const pokemonCard = page
    .locator("[data-slot=gallery-card]")
    .filter({ hasText: "A Pokémon you look up" })
    .locator(".plain-card")
    .first();

  /* 128px wide on a page, so more than half of that here. */
  await expect
    .poll(async () => (await pokemonCard.boundingBox())?.width ?? 0)
    .toBeGreaterThan(70);
});

test("picks a family and a piece on a phone, with no sideways scroll @phone", async ({
  page,
}) => {
  await page.setViewportSize({ height: 844, width: 390 });
  await page.getByRole("combobox", { name: "Family" }).click();
  await page.getByRole("option", { name: "Option pickers" }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    "Option pickers",
  );
  expect(await sidewaysScroll(page)).toBeLessThanOrEqual(0);

  await card(page, "One of a few SegmentedControl").click();
  await expect(page.getByRole("figure")).toBeVisible();
  /* The phone is that window already. */
  await expect(page.getByRole("group", { name: "Screen" })).toBeHidden();
  expect(await sidewaysScroll(page)).toBeLessThanOrEqual(0);
});

test("keeps a confirm open while it works, and says why it failed @phone", async ({
  page,
}) => {
  await page.goto("/gallery?piece=confirm-dialog");
  await page
    .getByRole("group", { name: "Look" })
    .getByText("When it fails", { exact: true })
    .click();
  const trigger = page.getByRole("button", { exact: true, name: "Delete tag" });
  await trigger.click();
  const confirm = page.getByRole("alertdialog", { name: "Delete Nuzlocke?" });
  await confirm.getByRole("button", { name: "Delete tag" }).click();

  /* No way out until it has answered. */
  await expect(confirm.getByRole("button", { name: "Keep it" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(confirm.getByRole("alert")).toHaveText(
    "That didn't work. Try again.",
  );

  /* Asked again, it starts clean. */
  await page.keyboard.press("Escape");
  await expect(confirm).toBeHidden();
  await trigger.click();
  await expect(confirm).toBeVisible();
  await expect(confirm.getByRole("alert")).toHaveCount(0);
});

test("keeps a confirm's words in its middle on a phone @phone", async ({
  page,
}) => {
  await page.setViewportSize({ height: 844, width: 390 });
  await page.goto("/gallery?piece=confirm-dialog");
  await page.getByRole("button", { exact: true, name: "Delete Play" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Delete this Play?" });

  /* The X in the corner never pushes them to one side. */
  await expect
    .poll(() =>
      confirm.evaluate((dialog) => {
        const middle = (box: DOMRect) => box.left + box.width / 2;
        const words = document.createRange();

        return [...dialog.querySelectorAll("h2, p, button:not(.absolute)")].map(
          (part) => {
            words.selectNodeContents(part);
            return Math.abs(
              middle(words.getBoundingClientRect()) -
                middle(dialog.getBoundingClientRect()),
            );
          },
        );
      }),
    )
    .toEqual(Array(4).fill(expect.closeTo(0, 0)));
});
