import type { Page } from "@playwright/test";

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
