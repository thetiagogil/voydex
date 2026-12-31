import { expect, test, type Locator, type Page } from "../support/test";

import { forTheAnswer, waitForAction } from "../support/actions";
import { openAddPokemon, startPlay, uniquePlayName } from "../support/plays";

/*
 * The same job is drawn the same on every page (#516): every shared control
 * and label, found by its `data-control` (a trigger wrapping it renames its
 * `data-slot`), is measured as drawn and must stand
 * at its size's height and be a pill. Buttons are 28, 36 or 48px by their
 * size, a page's tabs 36px, chips and fields 36 or 48px, tags 28 or 36px, badges 24 or 28px,
 * a link on its own line 36px;
 * the same on a phone, where a tap reaches past what is drawn. The
 * voydex-components skill lists the sizes. Any miss fails: there is no
 * list of known ones.
 *
 * What holds them is measured too (#590): a card's corners and padding, a
 * section's title, a row, and, opened one by one, sheets, dialogs and tips.
 * A computer is measured at 1280px, a phone at 390 and 360px.
 */

type Measured = {
  height: number;
  name: string;
  pill: boolean;
  size: string;
  slot: string;
  variant: string;
};

/* What each slot may measure, by its `data-size`. */
const heights: Record<string, Record<string, number[]>> = {
  badge: { md: [28], sm: [24] },
  button: {
    default: [36],
    icon: [36],
    "icon-lg": [48],
    "icon-xs": [28],
    lg: [48],
  },
  "choice-chip": { lg: [48], md: [36] },
  "input-group": { default: [48], sm: [36], "sm-phone": [36, 48] },
  "page-tab": { "": [36] },
  "select-trigger": { default: [48], sm: [36] },
  "tag-label": { lg: [36], md: [28] },
  "text-link": { inline: [], standalone: [36] },
};
/* A joined button's part found off its group's top or bottom: never right. */
const notLevel = "button-group-part";
/* A segment switch is measured as its track; every other set by its options. */
const segmentTrack: Record<string, number[]> = { md: [48], sm: [36] };

const readControls = (page: Page) =>
  page.evaluate(
    ({ slots }) => {
      const found: Measured[] = [];
      const round = (value: number) => Math.round(value * 2) / 2;
      const nameOf = (element: Element) =>
        (element.getAttribute("aria-label") ?? element.textContent ?? "")
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 40);
      const shows = (element: Element) => {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return (
          box.height > 0 &&
          box.width > 0 &&
          style.visibility !== "hidden" &&
          Number(style.opacity) > 0
        );
      };
      /*
       * The height a button's one line of words asks for: the line, the
       * padding and its 1.5px outline at top and bottom (every button
       * has it). Chrome rounds both the line and the outline down, so a
       * button that asks for 36.75px draws at 36px there and sticks out
       * in Safari (#544).
       */
      const asked = (element: Element, slot: string) => {
        const style = getComputedStyle(element);
        const line = parseFloat(style.lineHeight);
        if (slot !== "button" || !element.textContent?.trim()) return 0;
        if (Number.isNaN(line)) return 0;
        return (
          line +
          parseFloat(style.paddingTop) +
          parseFloat(style.paddingBottom) +
          3
        );
      };
      /*
       * The front page's example Play is a picture, drawn smaller on a short
       * window (#723): what is in it is measured as if at full size.
       * Anything you can press is measured as it shows.
       */
      const drawnAt = (element: Element) =>
        element.closest("[inert][role='img']") ? element.currentCSSZoom : 1;
      const measure = (element: Element, slot: string) => {
        const height =
          element.getBoundingClientRect().height / drawnAt(element);
        const radius = parseFloat(
          getComputedStyle(element).borderTopLeftRadius,
        );
        found.push({
          height: round(Math.max(height, asked(element, slot))),
          name: nameOf(element),
          pill: radius >= height / 2 - 0.5,
          size: element.getAttribute("data-size") ?? "",
          slot,
          variant: element.getAttribute("data-variant") ?? "",
        });
      };

      for (const slot of slots) {
        for (const element of document.querySelectorAll(
          `[data-control="${slot}"]`,
        )) {
          if (shows(element)) measure(element, slot);
        }
      }

      for (const set of document.querySelectorAll(
        '[data-control="segmented-control"]',
      )) {
        if (!shows(set)) continue;
        const variant = set.getAttribute("data-variant") ?? "";
        if (variant === "segment") {
          measure(set, "segmented-control");
          continue;
        }
        for (const option of set.querySelectorAll(":scope > *, :scope a")) {
          if (option.matches("a, button") && shows(option)) {
            const box = option.getBoundingClientRect();
            const radius = parseFloat(
              getComputedStyle(option).borderTopLeftRadius,
            );
            found.push({
              height: round(box.height),
              name: nameOf(option),
              pill: radius >= box.height / 2 - 0.5,
              size: set.getAttribute("data-size") ?? "",
              slot: "segmented-option",
              variant,
            });
          }
        }
      }

      /* The parts of a joined button stand level: same top, same bottom. */
      for (const group of document.querySelectorAll(
        '[data-slot="button-group"]',
      )) {
        if (!shows(group)) continue;
        const outer = group.getBoundingClientRect();
        for (const part of group.querySelectorAll(
          ":scope > button, :scope > a",
        )) {
          const box = part.getBoundingClientRect();
          if (
            Math.abs(box.top - outer.top) > 0.5 ||
            Math.abs(box.bottom - outer.bottom) > 0.5
          ) {
            found.push({
              height: round(box.height),
              name: nameOf(part),
              pill: true,
              size: "",
              slot: "button-group-part",
              variant: `group ${round(outer.height)}px`,
            });
          }
        }
      }

      return found;
    },
    { slots: Object.keys(heights) },
  );

const expectedFor = (control: Measured) => {
  if (control.slot === "segmented-control") {
    return segmentTrack[control.size] ?? [];
  }
  if (control.slot === "segmented-option") return [36];
  if (control.slot === notLevel) return [];
  const bySize = heights[control.slot] ?? {};
  return bySize[control.size] ?? bySize[""] ?? [];
};

/* The phone widths every page is measured at; a computer keeps its own. */
const phoneWidths = [390, 360];

const measureAtEachWidth = async (
  page: Page,
  isMobile: boolean,
  measure: (width: number) => Promise<void>,
) => {
  const { height, width } = page.viewportSize()!;

  for (const next of isMobile ? phoneWidths : [width]) {
    await page.setViewportSize({ height, width: next });
    /* The page has laid itself out for the new width. */
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    await measure(next);
  }
};

/*
 * The surfaces on screen that are off their measure, each as one line. A
 * card, a head or a row may hold content that pads itself, so no padding is
 * always right, and any other padding is only the component's own.
 */
const readSurfaceMisses = (page: Page) =>
  page.evaluate(() => {
    const isWide = innerWidth >= 640;
    const side = isWide ? 24 : 20;
    const misses: string[] = [];
    const nameOf = (element: Element) =>
      (element.getAttribute("aria-label") ?? element.textContent ?? "")
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, 40);
    const px = (element: Element, property: string) =>
      Math.round(
        parseFloat(getComputedStyle(element).getPropertyValue(property)) * 2,
      ) / 2;
    const each = (
      slot: string,
      measures: (element: Element) => [string, number, number[]][],
    ) => {
      for (const element of document.querySelectorAll(
        `[data-slot="${slot}"]`,
      )) {
        if (!element.checkVisibility()) continue;

        for (const [what, found, wanted] of measures(element)) {
          if (wanted.includes(found)) continue;
          misses.push(
            `${slot} ${what} ${found}px, wants ${wanted.join(" or ")}px: "${nameOf(element)}"`,
          );
        }
      }
    };
    const paddings = (element: Element, wanted: number[]) =>
      ["top", "right", "bottom", "left"].map(
        (edge): [string, number, number[]] => [
          `padding-${edge}`,
          px(element, `padding-${edge}`),
          wanted,
        ],
      );
    const corners = (
      element: Element,
      wanted: number,
      edges = ["top", "bottom"],
    ) =>
      edges.map((edge): [string, number, number[]] => [
        `${edge} corner`,
        px(element, `border-${edge}-left-radius`),
        [wanted],
      ]);
    const titleOf = (element: Element, wanted: number) =>
      [
        ...element.querySelectorAll(
          ':is(h2, h3, [data-slot="sheet-title"], [data-slot="dialog-title"])',
        ),
      ]
        .filter((title) => !title.classList.contains("sr-only"))
        .slice(0, 1)
        .map((title): [string, number, number[]] => [
          "title",
          px(title, "font-size"),
          [wanted],
        ]);

    each("card", (card) => {
      const size = card.getAttribute("data-size");
      /* A start card and an offer draw their own frame. */
      if (!size) return [];
      return size === "sm"
        ? [...corners(card, 24), ...paddings(card, [0, 16])]
        : [...corners(card, 32), ...paddings(card, [0, side])];
    });
    each("section-head", (head) =>
      head.getAttribute("data-size") === "lg"
        ? titleOf(head, isWide ? 36 : 28)
        : titleOf(head, isWide ? 22 : 20),
    );
    each("settings-row", (row) => [
      ["padding-top", px(row, "padding-top"), [14]],
      ["padding-bottom", px(row, "padding-bottom"), [14]],
    ]);
    each("page-row", (row) => [
      ...corners(row, 14),
      ["padding-left", px(row, "padding-left"), [10]],
      ["least height", px(row, "min-height"), [64]],
    ]);
    each("sheet-content", (sheet) =>
      sheet.getAttribute("data-side") === "bottom"
        ? [
            ...corners(sheet, 24, ["top"]),
            ["width", px(sheet, "width"), [innerWidth]],
          ]
        : corners(sheet, 0),
    );
    each("overlay-header", (header) => [
      ["padding-left", px(header, "padding-left"), [0, side]],
      ...titleOf(header, 20),
    ]);
    each("overlay-close-room", (room) => [
      ["height", px(room, "height"), [44]],
      ...titleOf(room, 20),
    ]);
    each("overlay-body", (body) => [
      ["padding-left", px(body, "padding-left"), [side]],
      ["padding-top", px(body, "padding-top"), [16]],
    ]);
    each("overlay-footer", (footer) => [
      ["padding-left", px(footer, "padding-left"), [side]],
      ["padding-top", px(footer, "padding-top"), [12]],
    ]);
    each("tip-card", (tip) => corners(tip, 20));
    each("tip-body", (tip) => [...corners(tip, 15), ...paddings(tip, [12])]);

    return misses;
  });

/* Gathers every miss before failing, so one run names them all. */
const createMisses = () => {
  const misses = new Map<string, Set<string>>();

  return {
    add: (miss: string, where: string) =>
      misses.set(miss, (misses.get(miss) ?? new Set()).add(where)),
    expectNone: () =>
      expect(
        [...misses].map(([miss, where]) => `${miss}: ${[...where].join(", ")}`),
        "pieces off their size (see the voydex-components skill)",
      ).toEqual([]),
  };
};

type Misses = ReturnType<typeof createMisses>;

const addControlMisses = async (page: Page, where: string, misses: Misses) => {
  for (const control of await readControls(page)) {
    if (control.slot === "text-link" && control.size === "inline") continue;
    /* A page trail's picker is words, as the link beside it. */
    if (control.variant === "trail") continue;
    const expected = expectedFor(control);
    /* A link is words, not a pill. */
    const round = control.pill || control.slot === "text-link";
    if (expected.includes(control.height) && round) continue;

    misses.add(
      `${control.slot} ${control.size || "-"} ${control.height}px${round ? "" : " not a pill"}`,
      `${where} "${control.name}" (${control.variant || "-"}, wants ${expected.join(" or ")}px)`,
    );
  }
};

const addMisses = async (page: Page, where: string, misses: Misses) => {
  await addControlMisses(page, where, misses);
  for (const miss of await readSurfaceMisses(page)) misses.add(miss, where);
};

/*
 * A new device asks for its trainer over any page, and the test answers as
 * it waits (`passTrainerStep`): done once, first, so no page is measured
 * behind it.
 */
const openDevice = async (page: Page) => {
  await page.goto("/app");
  const saved = waitForAction(page);

  await expect(page.getByRole("navigation").first()).toBeVisible(forTheAnswer);
  await saved;
};

/*
 * Opens a page and waits until it stands: past the app's opening screen,
 * with its title drawn and its reads done.
 */
const openPage = async (page: Page, path: string) => {
  await page.goto(path, { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible(
    forTheAnswer,
  );
  await expect(page.locator("[role=status] [role=progressbar]")).toHaveCount(
    0,
    forTheAnswer,
  );
};

const checkPages = async (
  page: Page,
  isMobile: boolean,
  paths: readonly string[],
) => {
  const misses = createMisses();

  for (const path of paths) {
    await openPage(page, path);
    await measureAtEachWidth(page, isMobile, (width) =>
      addMisses(page, `${path} at ${width}`, misses),
    );
  }

  misses.expectNone();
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
  "/app/codex",
  "/app/codex/pokemon",
  "/app/codex/pokemon/pikachu",
  "/app/codex/games",
  "/app/codex/games/rb",
  "/app/codex/games/rb/pokedexes/kanto",
] as const;

/* The pages outside the app: the front page, logging in and the plain ones. */
const frontPages = [
  "/",
  "/login",
  "/forgot-password",
  "/reset-password",
  "/privacy",
  "/terms",
  "/team#AfEg9QXyXY7Uukq0-Q4QauOAM6CxhhALiCdhBIIKCHhiQSUBeA_gXeEbAuIIKGahDwK2A0hmILkDCgxwJU2lyIFRhbG9uAyo3sLm6PIAAy03t7ayuQAAaW6sWBJh4QZOBEpvaEBqDHwItl9Qh6Qa6BDmwZ0JeDKQHcmNLhWQZOA8MwokQQQA",
  "/no-such-page",
] as const;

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

/* Pages apart from the Play's, in parts that run beside each other. */
const pageGroups = {
  "the front door's": frontPages,
  "the app's": appPages.filter((path) => !path.startsWith("/app/codex")),
  "the Codex's": appPages.filter((path) => path.startsWith("/app/codex")),
};

for (const [whose, paths] of Object.entries(pageGroups)) {
  test(`every shared piece stands at its size on ${whose} pages @phone`, async ({
    isMobile,
    page,
  }) => {
    test.setTimeout(180_000);
    await openDevice(page);
    await checkPages(page, isMobile, paths);
  });
}

test("every shared piece stands at its size on a Play's pages @phone", async ({
  isMobile,
  page,
}) => {
  test.setTimeout(180_000);

  const playId = await startPlay(page, {
    game: "Pokémon Red, 1996",
    name: uniquePlayName("Same job"),
    partner: "Squirtle",
  });

  /* A Play fills the pages that list Plays too. */
  await checkPages(page, isMobile, [
    "/app",
    "/app/plays",
    ...playViews.map((view) => `/app/plays/play${view}?id=${playId}`),
  ]);
});

test("sheets and dialogs are all framed the same @phone", async ({
  isMobile,
  page,
}) => {
  test.setTimeout(180_000);

  const misses = createMisses();
  const playId = await startPlay(page, {
    game: "Pokémon Red, 1996",
    name: uniquePlayName("Same frame"),
    partner: "Squirtle",
  });
  const play = (view = "") => `/app/plays/play${view}?id=${playId}`;
  const openers: [string, () => Promise<void>][] = [
    [
      "/app/library?tab=presets",
      () => page.getByRole("button", { name: "Nuzlocke, 4 rules" }).click(),
    ],
    [
      "/app/library?tab=rules",
      () =>
        page
          .getByRole("region", { name: "Rules" })
          .getByRole("button")
          .first()
          .click(),
    ],
    [play("/team"), () => openAddPokemon(page)],
    [
      play("/team"),
      async () => {
        await page
          .getByRole("button", { name: /\bSquirtle\b.*, Active slot 1$/ })
          .click();
        /* A computer shows it beside the roster: its editor is the sheet. */
        if (!isMobile) {
          await page.getByRole("button", { name: "Edit Squirtle" }).click();
        }
      },
    ],
    [
      "/app/you",
      () => page.getByRole("button", { name: /^Offline data/ }).click(),
    ],
  ];

  for (const [path, open] of openers) {
    await openPage(page, path);
    await open();

    const overlay = page.locator(
      ':is([data-slot="sheet-content"], [data-slot="dialog-content"])',
    );
    await expect(overlay.first(), `an overlay on ${path}`).toBeVisible();
    await measureAtEachWidth(page, isMobile, (width) =>
      addMisses(page, `${path} at ${width}`, misses),
    );
  }

  misses.expectNone();
});

/* Moves the pointer on as a hand does: in steps, then a pixel more. */
const pointAt = async (page: Page, part: Locator) => {
  await part.scrollIntoViewIfNeeded();
  const box = (await part.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  await page.mouse.move(x, y, { steps: 8 });
  await page.mouse.move(x + 1, y + 1);
};

test("every tip card is drawn the same @phone", async ({ isMobile, page }) => {
  test.setTimeout(180_000);

  const misses = createMisses();
  /* A pointer opens the tips of what is under it, a finger those behind an "i". */
  const triggers = page.locator(
    isMobile
      ? '[data-slot="popover-trigger"]'
      : '[data-slot="tooltip-trigger"]',
  );
  const tip = page.locator('[data-slot="tip-card"]');
  const tipsAPage = 6;
  let opened = 0;

  await openDevice(page);

  for (const path of [
    "/app/codex/pokemon/gyarados?game=sv",
    "/app/codex/games/rb",
    "/app/planner?vg=rb",
  ]) {
    await openPage(page, path);
    const shown = triggers.filter({ visible: true });
    const count = Math.min(await shown.count(), tipsAPage);

    for (let index = 0; index < count; index += 1) {
      const trigger = shown.nth(index);

      if (isMobile) await trigger.click();
      else await pointAt(page, trigger);

      /* A bare name opens a tag, not a card. */
      const isCard = await tip
        .first()
        .waitFor({ timeout: 1000 })
        .then(() => true)
        .catch(() => false);

      if (isCard) {
        opened += 1;
        await measureAtEachWidth(page, isMobile, (width) =>
          addMisses(page, `${path} at ${width}`, misses),
        );
      }

      await page.keyboard.press("Escape");
      await page.mouse.move(0, 0);
      await expect(tip).toHaveCount(0);
    }
  }

  expect(opened, "tip cards opened").toBeGreaterThan(0);
  misses.expectNone();
});

/*
 * The top bar's own rule: the logo, the sections, the search and your icon are
 * one height on one line, and none has an outline or a band.
 */
test("everything on the top bar is one height with no edge", async ({
  page,
}) => {
  await openDevice(page);

  for (const width of [1280, 820]) {
    await page.setViewportSize({ height: 800, width });

    const items = await page.locator("[data-top-bar]").evaluate((bar) =>
      [
        ...bar.querySelectorAll(
          "a[aria-label='Voydex home'] > :first-child > :first-child, nav a, nav button, [data-control=button], button[aria-label=You]",
        ),
      ]
        .filter((item) => item.getClientRects().length > 0)
        .map((item) => {
          const { height, top } = item.getBoundingClientRect();
          const { borderTopColor, borderTopWidth, boxShadow } =
            getComputedStyle(item);

          return {
            edge:
              (parseFloat(borderTopWidth) > 0 &&
                borderTopColor !== "rgba(0, 0, 0, 0)") ||
              /* An empty shadow is written as see-through layers. */
              /(?:^|\s)(?!0px)-?[\d.]+px/.test(boxShadow),
            height,
            name: item.getAttribute("aria-label") ?? item.textContent ?? "logo",
            top,
          };
        }),
    );

    /* The logo, six sections, the search and you, at least. */
    expect(items.length, `items at ${width}`).toBeGreaterThanOrEqual(9);

    const [{ top }] = items;

    expect(items, `the bar at ${width}`).toEqual(
      items.map(({ name }) => ({ edge: false, height: 36, name, top })),
    );
  }
});

/* The measuring itself: a card, a row and a tip drawn off are all named. */
test("a surface drawn off its measure is named", async ({ page }) => {
  await openDevice(page);
  await page.evaluate(() => {
    document.querySelector("main")!.insertAdjacentHTML(
      "beforeend",
      `<div data-slot="card" data-size="sm" style="border-radius: 10px; padding: 16px">Off card</div>
       <div data-slot="settings-row" style="padding: 20px 0 14px">Off row</div>
       <div data-slot="tip-card" style="border-radius: 4px">Off tip</div>
       <div data-slot="card" data-size="sm" style="border-radius: 24px; padding: 0">Right card</div>`,
    );
  });

  expect(await readSurfaceMisses(page)).toEqual([
    'card top corner 10px, wants 24px: "Off card"',
    'card bottom corner 10px, wants 24px: "Off card"',
    'settings-row padding-top 20px, wants 14px: "Off row"',
    'tip-card top corner 4px, wants 20px: "Off tip"',
    'tip-card bottom corner 4px, wants 20px: "Off tip"',
  ]);
});
