import type { Page } from "@playwright/test";

import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { waitForAction } from "../support/actions";
import {
  recordShownObjective,
  startPlay,
  uniquePlayName,
} from "../support/plays";

type DeviceQueries = {
  /* Queries wait from the moment the next save is made until `release`. */
  holdAfterSave: () => void;
  /* The next note is refused by the database. */
  refuseNote: () => void;
  release: () => void;
};

/*
 * Stands between the page and its database worker, so a test can make the
 * device slow to read or refuse a save at the moment it needs. Call it
 * before the page opens.
 */
const watchDeviceQueries = (page: Page) =>
  page.addInitScript(() => {
    const send = Worker.prototype.postMessage;
    const held: (() => void)[] = [];
    let holding = false;
    let refusing = false;

    Worker.prototype.postMessage = function (this: Worker, ...args: unknown[]) {
      const pass = () => Reflect.apply(send, this, args);
      const query = args[0] as { sql?: string; type?: string } | undefined;

      if (query?.type !== "voydex-query") return pass();

      if (refusing && query.sql?.includes("add_mainline_play_event")) {
        refusing = false;
        args[0] = { ...query, params: [], sql: "SELECT 1 / 0" };
      }

      if (holding) held.push(pass);
      else pass();
    };

    const queries: DeviceQueries = {
      holdAfterSave: () =>
        new MutationObserver((_, observer) => {
          observer.disconnect();
          holding = true;
        }).observe(document.documentElement, {
          attributeFilter: ["data-saves-started"],
        }),
      refuseNote: () => {
        refusing = true;
      },
      release: () => {
        holding = false;
        for (const pass of held.splice(0)) pass();
      },
    };

    Object.assign(window, { deviceQueries: queries });
  });

const tellDeviceQueries = (page: Page, ask: keyof DeviceQueries) =>
  page.evaluate(
    (name) =>
      (window as unknown as { deviceQueries: DeviceQueries }).deviceQueries[
        name
      ](),
    ask,
  );

test.describe("History", () => {
  test("saves a note while the one before is still being drawn", async ({
    page,
  }) => {
    await watchDeviceQueries(page);
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Two notes"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/history?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const add = page
      .getByRole("main")
      .getByRole("button", { name: "Add a note" });
    const dialog = page.getByRole("dialog", { name: "Add a note" });
    const save = dialog.getByRole("button", { name: "Save note" });

    /* The first note is saved, and History can't read it yet. */
    await tellDeviceQueries(page, "holdAfterSave");
    await add.click();
    await dialog.getByRole("textbox", { name: "Note" }).fill("First note");
    await save.click();
    await expect(dialog).toBeHidden();

    /* The second one's press counts all the same. */
    await add.click();
    await dialog.getByRole("textbox", { name: "Note" }).fill("Second note");
    await expect(save).not.toHaveAttribute("aria-busy");
    const saved = waitForAction(page);

    await save.click();
    await expect(save).toHaveAttribute("aria-busy", "true");
    await tellDeviceQueries(page, "release");
    await saved;
    await expect(dialog).toBeHidden();

    const moments = page.getByRole("list", { name: "Moments" });

    await expect(moments).toContainText("First note");
    await expect(moments).toContainText("Second note");
  });

  test("says when a note isn't saved, and keeps its words", async ({
    page,
  }) => {
    await watchDeviceQueries(page);
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Refused note"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/history?id=${playId}`, {
      waitUntil: "networkidle",
    });
    await page
      .getByRole("main")
      .getByRole("button", { name: "Add a note" })
      .click();
    const dialog = page.getByRole("dialog", { name: "Add a note" });
    const note = dialog.getByRole("textbox", { name: "Note" });
    const save = dialog.getByRole("button", { name: "Save note" });

    await note.fill("Lost to Misty");
    await tellDeviceQueries(page, "refuseNote");
    await save.click();
    await expect(dialog).toContainText("Unable to add this moment to History.");
    await expect(note).toHaveValue("Lost to Misty");

    /* Pressing again saves it. */
    await save.click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("list", { name: "Moments" })).toContainText(
      "Lost to Misty",
    );
  });

  test("draws the moments on one line from where the Play starts", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("History run"),
      partner: "Bulbasaur",
    });

    await page.goto(`/app/plays/play/history?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const line = page.getByRole("list", { name: "Moments" });
    const stops = line.locator(":scope > li");

    /* Newest first: where the Play started closes the line. */
    await expect(stops.last()).toContainText(/^Started/);
    await expectAccessible(page);

    /* Each month lists its own moments, named after it. */
    await expect(
      line.getByRole("list", { name: /^\w+ \d{4}$/ }).first(),
    ).toBeVisible();

    /* Oldest first: the line starts at the top. */
    await page.getByRole("button", { name: "Show search and filters" }).click();
    await page.getByRole("combobox", { name: "Sort History" }).click();
    await page.getByRole("option", { name: "Oldest first" }).click();
    await expect(stops.first()).toContainText(/^Started/);

    /* A filter shows part of the story, so the start of it steps away. */
    await page
      .getByRole("form", { name: "Filter History" })
      .getByRole("button", { name: /^Story/ })
      .click();
    await expect(
      line.getByRole("heading", { name: "Started", exact: true }),
    ).toHaveCount(0);
  });

  test("steps the moments down the line on a wide screen, so they read top to bottom", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "A phone has one column.");

    const playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("History steps"),
      partner: "Bulbasaur",
    });

    await recordShownObjective(page);
    await recordShownObjective(page);
    await page.goto(`/app/plays/play/history?id=${playId}`, {
      waitUntil: "networkidle",
    });
    const cards = page
      .getByRole("list", { name: "Moments" })
      .getByRole("article");

    await expect(cards).toHaveCount(3);
    const boxes = await cards.evaluateAll((elements) =>
      elements.map((element) => {
        const { height, left, top } = element.getBoundingClientRect();

        return { height, left, top };
      }),
    );
    const [first, second, third] = boxes;

    /* Left, right, left: two columns either side of the line. */
    expect(second.left).toBeGreaterThan(first.left + 100);
    expect(third.left).toBe(first.left);
    /* Each starts about half a card below the last, never level with it. */
    expect(second.top - first.top).toBeGreaterThan(first.height / 3);
    expect(second.top).toBeLessThan(first.top + first.height);
    expect(third.top).toBeGreaterThan(second.top);
    expect(third.top).toBeGreaterThanOrEqual(first.top + first.height);

    /* The line runs between the two columns. */
    const line = await page
      .getByRole("list", { name: "Moments" })
      .evaluate((element) => {
        const { left, width } = element.getBoundingClientRect();

        return left + width / 2;
      });

    expect(first.left).toBeLessThan(line);
    expect(second.left).toBeGreaterThan(line);

    /* A month's name is centred on a row of its own, above its cards. */
    const month = await page
      .getByRole("list", { name: "Moments" })
      .getByRole("heading", { name: /^\w+ \d{4}$/ })
      .first()
      .evaluate((element) => {
        const { bottom, left, right } = (
          element.parentElement ?? element
        ).getBoundingClientRect();

        return { bottom, middle: (left + right) / 2 };
      });

    expect(Math.abs(month.middle - line)).toBeLessThan(2);
    expect(month.bottom).toBeLessThanOrEqual(first.top);
    await expectAccessible(page);

    /* A tablet keeps one column beside the line on the left. */
    await page.setViewportSize({ width: 820, height: 1000 });
    const narrow = await cards.evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().left),
    );

    expect(new Set(narrow).size).toBe(1);
  });
});
