import { expect, type Locator, type Page, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import { forTheAnswer, waitForAction } from "../support/actions";
import {
  recordShownObjective,
  startPlay,
  uniquePlayName,
} from "../support/plays";
import { findSmallTaps } from "../support/taps";

/*
 * A Play's first screen is the Overview every Play has: the sections in
 * their usual order, empty where nothing happened yet, with a small Start
 * here row that goes as its steps are done.
 */
test.describe("Starting a Play", () => {
  const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;
  const top = async (part: Locator) => (await part.boundingBox())!.y;
  const startHere = (page: Page) =>
    page.getByRole("region", { name: "Start here", exact: true });
  const team = (page: Page) => page.getByRole("region", { name: "Your team" });
  const partners = (page: Page) =>
    page.getByRole("group", { name: "First partners" });
  /* The team's place that waits for the partner: a card, or a ring on a phone. */
  const partnerPlace = (page: Page) =>
    team(page)
      .getByLabel("Your partner")
      .or(team(page).getByText("Your partner", { exact: true }))
      .first();

  test("opens on the usual Overview with Start here by the team @phone", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("First screen"),
      partner: "Charmander",
    });

    const objective = page.getByRole("region", { name: "Receive Pokédex" });

    /* The partner is on the team and the next objective is ready to record. */
    await expect(
      team(page).getByRole("button", { name: /^Charmander/ }),
    ).toBeVisible(forTheAnswer);
    await expect(
      objective.getByRole("button", { name: "Record Receive Pokédex" }),
    ).toBeVisible();
    await expect(partners(page)).toHaveCount(0);
    await expect(startHere(page).getByRole("listitem")).toHaveText([
      /Add a Pokémon/,
      /Mark your Pokédex/,
      /Already further in\?/,
    ]);
    /* Empty sections say so in their usual place. */
    await expect(
      page.getByRole("region", { name: "Pokédex", exact: true }),
    ).toContainText("0 of 151 caught");
    await expect(
      page.getByRole("region", { name: "Latest moments" }),
    ).toContainText("Charmander chose you");

    /*
     * A phone opens on what to do next, then Start here, then the team. A
     * computer keeps its order: the team first, with Start here above it.
     */
    const order = isPhone(page)
      ? [objective, startHere(page), team(page)]
      : [startHere(page), team(page), objective];
    const tops = await Promise.all(order.map(top));

    expect(tops).toEqual([...tops].sort((a, b) => a - b));

    if (isPhone(page)) {
      expect(await findSmallTaps(page, { hitTest: true })).toEqual([]);
    }

    await expectAccessible(page);
  });

  test("asks for the partner in the objective card, and Undo takes a tap back @phone", async ({
    page,
  }) => {
    const playId = await startPlay(page, {
      game: "Pokémon Gold, 1999",
      name: uniquePlayName("Later partner"),
      partner: null,
    });
    const objective = page.getByRole("region", { name: "Choose Starter" });
    const picks = objective
      .getByRole("group", { name: "First partners" })
      .getByRole("button");

    /* The choice is the objective: three equal picks, and nothing to Record. */
    await expect(picks).toHaveCount(3, forTheAnswer);
    await expect(
      objective.getByRole("button", { name: /^Record/ }),
    ).toHaveCount(0);
    const sizes = await picks.evaluateAll((buttons) =>
      buttons.map((button) => {
        const box = button.getBoundingClientRect();

        return [Math.round(box.width), Math.round(box.height)];
      }),
    );

    expect(new Set(sizes.map((size) => size.join("x"))).size).toBe(1);
    /* Its place on the team waits for it, beside the one that adds a Pokémon. */
    await expect(partnerPlace(page)).toBeAttached();
    await expect(
      team(page).getByRole("button", { name: /^Totodile/ }),
    ).toHaveCount(0);
    await expectAccessible(page);

    if (isPhone(page)) {
      expect(await findSmallTaps(page, { hitTest: true })).toEqual([]);
    }

    /* One tap records it. */
    const picked = waitForAction(page);

    await objective
      .getByRole("button", { name: "Totodile is my partner" })
      .click();
    await picked;
    await expect(
      team(page).getByRole("button", { name: /^Totodile/ }),
    ).toBeVisible(forTheAnswer);
    await expect(partners(page)).toHaveCount(0);

    /* Undo, in its message, asks again. */
    const undone = waitForAction(page);

    await page.getByRole("button", { name: "Undo" }).click();
    await undone;
    await expect(picks).toHaveCount(3, forTheAnswer);
    await expect(
      team(page).getByRole("button", { name: /^Totodile/ }),
    ).toHaveCount(0);

    /* Another pick is the one History keeps. */
    const pickedAgain = waitForAction(page);

    await objective
      .getByRole("button", { name: "Cyndaquil is my partner" })
      .click();
    await pickedAgain;
    await page.goto(`/app/plays/play/history?id=${playId}`);
    await expect(page.getByText("Cyndaquil chose you")).toBeVisible(
      forTheAnswer,
    );
    await expect(page.getByText("Totodile chose you")).toHaveCount(0);
  });

  test("never asks in a game that hands you your partner @phone", async ({
    page,
  }) => {
    const name = uniquePlayName("Given partner");

    await page.goto("/app?new=1");
    const dialog = page.getByRole("dialog", { name: "New Play" });

    await dialog.getByRole("option", { name: "Pokémon Yellow, 1998" }).click();
    await dialog.getByRole("button", { name: "Next" }).click();
    /* Nothing to pick: Pikachu is the partner. */
    await dialog.getByRole("button", { name: "Next" }).click();
    await dialog.getByRole("textbox", { name: "Play name" }).fill(name);
    const started = waitForAction(page);

    await dialog.getByRole("button", { name: /^Start/ }).click();
    await started;
    await page.waitForURL(/\/app\/plays\/play\?id=[0-9a-f-]{36}$/);

    /* Pikachu is on the team, and a fossil later on is never the partner. */
    await expect(
      team(page).getByRole("button", { name: /^Pikachu/ }),
    ).toBeVisible(forTheAnswer);
    await expect(partners(page)).toHaveCount(0);
    await expect(partnerPlace(page)).toHaveCount(0);
    await expect(
      page
        .getByRole("region", { name: "Receive Pikachu" })
        .getByRole("button", { name: "Record Receive Pikachu" }),
    ).toBeVisible();
  });

  test("drops a Start here step once done and stays closed on this device @phone", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Three steps"),
      partner: "Squirtle",
    });
    const steps = startHere(page).getByRole("listitem");

    await expect(steps).toHaveCount(3, forTheAnswer);

    /* With a second milestone recorded the Play is under way in Story. */
    await recordShownObjective(page);
    await expect(steps).toHaveText(
      [/Add a Pokémon/, /Mark your Pokédex/],
      forTheAnswer,
    );

    /* A step opens over the page, or links to the page it is done on. */
    const overview = page.url();
    const add = steps.first().getByRole("button");

    await add.click();
    const picker = page.getByRole("dialog", { name: "Which Pokémon?" });

    await expect(picker).toBeVisible(forTheAnswer);
    await page.keyboard.press("Escape");
    await expect(picker).toHaveCount(0);
    await expect(add).toBeFocused();
    expect(page.url()).toBe(overview);
    await expect(steps.last().getByRole("link")).toHaveAttribute(
      "href",
      /\/progress\/pokedex\?id=/,
    );

    /* Closed, it stays closed after a reload. */
    await startHere(page)
      .getByRole("button", { name: "Hide Start here" })
      .click();
    await expect(startHere(page)).toHaveCount(0);
    await page.reload();
    await expect(team(page)).toBeVisible(forTheAnswer);
    await expect(startHere(page)).toHaveCount(0);
  });

  /* Red has nine stamps and Gold seventeen, the most of any game. */
  for (const game of ["Pokémon Red, 1996", "Pokémon Gold, 1999"]) {
    test(`keeps a gap between stamps in ${game} @phone`, async ({ page }) => {
      await startPlay(page, {
        game,
        name: uniquePlayName("Stamp gap"),
        partner: null,
      });
      const stamps = page
        .getByRole("list", { name: "Stamps" })
        .getByRole("button");

      await expect(stamps.first()).toBeVisible(forTheAnswer);

      /* Each stamp as drawn, inside its tap. */
      const drawn = await stamps.evaluateAll((buttons) =>
        buttons.map((button) => {
          const box = button.firstElementChild!.getBoundingClientRect();

          return {
            bottom: box.bottom,
            left: box.left,
            right: box.right,
            top: box.top,
          };
        }),
      );
      const gaps = drawn.flatMap((stamp, index) =>
        drawn
          .slice(index + 1)
          .map((other) =>
            Math.max(
              other.left - stamp.right,
              stamp.left - other.right,
              other.top - stamp.bottom,
              stamp.top - other.bottom,
            ),
          ),
      );

      expect(drawn.length).toBeGreaterThan(8);
      expect(Math.min(...gaps)).toBeGreaterThanOrEqual(4);
    });
  }
});

/*
 * Phones, measured at 390 x 664 (an iPhone in Safari with its bars
 * showing): a new Play's first screen holds what to do next and every way in.
 */
test.describe("Starting a Play on a phone", () => {
  test.skip(
    ({ viewport }) => (viewport?.width ?? 0) >= 768,
    "The phone's layout: below 768px.",
  );
  test.use({ viewport: { height: 664, width: 390 } });

  test("holds the next step and Start here on the first screen @phone", async ({
    page,
  }) => {
    await startPlay(page, {
      game: "Pokémon Red, 1996",
      name: uniquePlayName("Phone first screen"),
      partner: "Bulbasaur",
    });
    const steps = page
      .getByRole("region", { name: "Start here", exact: true })
      .getByRole("listitem");

    await expect(steps).toHaveCount(3, forTheAnswer);
    const end = (await page
      .getByRole("navigation", { name: "Play sections" })
      .boundingBox())!.y;

    for (const part of [
      page.getByRole("button", { name: "Record Receive Pokédex" }),
      ...(await steps.all()),
    ]) {
      const box = (await part.boundingBox())!;

      expect(box.y + box.height).toBeLessThanOrEqual(end);
    }

    /* Nothing runs off the side. */
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    ).toBe(0);
  });
});
