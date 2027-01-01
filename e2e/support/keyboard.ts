import { expect, type Locator, type Page } from "@playwright/test";

type Stop = { name: string; problems: string[] };

/*
 * Where focus is after a real key press, and what is wrong with it: no
 * focus ring drawn (on it, inside it, or on the card round it), off the
 * screen, or under something else, such as a pinned bar. Null once Tab has
 * left the page.
 */
const readStop = (page: Page): Promise<Stop | null> =>
  page.evaluate(() => {
    const focused = document.activeElement;

    if (!(focused instanceof HTMLElement) || focused === document.body) {
      return null;
    }

    const hasRing = (element: Element, pseudo?: string) => {
      const style = getComputedStyle(element, pseudo);

      return (
        !(pseudo && style.content === "none") &&
        ((style.outlineStyle !== "none" &&
          parseFloat(style.outlineWidth) >= 2) ||
          /0px 0px 0px 3px/.test(style.boxShadow))
      );
    };
    const around: Element[] = [
      focused,
      ...[...focused.querySelectorAll("*")].slice(0, 60),
    ];

    for (
      let parent = focused.parentElement, step = 0;
      parent && step < 5;
      parent = parent.parentElement, step += 1
    ) {
      around.push(parent);
    }

    /*
     * A road on a region's map is as thin as its line: it is where a piece
     * laid along it is, the one that shows if one does.
     */
    const pieces =
      focused.closest("[data-map-place]") &&
      getComputedStyle(focused).pointerEvents === "none"
        ? [...focused.children]
        : [];
    const shownPiece = pieces.find((piece) => {
      const { height, left, top, width } = piece.getBoundingClientRect();
      const hit = document.elementFromPoint(left + width / 2, top + height / 2);

      return hit !== null && focused.contains(hit);
    });
    const box = (shownPiece ?? pieces[0] ?? focused).getBoundingClientRect();
    const isOff =
      box.width < 4 ||
      box.height < 4 ||
      box.bottom <= 0 ||
      box.right <= 0 ||
      box.top >= window.innerHeight ||
      box.left >= window.innerWidth;
    /* Read near its top, which is what a pinned bar covers first. */
    const shown = document.elementFromPoint(
      Math.min(Math.max(box.left + box.width / 2, 0), window.innerWidth - 1),
      Math.min(
        Math.max(box.top + Math.min(box.height / 2, 24), 0),
        window.innerHeight - 1,
      ),
    );
    const problems = [
      !around.some(
        (element) =>
          hasRing(element) ||
          hasRing(element, "::before") ||
          hasRing(element, "::after"),
      ) && "no focus ring",
      isOff && "off the screen",
      !isOff &&
        !(
          shown &&
          (focused.contains(shown) ||
            shown.contains(focused) ||
            /* A road's ring is drawn over all else on its map, and lets the towns under it be tapped. */
            (focused.querySelector(":scope > [data-focus-ring]") &&
              focused.closest('[data-slot="region-map"]')?.contains(shown)) ||
            /* A mark on the card's own corner. */
            shown.closest("li")?.contains(focused))
        ) &&
        "covered",
    ].filter((problem) => typeof problem === "string");

    return {
      name: `${focused.tagName.toLowerCase()} "${(
        focused.getAttribute("aria-label") ??
        focused.textContent ??
        ""
      )
        .trim()
        .slice(0, 40)}"`,
      problems,
    };
  });

/*
 * Tabs through the page and part of the way back, the way someone without a
 * mouse does, and returns every stop with something wrong.
 */
export const findKeyboardProblems = async (page: Page, stops: number) => {
  const found: string[] = [];
  const walk = async (key: "Shift+Tab" | "Tab", presses: number) => {
    let reached = 0;

    for (let press = 0; press < presses; press += 1) {
      await page.keyboard.press(key);
      const stop = await readStop(page);

      if (!stop) break;

      reached += 1;
      if (stop.problems.length) {
        found.push(`${key} ${stop.name}: ${stop.problems.join(", ")}`);
      }
    }

    return reached;
  };
  const reached = await walk("Tab", stops);

  expect(reached, "Tab reaches the page's controls").toBeGreaterThan(3);
  await walk("Shift+Tab", Math.min(reached, 12));

  return found;
};

/* Presses a control the way the keyboard does. */
export const pressEnterOn = async (page: Page, control: Locator) => {
  await control.focus();
  await page.keyboard.press("Enter");
};
