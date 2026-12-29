import type { Locator, Page } from "@playwright/test";

/*
 * Every control on the page a thumb can't hit well on a phone
 * (docs/app/design-system.md, Phones), with what it takes as `WxH`.
 *
 * By default: under 44px tall, by its box and its reach (an `::after`
 * layer). Words that go somewhere (a link that looks like text) keep their
 * line's height.
 *
 * With `hitTest`, as a Play's screens are held (#417): under 44px either
 * way by what the browser hits, walking out from each control's centre
 * while the browser still finds it, so a reach counts and a neighbour's
 * reach that covers it does not. Only a link inside a line of text keeps
 * its line's height. A control the page keeps under something else (a
 * pinned bar) is measured by its box and its reach.
 *
 * Either way a row of small marks (`data-small-marks`: the activity
 * squares) keeps its marks small, and a road on a map takes a 24px tap.
 */
export const findSmallTaps = (
  page: Page,
  { hitTest = false }: { hitTest?: boolean } = {},
) =>
  page.evaluate((hitTest) => {
    const selector =
      "button, a[href], input:not([type=hidden]), textarea, select, summary, [role=tab], [role=combobox], [role=switch], [role=checkbox], [role=radio]";
    const small: string[] = [];
    const { scrollX, scrollY } = window;
    /* Walked in quarter pixels: a 44px tap reads at least 43.5. */
    const step = 0.25;

    const isMadeOfPieces = (style: CSSStyleDeclaration) =>
      style.pointerEvents === "none";

    /* The box and its `::after` reach, placed from inside the control's outline. */
    const measureByBox = (element: HTMLElement) => {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      const after = getComputedStyle(element, "::after");
      let width = box.width;
      let height = box.height;

      if (after.content !== "none" && after.position === "absolute") {
        let anchor: HTMLElement | null = element;

        if (style.position === "static") {
          anchor = element.parentElement;

          while (anchor && getComputedStyle(anchor).position === "static") {
            anchor = anchor.parentElement;
          }
        }

        const reachBox = anchor ?? element;

        width = Math.max(
          width,
          reachBox.clientWidth -
            (Number.parseFloat(after.left) || 0) -
            (Number.parseFloat(after.right) || 0),
        );
        height =
          reachBox.clientHeight -
          (Number.parseFloat(after.top) || 0) -
          (Number.parseFloat(after.bottom) || 0);
      }

      return { height, width };
    };

    const measureByHits = (element: HTMLElement) => {
      element.scrollIntoView({ block: "center", inline: "center" });
      const box = element.getBoundingClientRect();
      const centreX = box.x + box.width / 2;
      const centreY = box.y + box.height / 2;
      const hits = (x: number, y: number) => {
        const hit = document.elementFromPoint(x, y);

        return Boolean(hit && element.contains(hit));
      };

      if (!hits(centreX, centreY)) {
        return measureByBox(element);
      }

      const reach = (stepX: number, stepY: number) => {
        let distance = 0;

        while (
          distance < 60 &&
          hits(
            centreX + stepX * (distance + step),
            centreY + stepY * (distance + step),
          )
        ) {
          distance += step;
        }

        return distance;
      };

      return {
        height: reach(0, -1) + reach(0, 1),
        width: reach(-1, 0) + reach(1, 0),
      };
    };

    for (const element of document.querySelectorAll<HTMLElement>(selector)) {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);

      if (!box.width || !box.height || style.visibility === "hidden") continue;
      /* Off screen in a section the browser hasn't laid out yet. */
      if (!element.checkVisibility({ contentVisibilityAuto: true })) continue;
      if (element.closest("[aria-hidden=true], [inert], [data-small-marks]")) {
        continue;
      }

      const looksLikeText = hitTest
        ? element.tagName === "A" && style.display === "inline"
        : element.tagName === "A" &&
          style.backgroundColor === "rgba(0, 0, 0, 0)" &&
          style.borderTopWidth === "0px";

      if (looksLikeText) continue;

      /*
       * A road on a region's map is as thin as its line and takes its taps
       * from the pieces laid along it. Its size is the map's own rule, a
       * square of 24px (`region-map-taps.ts`).
       */
      if (element.closest("[data-map-place]") && isMadeOfPieces(style)) {
        const takesATap = [...element.children].some((piece) => {
          const { height, width } = piece.getBoundingClientRect();

          return height >= 23.5 && width >= 23.5;
        });

        if (takesATap) continue;
      }

      const { height, width } = hitTest
        ? measureByHits(element)
        : measureByBox(element);

      if (height < 43.5 || (hitTest && width < 43.5)) {
        const name = (
          element.getAttribute("aria-label") ??
          element.textContent ??
          ""
        )
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 40);

        small.push(
          `${Math.round(width)}x${Math.round(height)} ${element.tagName.toLowerCase()} "${name}"`,
        );
      }
    }

    window.scrollTo(scrollX, scrollY);

    return small;
  }, hitTest);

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
