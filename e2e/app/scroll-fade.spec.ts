import { expect, test, type Locator, type Page } from "../support/test";

import { forTheAnswer } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";
import { openAllChapters, pickStoryList } from "../support/story";
import { findUnfadedScrollers } from "../support/sideways";

/*
 * A row that scrolls sideways fades its cut end so it reads as going on
 * (#475): each end only while there is more that way, a mask so it melts
 * into what is behind, a focused item scrolled clear of it, and no
 * animation when motion is off (`useScrollFade`, `scroll-fade`).
 */

/* The width of a faded end (`--scroll-fade-size`). */
const fadeSize = 48;

/* The Codex entry's docked index of sections, once the band scrolls away. */
const openSectionBar = async (page: Page, width: number) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/app/codex/pokemon/pikachu", { waitUntil: "networkidle" });
  /* Once the app is open (past the trainer step on a new device). */
  await expect(
    page.getByRole("heading", { level: 1, name: "Pikachu" }),
  ).toBeVisible(forTheAnswer);
  await page.evaluate(() => window.scrollTo(0, 1500));
  const nav = page.getByRole("navigation", { name: "Pikachu: sections" });

  await expect(nav.getByRole("link").first()).toBeVisible();
  /* Once the bar has slid down into place. */
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter(
          (animation) => animation.effect?.getTiming().iterations !== Infinity,
        )
        .map((animation) => animation.finished),
    ),
  );

  return nav.locator("[data-slot=scroll-row]");
};

/* Which ends fade, and the width of each fade in the drawn mask. */
const readFade = (row: Locator) =>
  row.evaluate((element) => {
    const style = getComputedStyle(element);

    return {
      end: element.hasAttribute("data-fade-end"),
      endSize: style.getPropertyValue("--scroll-fade-end"),
      mask: style.maskImage,
      start: element.hasAttribute("data-fade-start"),
      startSize: style.getPropertyValue("--scroll-fade-start"),
    };
  });

/* How far an item sits inside each end of its row, in pixels. */
const insetInRow = async (row: Locator, item: Locator) =>
  item.evaluate(
    (element, rowElement) => {
      const rowBox = rowElement!.getBoundingClientRect();
      const box = element.getBoundingClientRect();

      return {
        end: Math.round(rowBox.right - box.right),
        start: Math.round(box.left - rowBox.left),
      };
    },
    await row.elementHandle(),
  );

test.describe("Rows that scroll sideways", () => {
  test("fade only toward the side with more, as a mask that ends when it fits", async ({
    page,
  }) => {
    const row = await openSectionBar(page, 900);

    await expect(row).toHaveAttribute("data-fade-end", "");
    await expect(row).not.toHaveAttribute("data-fade-start", "");
    /* Drawn as a mask, never a colour laid over the row. */
    expect(await readFade(row)).toMatchObject({
      endSize: `${fadeSize}px`,
      mask: expect.stringContaining("linear-gradient"),
      startSize: "0px",
    });

    await row.evaluate((element) => {
      element.scrollLeft = element.scrollWidth;
    });
    await expect(row).toHaveAttribute("data-fade-start", "");
    await expect(row).not.toHaveAttribute("data-fade-end", "");

    await row.evaluate((element) => {
      element.scrollLeft = 40;
    });
    await expect(row).toHaveAttribute("data-fade-start", "");
    await expect(row).toHaveAttribute("data-fade-end", "");

    /* Wide enough for every section: nothing fades. */
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(row).not.toHaveAttribute("data-fade-start", "");
    await expect(row).not.toHaveAttribute("data-fade-end", "");
    await expect
      .poll(async () => {
        const { endSize, startSize } = await readFade(row);

        return [startSize, endSize];
      })
      .toEqual(["0px", "0px"]);
  });

  test("open on the first section with every one in reach", async ({
    page,
  }) => {
    /*
     * A row pushed to the right used to overflow at its start, where it
     * can't scroll, so the first sections sat out of reach at 768 to 1024.
     */
    for (const width of [768, 900, 1024]) {
      const row = await openSectionBar(page, width);
      const first = row.getByRole("link").first();

      expect(
        (await insetInRow(row, first)).start,
        `first section at ${width}`,
      ).toBeGreaterThanOrEqual(0);
    }
  });

  test("scroll a focused item clear of the fade", async ({ page }) => {
    const row = await openSectionBar(page, 900);
    const links = row.getByRole("link");
    const count = await links.count();

    await links.first().focus();

    /* Tab along the row, each focus clear of a fade still drawn. */
    for (let index = 1; index < count; index += 1) {
      await page.keyboard.press("Tab");
      const link = links.nth(index);

      await expect(link).toBeFocused();
      await expect
        .poll(
          async () => {
            const inset = await insetInRow(row, link);
            const fade = await readFade(row);

            return (
              (!fade.start || inset.start >= fadeSize) &&
              (!fade.end || inset.end >= fadeSize)
            );
          },
          `${await link.textContent()} clear of the fades`,
        )
        .toBe(true);
    }

    await expect(row).not.toHaveAttribute("data-fade-end", "");
  });

  test("let a click land on an item half under the fade", async ({ page }) => {
    const row = await openSectionBar(page, 900);
    /* The first link the end fade covers part of. */
    const index = await row.evaluate((element, size) => {
      const edge = element.getBoundingClientRect().right - size;

      return [...element.querySelectorAll("a")].findIndex(
        (link) => link.getBoundingClientRect().right > edge,
      );
    }, fadeSize);
    const link = row.getByRole("link").nth(index);
    const href = await link.getAttribute("href");
    const box = (await link.boundingBox())!;
    const edge = (await row.boundingBox())!;
    const scrolled = await row.evaluate((element) => element.scrollLeft);

    /*
     * Pressed where the fade starts, the row stays put under the pointer
     * until the release, so the click lands on the link.
     */
    await page.mouse.move(
      Math.min(box.x + 12, edge.x + edge.width - 20),
      box.y + box.height / 2,
    );
    await page.mouse.down();
    await expect(link).toBeFocused();
    await page.waitForTimeout(300);
    expect(await row.evaluate((element) => element.scrollLeft)).toBe(scrolled);
    await page.mouse.up();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });

  test("show at once on load and as the row fills, never fading in", async ({
    page,
  }) => {
    /*
     * The fade's width when a row is first marked: the whole fade at once,
     * not the start of a fade-in.
     */
    await page.addInitScript(() => {
      const seen: string[] = [];

      Object.assign(window, { firstFades: seen });
      new MutationObserver((records) => {
        for (const record of records) {
          const row = record.target as HTMLElement;

          if (row.hasAttribute("data-fade-end") && record.oldValue === null) {
            seen.push(
              getComputedStyle(row).getPropertyValue("--scroll-fade-end"),
            );
          }
        }
      }).observe(document, {
        attributeFilter: ["data-fade-end"],
        attributeOldValue: true,
        subtree: true,
      });
    });
    const row = await openSectionBar(page, 900);

    await expect(row).toHaveAttribute("data-fade-end", "");
    await expect(row).not.toHaveAttribute("data-fade-ready", "");
    const firstFades = await page.evaluate(
      () => (window as unknown as { firstFades: string[] }).firstFades,
    );

    expect(firstFades.length).toBeGreaterThan(0);
    expect(new Set(firstFades)).toEqual(new Set([`${fadeSize}px`]));
  });

  test("come and go at once when motion is off", async ({ page }) => {
    const duration = async (row: Locator) =>
      row.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).transitionDuration),
      );

    const row = await openSectionBar(page, 900);

    /* A scroll animates the fade. */
    await row.evaluate((element) => {
      element.scrollLeft = 40;
    });
    await expect(row).toHaveAttribute("data-fade-ready", "");
    expect(await duration(row)).toBe(0.15);

    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await duration(row)).toBeLessThan(0.001);

    /* Motion None in Settings stills it too. */
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.evaluate(() => {
      document.documentElement.dataset.motion = "none";
    });
    expect(await duration(row)).toBeLessThan(0.001);
  });

  test("fade on New Plan's game picker and its generation marks @phone", async ({
    page,
  }) => {
    /* New Plan keeps the cover shelf on a phone (New Play has a list there). */
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/app/plans", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "New Plan" }).first().click();
    const dialog = page.getByRole("dialog", { name: "New Plan" });
    const covers = dialog.getByRole("listbox", { name: "Games" });
    const marks = dialog
      .getByRole("group", { name: "Jump to a generation" })
      .locator("..");

    /* It opens on the newest game: more only toward the older ones. */
    await expect(covers).toHaveAttribute("data-fade-start", "");
    await expect(covers).not.toHaveAttribute("data-fade-end", "");
    await expect(marks).toHaveAttribute("data-fade-start", "");

    await dialog.getByRole("button", { name: "I", exact: true }).click();
    await expect(covers).not.toHaveAttribute("data-fade-start", "");
    await expect(covers).toHaveAttribute("data-fade-end", "");
    await expect(marks).not.toHaveAttribute("data-fade-start", "");
    await expect(marks).toHaveAttribute("data-fade-end", "");
  });

  test("never end in a hard cut, from a phone to a computer", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const playId = await startPlay(page, {
      game: "Pokémon Scarlet, 2022",
      name: uniquePlayName("Fading rows"),
      partner: null,
    });
    const paths = [
      "/app/codex/pokemon/pikachu",
      `/app/plays/play/progress/story?id=${playId}`,
      `/app/plays/play/progress/collectibles?id=${playId}`,
      `/app/plays/play/progress/pokedex?id=${playId}`,
      "/app?new=1",
    ];

    for (const width of [360, 768, 1024]) {
      await page.setViewportSize({ width, height: 900 });

      for (const path of paths) {
        await page.goto(path, { waitUntil: "networkidle" });
        /* The Codex entry's index only shows once its band scrolls away. */
        await page.evaluate(() => window.scrollTo(0, 1500));
        expect
          .soft(await findUnfadedScrollers(page), `${path} at ${width}`)
          .toEqual([]);
      }
    }
  });

  test("drop the fade while the row itself has the keyboard, so its ring shows whole @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const playId = await startPlay(page, {
      game: "Pokémon Scarlet, 2022",
      name: uniquePlayName("Stamp row"),
      partner: null,
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const stamps = page.getByRole("list", { name: "Stamps" });

    await expect(stamps).toHaveAttribute("data-fade-end", "");
    await stamps.focus();
    await expect(stamps).toBeFocused();
    expect(
      await stamps.evaluate((element) => getComputedStyle(element).maskImage),
    ).toBe("none");
  });

  test("fade a battle's team where it swipes on a phone @phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await pickStoryList(page);
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Battle row"),
      partner: "Squirtle",
    });

    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
    /* The route has drawn its first chapter before the rest are opened. */
    await expect(
      page.getByRole("button", { name: /^Boulder Badge/ }).first(),
    ).toBeVisible(forTheAnswer);
    await openAllChapters(page);
    const stop = page.getByRole("button", { name: /^Earth Badge/ }).first();

    await expect(stop).toBeVisible(forTheAnswer);
    await stop.click();
    const battle = page
      .getByRole("dialog")
      .getByRole("button", { name: /^Giovanni/ })
      .first();

    await expect(battle).toBeVisible(forTheAnswer);
    await battle.click();
    const report = page.getByRole("region", { exact: true, name: "Giovanni" });

    await expect(report.getByRole("listitem").first()).toBeVisible();
    expect(await findUnfadedScrollers(page)).toEqual([]);
    await expect(
      report.locator("ul[data-fade-end]").filter({ visible: true }),
    ).toHaveCount(1);
  });
});
