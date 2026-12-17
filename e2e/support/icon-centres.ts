import type { Locator } from "@playwright/test";

/*
 * How far each icon beside words sits from the middle of those words, in
 * pixels: the middle of the drawing's own ink against the middle of the
 * capitals and digits on its line (from the baseline up to the cap height).
 * Positive is lower. An icon standing alone (a close button, a marker) has
 * no words on its line and is left out.
 */
export type IconCentre = {
  /* The drawn icon's name or the library icon's class. */
  icon: string;
  /* Its words, cut short. */
  text: string;
  /* Icon middle minus text middle: positive when the icon sits lower. */
  offset: number;
};

/* Every icon beside words inside `scope` (a page's body, a card, a sheet). */
export const measureIconCentres = (scope: Locator) =>
  scope.evaluate((root) => {
    const icons = [
      ...root.querySelectorAll<SVGSVGElement>(
        "svg[data-drawn-icon], svg.lucide",
      ),
    ];
    const context = document.createElement("canvas").getContext("2d")!;
    const round = (value: number) => Math.round(value * 100) / 100;
    const results: IconCentre[] = [];

    for (const svg of icons) {
      const box = svg.getBoundingClientRect();

      if (!box.height || !svg.checkVisibility()) continue;

      /* The drawing's own ink, from its shapes, in page pixels. */
      const ink = svg.getBBox();
      const matrix = svg.getScreenCTM();

      if (!matrix || !ink.height) continue;
      const inkMiddle = matrix.d * (ink.y + ink.height / 2) + matrix.f;

      /* The nearest words on its line: text in the same row as the icon. */
      let words: { middle: number; text: string } | null = null;
      let distance = Infinity;

      for (
        let row: Element | null = svg.parentElement, depth = 0;
        row && depth < 2 && !words;
        row = row.parentElement, depth += 1
      ) {
        const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);

        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent?.trim() ?? "";
          const holder = node.parentElement;

          if (!text || !holder || holder.closest("svg, .sr-only")) continue;

          const range = document.createRange();

          range.selectNodeContents(node);
          /* Words hidden for screen readers only (a 1px box) are not beside it. */
          const rects = [...range.getClientRects()].filter(
            (rect) => rect.width > 1 && rect.height > 1,
          );

          for (const rect of rects) {
            /* Words on another line are not its words. */
            if (rect.bottom < box.top || rect.top > box.bottom) continue;

            const style = getComputedStyle(holder);

            context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const metrics = context.measureText("H");
            /* The text box starts at the font's ascent above the baseline. */
            const baseline =
              rect.top + Math.round(metrics.fontBoundingBoxAscent);
            const middle = baseline - metrics.actualBoundingBoxAscent / 2;
            /* Words above or below it, across the same columns, are not beside it. */
            const gap =
              rect.left >= box.right - 0.5
                ? rect.left - box.right
                : box.left >= rect.right - 0.5
                  ? box.left - rect.right
                  : Infinity;

            if (gap < distance) {
              distance = gap;
              words = { middle, text: text.slice(0, 24) };
            }
          }
        }
      }

      /* Only words right beside it: an icon across a card from its text is alone. */
      if (!words || distance > 12) continue;

      results.push({
        icon:
          svg.dataset.drawnIcon ??
          [...svg.classList].find(
            (name) => name.startsWith("lucide-") && name !== "lucide-icon",
          ) ??
          "lucide",
        offset: round(inkMiddle - words.middle),
        text: words.text,
      });
    }

    return results;
  });

/*
 * The icons more than half a pixel off their words' middle, each as
 * "icon beside words: offset", so a failing test names what to fix.
 */
export const findOffCentreIcons = async (scope: Locator) =>
  (await measureIconCentres(scope))
    .filter(({ offset }) => Math.abs(offset) > 0.5)
    .map(({ icon, offset, text }) => `${icon} beside "${text}": ${offset}px`);

/*
 * Where each piece of words inside `scope` stands, as the baseline of its
 * first line in page pixels, so a row's name and its counts can be held to
 * one line.
 */
export const measureBaselines = (scope: Locator) =>
  scope.evaluate((root) => {
    const context = document.createElement("canvas").getContext("2d")!;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const baselines: { baseline: number; text: string }[] = [];

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim() ?? "";
      const holder = node.parentElement;

      if (!text || !holder || holder.closest(".sr-only")) continue;
      const range = document.createRange();

      range.selectNodeContents(node);
      const rect = [...range.getClientRects()].find(
        (box) => box.width > 1 && box.height > 1,
      );

      if (!rect) continue;
      const style = getComputedStyle(holder);

      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      baselines.push({
        baseline:
          Math.round(
            (rect.top +
              Math.round(context.measureText("H").fontBoundingBoxAscent)) *
              100,
          ) / 100,
        text,
      });
    }

    return baselines;
  });
