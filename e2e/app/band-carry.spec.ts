import { expect, test, type Page } from "../support/test";

/*
 * A page change carries the band (#67): the bars stay put, the band's blue
 * eases to the new page's height, and the page dips softly to the new one.
 * Motion None and reduced motion keep it to a swap.
 */

type Carry = {
  /* The band's height at the start and at the end, from its own box. */
  band: { duration: number; from: number; to: number } | null;
  /* The names the bars and the page wear while the change runs. */
  bars: string[];
  /* When the new page starts to fade in. */
  contentDelay: number | null;
  /* Every part of the change that moves or fades. */
  moving: string[];
  /* The old page is never drawn when nothing moves. */
  oldPage: string;
  page: string;
  skipped?: boolean;
};

/* Notes every page change from now on, as it starts to play. */
const watchCarries = (page: Page) =>
  page.evaluate(() => {
    const carries: unknown[] = [];
    const start = Document.prototype.startViewTransition;

    (window as unknown as { voydexCarries: unknown[] }).voydexCarries = carries;
    document.startViewTransition = function (this: Document, ...args) {
      const transition = start.apply(this, args);

      transition.ready.then(
        () => {
          const root = document.documentElement;
          const name = (selector: string) => {
            const element = document.querySelector(selector);

            return element && element.getClientRects().length > 0
              ? getComputedStyle(element).viewTransitionName
              : null;
          };
          const animations = document
            .getAnimations()
            .filter(
              (animation) =>
                animation.effect instanceof KeyframeEffect &&
                animation.effect.pseudoElement,
            );
          const find = (pseudo: string) =>
            animations.find(
              (animation) =>
                (animation.effect as KeyframeEffect).pseudoElement === pseudo,
            )?.effect as KeyframeEffect | undefined;
          const band = find("::view-transition-group(page-band)");
          const heights = band
            ?.getKeyframes()
            .map((frame) => Number.parseFloat(String(frame.height)));

          carries.push({
            band:
              band && heights
                ? {
                    duration: Number(band.getTiming().duration),
                    from: heights[0],
                    to: heights.at(-1),
                  }
                : null,
            bars: [
              name("[data-top-bar]"),
              name("[data-phone-title-bar]"),
              name("[data-tab-bar]"),
            ].filter((bar): bar is string => bar !== null),
            contentDelay:
              find("::view-transition-new(page-content)")?.getTiming().delay ??
              null,
            moving: animations
              .filter(
                (animation) =>
                  Number(animation.effect?.getTiming().duration) > 0,
              )
              .map(
                (animation) =>
                  (animation.effect as KeyframeEffect).pseudoElement ?? "",
              ),
            oldPage: getComputedStyle(
              root,
              "::view-transition-old(page-content)",
            ).display,
            page: name("[data-page-content]") ?? "none",
          });
        },
        () => carries.push({ skipped: true }),
      );

      return transition;
    } as typeof document.startViewTransition;
  });

const carriesSoFar = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { voydexCarries: Carry[] }).voydexCarries ?? [],
  );

/* From the Codex's Pokémon list into a Pokémon, whose band is far taller. */
const openAPokemon = async (page: Page) => {
  await page.goto("/app/codex/pokemon", { waitUntil: "networkidle" });
  await expect(
    page.getByRole("heading", { level: 1, name: "Pokémon" }),
  ).toBeVisible();
  await watchCarries(page);
  await page
    .getByRole("region", { name: "Pokémon" })
    .getByRole("link", { name: /Bulbasaur/ })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Bulbasaur" }),
  ).toBeVisible();
  /* The last change has played out. */
  await page.waitForFunction(
    () => !document.querySelector(":root:active-view-transition"),
  );
};

test.describe("Band carry", () => {
  test("a page change keeps the bars, grows the band, then fades the page in @phone", async ({
    page,
  }, testInfo) => {
    await openAPokemon(page);

    const carries = await carriesSoFar(page);
    const bars =
      testInfo.project.name === "phone"
        ? ["phone-bar", "tab-bar"]
        : ["top-bar"];

    expect(carries.length).toBeGreaterThan(0);

    for (const carry of carries) {
      expect(carry.skipped).toBeUndefined();
      /* The bars stay on screen, still, through every step. */
      expect(carry.bars).toEqual(bars);
      expect(carry.moving).not.toContain(`::view-transition-group(${bars[0]})`);
      expect(carry.page).toBe("page-content");
      /* The page dips with the band, never waiting on a blank page. */
      expect(carry.contentDelay).toBe(0);
      /* A band with a partner on both pages eases between the two. */
      if (carry.band) expect(carry.band.duration).toBe(300);
    }

    /* Somewhere along the way the band grew to the Pokémon's height. */
    const grown = carries.find(
      (carry) => carry.band && carry.band.to > carry.band.from + 100,
    );

    expect(grown).toBeDefined();

    /* The last carry ends where the page's band really is, and nothing keeps a name. */
    const band = await page
      .locator("[data-page-content] .page-band")
      .first()
      .boundingBox();

    const last = carries.findLast((carry) => carry.band)?.band;

    expect(band?.height).toBeCloseTo(last?.to ?? 0, 0);
    await expect(page.locator("[data-page-content]")).toHaveCSS(
      "view-transition-name",
      "none",
    );
  });

  test("one Pokémon to another carries the band once, never down to the loading state's @phone", async ({
    page,
  }) => {
    await openAPokemon(page);
    await watchCarries(page);

    /* A phone folds the evolution line: opened, and its link clicked where the page is, so the band is on screen as it goes. */
    const fold = page.getByRole("button", { name: /^Evolution/ });

    if (await fold.isVisible()) {
      await fold.evaluate((button: HTMLElement) => button.click());
    }

    await page
      .getByRole("link", { name: /Ivysaur/ })
      .first()
      .evaluate((link: HTMLElement) => link.click());
    await expect(
      page.getByRole("heading", { level: 1, name: "Ivysaur" }),
    ).toBeVisible();
    await page.waitForFunction(
      () => !document.querySelector(":root:active-view-transition"),
    );

    const bands = (await carriesSoFar(page)).flatMap((carry) =>
      carry.band ? [carry.band] : [],
    );

    expect(bands.length).toBeGreaterThan(0);

    /* The loading state holds the Pokémon's band; it never drops to a list's. */
    for (const band of bands) {
      expect(band.to).toBeGreaterThan(bands[0].from - 50);
    }
  });

  test("nothing moves when the device asks for reduced motion, or with Motion None", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openAPokemon(page);

    const reduced = await carriesSoFar(page);

    expect(reduced.length).toBeGreaterThan(0);

    for (const carry of reduced) {
      expect(carry.moving).toEqual([]);
      expect(carry.oldPage).toBe("none");
    }

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/app/codex/pokemon", { waitUntil: "networkidle" });
    /* Once the app is open and has set its own motion. */
    await expect(
      page.getByRole("heading", { level: 1, name: "Pokémon" }),
    ).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.dataset.motion = "none";
    });
    await watchCarries(page);
    await page
      .getByRole("region", { name: "Pokémon" })
      .getByRole("link", { name: /Ivysaur/ })
      .click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Ivysaur" }),
    ).toBeVisible();

    const stilled = await carriesSoFar(page);

    expect(stilled.length).toBeGreaterThan(0);

    for (const carry of stilled) {
      expect(carry.moving).toEqual([]);
      expect(carry.oldPage).toBe("none");
    }
  });
});
