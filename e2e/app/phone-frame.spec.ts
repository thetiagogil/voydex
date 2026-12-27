import { expect, test, type Page } from "../support/test";

import { startPlay, uniquePlayName } from "../support/plays";
import { findSmallTaps } from "../support/taps";

/*
 * The phone's frame (below 768px): the red bar is the page's title, the app
 * has four tabs at the bottom, a Play swaps in its own two bars with the
 * red +, and a picker inside a sheet opens as the sheet's next step. The
 * computer keeps its top bar (see every other test, which runs there).
 */
const titleBar = (page: Page) => page.locator("[data-phone-title-bar]");

/* The Play's name in its bar: its box, its lines, and the bar round it. */
const measurePlayName = (page: Page) =>
  titleBar(page).evaluate((bar) => {
    const name = bar.querySelector("h1 button span")!;
    const box = name.getBoundingClientRect();
    const style = getComputedStyle(name);

    return {
      bar: bar.getBoundingClientRect().height,
      bottom: box.bottom - bar.getBoundingClientRect().top,
      cut: name.scrollWidth > name.clientWidth,
      lines: Math.round(box.height / parseFloat(style.lineHeight)),
      size: style.fontSize,
      top: box.top - bar.getBoundingClientRect().top,
    };
  });

test.describe("The phone's frame", () => {
  test.describe("on a phone", () => {
    test.skip(
      ({ viewport }) => (viewport?.width ?? 0) >= 768,
      "The frame is the phone's: below 768px.",
    );

    test("the bar names the page and the four tabs lead around @phone", async ({
      page,
    }) => {
      await page.goto("/app/plays");
      await expect(titleBar(page)).toContainText("Plays");

      const tabs = page.getByRole("navigation", { name: "Main" });

      await expect(tabs.getByRole("link")).toHaveText([
        "Plays",
        "Planner",
        /^You/,
      ]);
      await expect(tabs.getByRole("button", { name: "Codex" })).toBeVisible();
      await expect(tabs.getByRole("link", { name: "Plays" })).toHaveAttribute(
        "aria-current",
        "page",
      );

      /* A page reached from You has a way back to it. */
      await tabs.getByRole("link", { name: /^You/ }).click();
      await page.getByRole("link", { name: /^Settings/ }).click();
      await expect(titleBar(page)).toContainText("Settings");
      await titleBar(page).getByRole("link", { name: "Back to You" }).click();
      await expect(page).toHaveURL(/\/app\/you$/);

      /* The page's own head doesn't say the bar's name a second time. */
      await expect(
        page.getByRole("heading", { level: 1, name: "You" }),
      ).toHaveCSS("position", "absolute");
    });

    test("a Play has its own bars, the + and a way out @phone", async ({
      page,
    }) => {
      const name = uniquePlayName("Phone frame");
      const playId = await startPlay(page, {
        game: "Pokémon Red, 1996",
        name,
        partner: "Squirtle",
      });

      /* One bottom bar: the Play's. */
      await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(
        0,
      );
      const sections = page.getByRole("navigation", { name: "Play sections" });

      await expect(sections.getByRole("link")).toHaveText([
        "Overview",
        "Team",
        "Progress",
        "History",
      ]);

      /* The Play's name is the heading, and it opens the Play's head. */
      const nameButton = page
        .getByRole("heading", { level: 1, name })
        .getByRole("button");

      /* A short name stays on one line. */
      expect((await measurePlayName(page)).lines).toBe(1);

      await expect(nameButton).toHaveAttribute("aria-expanded", "false");
      await nameButton.click();
      await expect(nameButton).toHaveAttribute("aria-expanded", "true");
      await expect(
        page.getByText("Pokémon Red", { exact: true }),
      ).toBeVisible();

      /* Team switches its views at the top; the + works on every page. */
      await sections.getByRole("link", { name: "Team" }).click();
      await page
        .getByRole("navigation", { name: "Team views" })
        .getByRole("link", { name: "Analysis" })
        .click();
      await expect(page).toHaveURL(/\/team\/analysis\?id=/);

      await page.getByRole("button", { name: "Add to this Play" }).click();
      await expect(page.getByRole("menuitem")).toHaveText([
        /^Record /,
        /Add a Pokémon/,
        /Mark caught or seen/,
        /Add a note/,
      ]);
      await page.getByRole("menuitem", { name: /Add a note/ }).click();
      await expect(
        page.getByRole("dialog", { name: "Add a note" }),
      ).toBeVisible();
      await expect(page.getByRole("menu")).toHaveCount(0);
      await page.keyboard.press("Escape");

      /* The book opens the Play's game in the Codex, and says so. */
      await expect(
        titleBar(page).getByRole("link", {
          name: "Open Pokémon Red in the Codex",
        }),
      ).toHaveAttribute("href", /\/app\/codex\/games\/rb/);
      /* The gear opens the Play's settings, the arrow leaves the Play. */
      await titleBar(page).getByRole("link", { name: "Play settings" }).click();
      await expect(page).toHaveURL(
        new RegExp(`/app/plays/play/settings\\?id=${playId}`),
      );
      await titleBar(page).getByRole("link", { name: "Back to Plays" }).click();
      await expect(page).toHaveURL(/\/app\/plays$/);
      await expect(
        page.getByRole("navigation", { name: "Main" }),
      ).toBeVisible();
    });

    test("a long Play name stays on one line, ending in an ellipsis @phone", async ({
      page,
    }) => {
      await page.goto("/app/plays");
      const barHeight = (await titleBar(page).boundingBox())!.height;
      const name = uniquePlayName("Kanto with only Water types");

      await startPlay(page, {
        game: "Pokémon Red, 1996",
        name,
        partner: "Squirtle",
      });

      const measured = await measurePlayName(page);

      /* One line of 17px, cut with "…", and the bar no taller than any other. */
      expect(measured.lines).toBe(1);
      expect(measured.cut).toBe(true);
      expect(measured.size).toBe("17px");
      expect(measured.bar).toBe(barHeight);
      expect(measured.top).toBeGreaterThanOrEqual(0);
      expect(measured.bottom).toBeLessThanOrEqual(barHeight);
      /* The heading says the whole name, and the bar keeps its tools. */
      await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
      await expect(
        titleBar(page).getByRole("link", { name: "Play settings" }),
      ).toBeVisible();
    });

    test("the views' tabs sit at one place on every Team and Progress view @phone", async ({
      page,
    }) => {
      const playId = await startPlay(page, {
        game: "Pokémon Gold, 1999",
        name: uniquePlayName("Steady tabs run"),
        partner: "Cyndaquil",
      });
      const views = [
        ["team", "Team views"],
        ["team/plan", "Team views"],
        ["team/analysis", "Team views"],
        ["progress/story", "Progress views"],
        ["progress/pokedex", "Progress views"],
        ["progress/collectibles", "Progress views"],
      ] as const;
      const options = page.getByRole("button", { name: "Story options" });
      const places = new Set<string>();

      for (const [path, name] of views) {
        await page.goto(`/app/plays/play/${path}?id=${playId}`);
        const tabs = page.getByRole("navigation", { name });

        await expect(tabs).toBeVisible();

        if (path === "progress/story") {
          /* Story's options button is drawn as the tabs, a 44px tap. */
          await expect(options).toBeVisible();
          expect(await options.boundingBox()).toMatchObject({
            height: 36,
            width: 36,
          });
          expect(await findSmallTaps(page)).toEqual([]);
          /* On the narrowest phone too, no tab runs into that button. */
          const { height, width } = page.viewportSize()!;

          await page.setViewportSize({ height, width: 320 });
          const lastTab = (await tabs.getByRole("link").last().boundingBox())!;
          const button = (await options.boundingBox())!;

          expect(lastTab.x + lastTab.width).toBeLessThanOrEqual(button.x - 4);
          await page.setViewportSize({ height, width });
        } else {
          await expect(options).toHaveCount(0);
        }
        places.add(
          await tabs.evaluate((element) => {
            const row = element.parentElement!.getBoundingClientRect();

            return `${element.getBoundingClientRect().top} ${row.height}`;
          }),
        );
      }

      /* The same top and the same row height on all six. */
      expect([...places]).toHaveLength(1);
    });

    test("a picker inside a sheet opens as its next step, not a second sheet @phone", async ({
      page,
    }) => {
      await page.goto("/app/codex/pokemon");
      /* The search and Filters are pinned under the bar: nothing to unfold. */
      await page
        .getByRole("search", { name: "Search and filter Pokémon" })
        .getByRole("button", { name: /^Filters/ })
        .click();

      const filters = page.getByRole("dialog", { name: "Filters" });

      await filters.getByRole("combobox").first().click();
      const list = page.getByRole("listbox");

      /* The list lives inside the sheet, with a way back to it. */
      await expect(filters.getByRole("listbox")).toBeVisible();
      await expect(list).toHaveCount(1);
      await filters.getByRole("button", { name: "Back" }).click();
      await expect(list).toHaveCount(0);
      await expect(filters).toBeVisible();
    });
  });

  test("the computer keeps its top bar and the Play's tabs", async ({
    page,
  }) => {
    await page.goto("/app/plays");
    await expect(titleBar(page)).toBeHidden();
    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(page.locator("[data-tab-bar]")).toBeHidden();
  });
});
