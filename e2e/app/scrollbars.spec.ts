import { expect, test, type Page } from "../support/test";

import { forTheAnswer } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";
import { classicScrollbars, measurePageEdges } from "../support/scrollbars";

/*
 * On Windows (and a Mac with a mouse) a scrollbar is always shown and takes
 * room beside the page, which a Mac's trackpad never shows. These tests open
 * Chrome that way, at a desktop, a tablet and a phone's width (a narrow
 * window), and hold the page to it: the room is kept on every page so
 * nothing moves between a short page and a long one, nothing runs under the
 * bar, and the strip it sits in is never red.
 */
test.use({ launchOptions: classicScrollbars });

const sizes = [
  { height: 900, width: 1440 },
  { height: 1180, width: 820 },
  { height: 844, width: 390 },
] as const;

/* A short page, long ones, the site's and the log in page. */
const pages = [
  "/",
  "/app",
  "/app/plays",
  "/app/codex/pokemon",
  "/app/codex/pokemon/pikachu",
  "/app/collection",
  "/app/settings",
  "/privacy",
  "/login",
] as const;

const openPage = async (page: Page, path: string) => {
  await page.goto(path, { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible(
    forTheAnswer,
  );
};

test.describe("Scrollbars that take room", () => {
  test("every page keeps the room, ends at the bar and is never red under it", async ({
    page,
  }) => {
    test.setTimeout(240_000);

    for (const size of sizes) {
      await page.setViewportSize(size);
      const widths = new Set<number>();

      for (const path of pages) {
        await test.step(`${path} at ${size.width}px`, async () => {
          await openPage(page, path);
          const top = await measurePageEdges(page);

          /* Chrome really draws the bar here, or the test proves nothing. */
          expect(top.scrollbarRoom, "the scrollbar takes room").toBeGreaterThan(
            0,
          );
          widths.add(top.pageWidth);
          expect
            .soft(top.overruns, `${path} stays inside the page`)
            .toEqual([]);
          expect
            .soft(top.rootColour, `${path}: the bar's room at the top`)
            .toBe(top.trackColour);
          expect(top.trackColour).not.toBe(top.barColour);

          /* Past the middle, where the root used to turn from red to the wall. */
          await page.evaluate(() =>
            window.scrollTo(0, document.documentElement.scrollHeight),
          );
          const bottom = await measurePageEdges(page);

          expect
            .soft(bottom.rootColour, `${path}: the bar's room at the bottom`)
            .toBe(bottom.trackColour);
        });
      }

      /* A short page keeps the same room as a long one: nothing moves. */
      expect([...widths], `one page width at ${size.width}px`).toHaveLength(1);
    }
  });

  test("a Play's pages and its phone bar end at the bar too", async ({
    page,
  }) => {
    test.setTimeout(180_000);

    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Scrollbars"),
      partner: "Squirtle",
    });

    for (const size of sizes) {
      await page.setViewportSize(size);

      for (const view of ["", "/team", "/history"]) {
        const path = `/app/plays/play${view}?id=${playId}`;

        await test.step(`${path} at ${size.width}px`, async () => {
          await openPage(page, path);
          const edges = await measurePageEdges(page);

          expect(edges.scrollbarRoom).toBeGreaterThan(0);
          expect
            .soft(edges.overruns, `${path} stays inside the page`)
            .toEqual([]);
          expect.soft(edges.rootColour).toBe(edges.trackColour);
        });
      }
    }
  });

  test("a dialog holds the page still without moving it", async ({ page }) => {
    for (const size of [{ height: 640, width: 1366 }, sizes[2]]) {
      await page.setViewportSize(size);
      await openPage(page, "/app");
      const before = await measurePageEdges(page);

      await page.goto("/app?new=1", { waitUntil: "networkidle" });
      const dialog = page.getByRole("dialog", { name: "New Play" });

      await expect(dialog).toBeVisible(forTheAnswer);
      /* The room beside the page takes the scrim (it fades in with it). */
      await expect
        .poll(async () => (await measurePageEdges(page)).rootColour)
        .not.toBe(before.trackColour);
      const open = await measurePageEdges(page);

      /* The page stays where it was. */
      expect(open.pageWidth).toBe(before.pageWidth);
      expect(open.overruns).toEqual([]);
      expect(open.rootColour).not.toBe(open.barColour);

      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden(forTheAnswer);
      await expect
        .poll(async () => (await measurePageEdges(page)).rootColour)
        .toBe(open.trackColour);
    }
  });
});
