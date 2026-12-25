import { expect, test, type Page } from "../support/test";

import { newDevice } from "../support/accounts";
import { findAccessibilityProblems } from "../support/accessibility";
import { findOffCentreIcons } from "../support/icon-centres";
import { findSmallTaps } from "../support/taps";
import { forTheAnswer } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";

/*
 * Every page a trainer can reach, at desktop and phone size: each one has a
 * single main heading, throws no error and has no axe finding, every icon
 * beside words sits on their middle (within half a pixel), and on a phone
 * every control is a 44px tap. The other
 * browser tests check what a page does; this one makes sure no page is
 * left out of the accessibility checks, the quiet ones (Privacy, Reset
 * password, an empty Collection) included. A page's findings are listed
 * by its path, and every page is read before the test fails.
 */
const checkPages = async (page: Page, paths: readonly string[]) => {
  const errors: string[] = [];

  page.on("pageerror", (error) => errors.push(error.message));

  for (const path of paths) {
    await test.step(path, async () => {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible(
        forTheAnswer,
      );

      expect
        .soft(
          await page.getByRole("heading", { level: 1 }).count(),
          `${path} has one main heading`,
        )
        .toBe(1);
      expect
        .soft(await findAccessibilityProblems(page), `${path} on axe`)
        .toEqual([]);
      expect.soft(errors.splice(0), `${path} throws nothing`).toEqual([]);
      expect
        .soft(
          await findOffCentreIcons(page.locator("body")),
          `${path} icons on their words' middle`,
        )
        .toEqual([]);

      if ((page.viewportSize()?.width ?? 0) < 768) {
        expect
          .soft(await findSmallTaps(page), `${path} taps on a phone`)
          .toEqual([]);
      }
    });
  }
};

/* The app's own pages, without a Play and with one. */
const appPages = [
  "/app",
  "/app/plays",
  "/app/plans",
  "/app/planner?vg=rb",
  "/app/simulator?version=red",
  "/app/library",
  "/app/library?tab=tags",
  "/app/library?tab=rules",
  "/app/collection",
  "/app/statistics",
  "/app/you",
  "/app/settings",
] as const;

/* Shield: six Pokémon with their moves, four with nicknames. */
const sharedTeamPath =
  "/team#AfEg9QXyXY7Uukq0-Q4QauOAM6CxhhALiCdhBIIKCHhiQSUBeA_gXeEbAuIIKGahDwK2A0hmILkDCgxwJU2lyIFRhbG9uAyo3sLm6PIAAy03t7ayuQAAaW6sWBJh4QZOBEpvaEBqDHwItl9Qh6Qa6BDmwZ0JeDKQHcmNLhWQZOA8MwokQQQA";

/* A Play's views, after `/app/plays/play`. */
const playViews = [
  "",
  "/team",
  "/team/analysis",
  "/team/plan",
  "/progress",
  "/progress/story",
  "/progress/pokedex",
  "/progress/collectibles",
  "/history",
  "/settings",
] as const;

test.describe("Every page is accessible", () => {
  test.describe("on a device that has never opened Voydex", () => {
    test.use({ storageState: newDevice });

    test("the front page @phone", async ({ page }) => {
      await checkPages(page, ["/"]);
    });
  });

  test("the site, log in and system pages @phone", async ({ page }) => {
    await checkPages(page, [
      "/privacy",
      "/terms",
      "/login",
      "/forgot-password",
      "/reset-password",
      "/offline",
      /* A shared team of six with moves and nicknames, and a broken link. */
      sharedTeamPath,
      "/team#broken",
    ]);
  });

  test("the Codex @phone", async ({ page }) => {
    test.setTimeout(120_000);

    await checkPages(page, [
      "/app/codex",
      "/app/codex/pokemon",
      "/app/codex/pokemon/pikachu",
      "/app/codex/games",
      "/app/codex/games/rb",
      "/app/codex/games/rb/pokedexes/kanto",
    ]);
  });

  test("the app with nothing in it yet @phone", async ({ page }) => {
    test.setTimeout(180_000);

    await checkPages(page, appPages);
  });

  test("the app and a Play's views with a Play @phone", async ({ page }) => {
    test.setTimeout(240_000);

    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Every page"),
      partner: "Squirtle",
    });

    await checkPages(page, [
      ...appPages,
      ...playViews.map((view) => `/app/plays/play${view}?id=${playId}`),
    ]);
  });
});
