import fs from "node:fs";

import { expect, test, type Page } from "../support/test";

import { forTheAnswer } from "../support/actions";
import { startPlay, uniquePlayName } from "../support/plays";

/*
 * The same job is drawn the same on every page (#516): every shared control
 * and label, found by its `data-control` (a trigger wrapping it renames its
 * `data-slot`), is measured as drawn and must stand
 * at its size's height and be a pill. Buttons are 28, 36 or 48px by their
 * size, chips and fields 36 or 48px, tags 28 or 36px, badges 24 or 28px,
 * a link on its own line 36px;
 * the same on a phone, where a tap reaches past what is drawn. The
 * voydex-components skill lists the sizes. Today's known misses are in
 * `scripts/design/control-looks-allow.json` (`measured`), each with what
 * removes it; a miss there that no longer shows fails too, so the list
 * only shrinks.
 */

type Measured = {
  height: number;
  name: string;
  pill: boolean;
  size: string;
  slot: string;
  variant: string;
};

type AllowedMeasure = {
  height: number;
  removedBy: string;
  size: string;
  slot: string;
  /* The miss is a corner that is not round, at a right height or not. */
  notPill?: boolean;
  viewport: "desktop" | "phone";
};

const allowList = JSON.parse(
  fs.readFileSync("scripts/design/control-looks-allow.json", "utf8"),
) as { measured?: AllowedMeasure[] };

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
      const measure = (element: Element, slot: string) => {
        const box = element.getBoundingClientRect();
        const radius = parseFloat(
          getComputedStyle(element).borderTopLeftRadius,
        );
        found.push({
          height: round(Math.max(box.height, asked(element, slot))),
          name: nameOf(element),
          pill: radius >= box.height / 2 - 0.5,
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

const allowKey = (entry: AllowedMeasure) =>
  `${entry.slot} ${entry.size || "-"} ${entry.height}px${entry.notPill ? " not a pill" : ""}`;

const checkPages = async (
  page: Page,
  viewport: "desktop" | "phone",
  paths: readonly string[],
) => {
  const misses = new Map<string, string[]>();

  for (const path of paths) {
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible(
      forTheAnswer,
    );

    const controls = await readControls(page);
    for (const control of controls) {
      if (control.slot === "text-link" && control.size === "inline") continue;
      /* A page trail's picker is words, as the link beside it. */
      if (control.variant === "trail") continue;
      const expected = expectedFor(control);
      const wrongHeight = !expected.includes(control.height);
      /* A link is words, not a pill. */
      const round = control.pill || control.slot === "text-link";
      if (!wrongHeight && round) continue;

      const key = `${control.slot} ${control.size || "-"} ${control.height}px${round ? "" : " not a pill"}`;
      misses.set(key, [
        ...(misses.get(key) ?? []),
        `${path} "${control.name}" (${control.variant || "-"}, wants ${expected.join(" or ")}px)`,
      ]);
    }
  }

  const allowed = (allowList.measured ?? []).filter(
    (entry) => entry.viewport === viewport,
  );
  const allowedKeys = new Set(allowed.map(allowKey));
  const unexpected = [...misses].filter(([key]) => !allowedKeys.has(key));

  expect(
    unexpected.map(
      ([key, where]) => `${key}: ${[...new Set(where)].join(", ")}`,
    ),
    "controls off their size (see the voydex-components skill)",
  ).toEqual([]);

  return [...misses.keys()];
};

/* The app's own pages, without a Play and with one. */
const appPages = [
  "/app",
  "/app/plays",
  "/app/plans",
  "/app/planner?vg=rb",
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

test("every shared control stands at its size on every page @phone", async ({
  page,
}) => {
  test.setTimeout(300_000);

  const viewport =
    (page.viewportSize()?.width ?? 0) < 768 ? "phone" : "desktop";
  const playId = await startPlay(page, {
    game: "Pokémon Red, 1996",
    name: uniquePlayName("Same job"),
    partner: "Squirtle",
  });

  const seen = await checkPages(page, viewport, [
    "/login",
    ...appPages,
    ...playViews.map((view) => `/app/plays/play${view}?id=${playId}`),
  ]);

  /* A known miss that no longer shows comes off the list. */
  const stale = (allowList.measured ?? [])
    .filter((entry) => entry.viewport === viewport)
    .map(allowKey)
    .filter((key) => !seen.includes(key));

  expect(stale, "allowed misses that no longer show").toEqual([]);
});
