import type { Locator, Page } from "@playwright/test";

/*
 * Every control on the page a thumb can't hit well: under 44px tall on a
 * phone (docs/app/design-system.md, Phones). A control's reach counts where
 * it stretches its tap with an `::after` layer. Words that go somewhere
 * (a link that looks like text) keep their line's height, and a row of
 * small marks (`data-small-marks`: the stamp card, a folded chapter's
 * stops, the activity squares) keeps its marks small.
 */
export const findSmallTaps = (page: Page) =>
  page.evaluate(() => {
    const selector =
      "button, a[href], input:not([type=hidden]), textarea, select, summary, [role=tab], [role=combobox], [role=switch], [role=checkbox], [role=radio]";
    const small: string[] = [];

    for (const element of document.querySelectorAll<HTMLElement>(selector)) {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);

      if (!box.width || !box.height || style.visibility === "hidden") continue;
      /* Off screen in a section the browser hasn't laid out yet. */
      if (!element.checkVisibility({ contentVisibilityAuto: true })) continue;
      if (element.closest("[aria-hidden=true], [inert], [data-small-marks]")) {
        continue;
      }

      const looksLikeText =
        element.tagName === "A" &&
        style.backgroundColor === "rgba(0, 0, 0, 0)" &&
        style.borderTopWidth === "0px";

      if (looksLikeText) continue;

      let height = box.height;
      const after = getComputedStyle(element, "::after");

      if (after.content !== "none" && after.position === "absolute") {
        let anchor: HTMLElement | null = element;

        if (style.position === "static") {
          anchor = element.parentElement;

          while (anchor && getComputedStyle(anchor).position === "static") {
            anchor = anchor.parentElement;
          }
        }

        /* The layer is placed from inside its anchor's outline. */
        height =
          (anchor ?? element).clientHeight -
          (Number.parseFloat(after.top) || 0) -
          (Number.parseFloat(after.bottom) || 0);
      }

      if (height < 43.5) {
        const name = (
          element.getAttribute("aria-label") ??
          element.textContent ??
          ""
        )
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 40);

        small.push(
          `${Math.round(height)}px ${element.tagName.toLowerCase()} "${name}"`,
        );
      }
    }

    return small;
  });

/*
 * What a control takes as a tap, by asking the browser what it hits: from
 * the control's centre, how far it reaches across and down while the
 * browser still finds the control (its `::after` reach included). Counted in
 * half pixels, so a 45px reach reads 45 or 46.
 */
export const measureTapArea = (control: Locator) =>
  control.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const centreX = box.x + box.width / 2;
    const centreY = box.y + box.height / 2;
    const hits = (x: number, y: number) => {
      const hit = document.elementFromPoint(x, y);

      return Boolean(hit && element.contains(hit));
    };
    const reach = (stepX: number, stepY: number) => {
      let distance = 0;

      while (
        distance < 60 &&
        hits(
          centreX + stepX * (distance + 0.5),
          centreY + stepY * (distance + 0.5),
        )
      ) {
        distance += 0.5;
      }

      return distance;
    };

    return {
      height: reach(0, -1) + reach(0, 1),
      width: reach(-1, 0) + reach(1, 0),
    };
  });
