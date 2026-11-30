import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";

/*
 * An address nobody answers gets the same file everywhere, so the page
 * looks at where it is: the site's bar outside the app, the app's inside.
 */
test.describe("Not found", () => {
  test("outside the app it wears the site's bar and leads home", async ({
    page,
  }) => {
    await page.goto("/nothing-here");

    await expect(
      page.getByRole("heading", { level: 1, name: "This page wandered off" }),
    ).toBeVisible();
    await expect(
      page.getByRole("banner").getByRole("link", { name: "How it works" }),
    ).toBeVisible();
    await expect(
      page.getByRole("banner").getByRole("link", { name: "Plays" }),
    ).toHaveCount(0);
    await expectAccessible(page);
  });

  test("inside the app it wears the app's bar and leads back into the app", async ({
    page,
  }) => {
    await page.goto("/app/nothing-here");

    await expect(
      page.getByRole("heading", { level: 1, name: "This page wandered off" }),
    ).toBeVisible();

    const bar = page.getByRole("navigation", { name: "Main" });

    await expect(bar.getByRole("link", { name: "Plays" })).toBeVisible();
    await expect(
      page.getByRole("banner").getByRole("link", { name: "How it works" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("main").getByRole("link", { name: "Back home" }),
    ).toHaveAttribute("href", "/app");
    await expectAccessible(page);
  });
});
