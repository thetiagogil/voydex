import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";
import { showAllSteps, storyDetail } from "../support/story";

/*
 * Story's list beside its map (#702): from 1024px Red, Blue and Yellow show
 * both at once. A step or place opens where the list was, with the way back
 * to all steps, and the list and the map light each other.
 */
test.describe("Story's list beside the map", () => {
  let playId: string;

  test.beforeEach(async ({ page }) => {
    playId = await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Beside the map run"),
      partner: "Bulbasaur",
    });
    await page.goto(`/app/plays/play/progress/story?id=${playId}`, {
      waitUntil: "networkidle",
    });
  });

  test("opens a step where the list was, and comes back onto its row", async ({
    page,
  }) => {
    const route = page.getByRole("region", { name: "Main game route" });
    const map = page.getByRole("group", { name: "Kanto map" });

    /* Both at once, so there is no view to pick. */
    await expect(route).toBeVisible(forTheAnswer);
    await expect(map).toBeVisible();
    await expect(page.getByRole("group", { name: "Story view" })).toHaveCount(
      0,
    );
    await expectAccessible(page);

    /* A step takes the list's place: the map stays, and focus is on the way back. */
    await route.getByRole("button", { name: /^Boulder Badge(?!,)/ }).click();
    const badge = storyDetail(page, "Boulder Badge");
    const back = page.getByRole("button", { name: "All steps" });

    await expect(badge).toBeVisible();
    await expect(back).toBeFocused();
    await expect(route).toBeHidden();
    await expect(map).toBeVisible();
    await expectAccessible(page);

    /* The arrows walk every step, places too, and focus stays on the one pressed. */
    const after = page.getByRole("button", { name: /^Step after: / });

    await expect(
      page.getByRole("button", { name: "Step before: Pewter City" }),
    ).toBeVisible();
    await after.click();
    await expect(storyDetail(page, "Route 3")).toBeVisible();
    await expect(after).toBeFocused();
    await expect(
      page.getByRole("button", { name: "Step before: Boulder Badge" }),
    ).toBeVisible();

    /* A place step wears its tick, which ticks from here too, and no pin. */
    const route3 = storyDetail(page, "Route 3");

    await route3.getByRole("button", { name: "Route 3 passed" }).click();
    await expect(
      route3.getByRole("button", { name: "Route 3 passed" }),
    ).toHaveAttribute("aria-pressed", "true");

    /* Back in the list, the row of the step you were on has focus. */
    await showAllSteps(page);
    await expect(route).toBeVisible();
    await expect(
      route.getByRole("button", { name: /^Route 3(?! passed)/ }),
    ).toBeFocused();
  });

  test("records your next objective on its row, and the list stays", async ({
    page,
  }) => {
    const route = page.getByRole("region", { name: "Main game route" });

    await expect(page.getByText("1 of 19 milestones")).toBeVisible();
    const saved = waitForAction(page);

    await route.getByRole("button", { name: "Record Receive Pokédex" }).click();
    await saved;
    await expect(page.getByText("2 of 19 milestones")).toBeVisible(
      forTheAnswer,
    );
    /* No step opened, and the next one has its Record now. */
    await expect(route).toBeVisible();
    await expect(page.locator("[data-story-panel]")).toHaveCount(0);
    await expect(
      route.getByRole("button", { name: "Record Boulder Badge" }),
    ).toBeVisible();
  });

  test("moves a little as a chapter, a step and the list open, and not on Motion None", async ({
    page,
  }) => {
    const route = page.getByRole("region", { name: "Main game route" });
    const chapter = route.locator('[data-slot="chapter-toggle"]').first();
    const step = route.getByRole("button", { name: /^Boulder Badge(?!,)/ });

    await expect(step).toBeVisible(forTheAnswer);
    /* The longest each part took to move, in milliseconds, by what moved. */
    await page.evaluate(() => {
      const took: Record<string, number> = {};

      Object.assign(window, { took });
      document.addEventListener("transitionend", (event) => {
        /* Only a fold, and what is straight on a card: a tip slides too. */
        if (
          event.propertyName !== "grid-template-rows" &&
          !(event.target as Element).parentElement?.matches(
            '[data-slot="card"]',
          )
        ) {
          return;
        }

        took[event.propertyName] = Math.max(
          took[event.propertyName] ?? 0,
          Math.round(event.elapsedTime * 1000),
        );
      });
    });
    const readTook = (property: string) =>
      page.evaluate(
        (name) =>
          (window as unknown as { took: Record<string, number> }).took[name] ??
          0,
        property,
      );
    const forget = () =>
      page.evaluate(() => {
        const { took } = window as unknown as { took: Record<string, number> };

        for (const name of Object.keys(took)) {
          delete took[name];
        }
      });
    const foldChapter = async () => {
      await chapter.click();
      await expect(step).toHaveCount(0);
      await chapter.click();
      await expect(step).toBeVisible();
    };

    await foldChapter();
    await expect.poll(() => readTook("grid-template-rows")).toBe(300);

    await step.click();
    await expect.poll(() => readTook("translate")).toBe(200);
    await forget();
    await showAllSteps(page);
    await expect.poll(() => readTook("translate")).toBe(200);

    await page.evaluate(() => {
      document.documentElement.dataset.motion = "none";
    });
    await forget();
    await foldChapter();
    await step.click();
    await expect(storyDetail(page, "Boulder Badge")).toBeVisible();
    await showAllSteps(page);
    await expect(step).toBeVisible();
    expect(await readTook("grid-template-rows")).toBe(0);
    expect(await readTook("translate")).toBe(0);
  });

  test("folds a long chapter from the foot of the screen, with no blank card", async ({
    page,
  }) => {
    const route = page.getByRole("region", { name: "Main game route" });
    const chapter = route.locator('[data-slot="chapter-toggle"]').first();

    await expect(chapter).toHaveAttribute(
      "aria-expanded",
      "true",
      forTheAnswer,
    );

    for (const pressed of ["folds", "opens"]) {
      /* Every frame of the move: how tall it is, and any blank at its foot. */
      const frames = await chapter.evaluate(async (button: HTMLElement) => {
        const fold = document.getElementById(
          button.getAttribute("aria-controls") ?? "",
        );
        const content = fold?.firstElementChild?.firstElementChild;

        if (!fold || !content) {
          throw new Error("The chapter has no fold.");
        }

        const seen: { blank: number; opacity: string; reach: number }[] = [];
        const start = performance.now();

        button.click();

        /* Stops short of the end, when an open chapter takes its whole height. */
        while (performance.now() - start < 250) {
          await new Promise(requestAnimationFrame);

          const box = fold.getBoundingClientRect();

          seen.push({
            blank: box.bottom - content.getBoundingClientRect().bottom,
            opacity: getComputedStyle(content).opacity,
            reach: box.bottom - window.innerHeight,
          });
        }

        return seen;
      });

      expect(frames.length, pressed).toBeGreaterThan(1);

      for (const frame of frames.slice(0, -1)) {
        expect(frame.blank, pressed).toBeLessThanOrEqual(1);
        expect(frame.reach, pressed).toBeLessThanOrEqual(1);
        expect(frame.opacity, pressed).toBe("1");
      }

      /* Settled before the next press. */
      await page.waitForTimeout(400);
    }
  });

  test("opens what you've recorded under its row, and the page and map stay still", async ({
    page,
  }) => {
    const roll = page.locator("[data-route-roll]");

    await expect(roll).toHaveAttribute("aria-expanded", "false", forTheAnswer);

    for (const expanded of ["true", "false"]) {
      /* Every frame of the move: the page, the row pressed and the map. */
      const places = await roll.evaluate(async (row: HTMLElement) => {
        const panel = document.querySelector(
          '[data-slot="list-with-panel-panel"]',
        );
        const seen = new Set<string>();
        const start = performance.now();
        const look = () =>
          seen.add(
            [
              window.scrollY,
              Math.round(row.getBoundingClientRect().top),
              Math.round(panel?.getBoundingClientRect().top ?? -1),
            ].join(" "),
          );

        look();
        row.click();

        while (performance.now() - start < 500) {
          await new Promise(requestAnimationFrame);
          look();
        }

        return [...seen];
      });

      await expect(roll).toHaveAttribute("aria-expanded", expanded);
      expect(places).toHaveLength(1);
      expect(places[0]).not.toMatch(/ -1$/);
    }
  });

  test("draws the line in whole dashes, the same space at both markers", async ({
    page,
  }) => {
    const route = page.getByRole("region", { name: "Main game route" });

    await expect(route.locator("[data-route-mark]").first()).toBeVisible(
      forTheAnswer,
    );

    /* For each dashed stretch, the space above its first dash and below its last. */
    const readSpaces = () =>
      route.evaluate((card) => {
        const edges = [
          ...card.querySelectorAll<HTMLElement>("[data-route-mark]"),
        ]
          .filter((mark) => !mark.closest("[inert]"))
          .map((mark) => mark.getBoundingClientRect());

        return [...card.querySelectorAll<SVGLineElement>("line")]
          .filter(
            (line) =>
              !line.closest("[inert]") &&
              /^\d/.test(line.getAttribute("stroke-dasharray") ?? ""),
          )
          .flatMap((line) => {
            const top = line.ownerSVGElement?.getBoundingClientRect().top ?? 0;
            const start = top + Number(line.getAttribute("y1"));
            const end = top + Number(line.getAttribute("y2"));
            const before = edges.filter((edge) => edge.bottom <= start).at(-1);
            const after = edges.find((edge) => edge.top >= end);

            /* What is rolled up has no marker showing. */
            return before && after
              ? [{ above: start - before.bottom, below: after.top - end }]
              : [];
          });
      });

    const chapter = route.locator('[data-slot="chapter-toggle"]').first();

    for (const state of ["open", "folded"]) {
      if (state === "folded") {
        await chapter.click();
        await expect(route.locator("[data-route-stop]")).toHaveCount(0);
      }

      await expect
        .poll(async () => {
          const spaces = await readSpaces();

          return (
            spaces.length > 0 &&
            spaces.every(({ above, below }) => Math.abs(above - below) < 0.6)
          );
        }, state)
        .toBe(true);
    }
  });

  test("lights a row's place on the map, and a place's rows in the list", async ({
    page,
  }) => {
    const route = page.getByRole("region", { name: "Main game route" });
    const map = page.getByRole("group", { name: "Kanto map" });
    const drawn = page.locator('[data-slot="region-map"]');
    /* Route 22 is on the list twice: the rival early on, and again before the League. */
    const rows = route.getByRole("button", { name: /^Route 22\b/ });

    await expect(map).toBeVisible(forTheAnswer);
    await expect(rows).toHaveCount(2);
    await expect(drawn.locator('[data-picked="kanto-route-22"]')).toHaveCount(
      0,
    );

    /* Pointed at in the list, its road is drawn as the open one. */
    await rows.first().hover();
    await expect(drawn.locator('[data-picked="kanto-route-22"]')).toHaveCount(
      1,
    );

    /* Pointed at on the map, both its rows come forward, and no other. */
    await map.getByRole("button", { name: /^Route 22(,|$)/ }).hover();
    await expect(route.locator("[data-lit]")).toHaveCount(2);
    await expect(rows.first()).toHaveAttribute("data-lit", "");
    await expect(rows.last()).toHaveAttribute("data-lit", "");
  });

  test("lists each visit to a place opened from the map", async ({ page }) => {
    const map = page.getByRole("group", { name: "Kanto map" });

    await expect(map).toBeVisible(forTheAnswer);
    /* Route 1 is walked four times, the first to Viridian City and back with the parcel. */
    await map.getByRole("button", { name: /^Route 1(,|$)/ }).click();
    const visits = storyDetail(page, "Route 1")
      .locator("ol")
      .filter({ has: page.locator('li[aria-current="step"]') });

    await expect(storyDetail(page, "Route 1").getByText("Visits")).toBeVisible(
      forTheAnswer,
    );
    /* One of them is where you go next. */
    await expect(visits).toHaveCount(1);
    await expect(visits.locator("> li")).toHaveCount(4);
    await expectAccessible(page);
  });

  test("draws every milestone on the map round and one size", async ({
    page,
  }) => {
    const drawn = page.locator('[data-slot="region-map"]');

    await drawn.getByRole("button", { name: "Milestones" }).click();
    await expect(drawn.locator("[data-map-marks] button")).not.toHaveCount(
      0,
      forTheAnswer,
    );
    const sizes = await drawn
      .locator("[data-map-marks] button")
      .evaluateAll((marks) =>
        marks.map((mark) => {
          const box = mark.getBoundingClientRect();
          const corner = Number.parseFloat(
            getComputedStyle(mark).borderTopLeftRadius,
          );

          return {
            height: Math.round(box.height),
            round: corner >= box.width / 2,
            width: Math.round(box.width),
          };
        }),
      );

    expect(sizes.length).toBeGreaterThan(5);
    expect(new Set(sizes.map(({ width }) => width)).size).toBe(1);
    expect(sizes.every(({ height, width }) => height === width)).toBe(true);
    expect(sizes.every(({ round }) => round)).toBe(true);
  });
});
