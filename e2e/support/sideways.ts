import type { Page } from "@playwright/test";

/*
 * Every part of the page that scrolls sideways: something wider than the box
 * that holds it, in a box that lets it scroll. A phone's switchers and rows
 * show all they have or become a menu, so a page lists none. A table is the
 * one thing allowed to (`table` and what wraps it are left out).
 */
export const findSidewaysScrollers = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        "main *, [data-phone-title-bar] *",
      ),
    ]
      .filter((element) => {
        const { overflowX } = getComputedStyle(element);

        return (
          (overflowX === "auto" || overflowX === "scroll") &&
          element.scrollWidth > element.clientWidth + 1 &&
          element.getClientRects().length > 0 &&
          !element.querySelector("table") &&
          !element.closest("table")
        );
      })
      .map(
        (element) =>
          `${element.tagName.toLowerCase()}[${element.getAttribute("aria-label") ?? element.className.slice(0, 60)}] ${element.scrollWidth}>${element.clientWidth}`,
      ),
  );

/*
 * Every part of the page that scrolls sideways and ends in a hard cut: one
 * not drawn with the `scroll-fade` mask, or whose marked ends
 * (`data-fade-start`, `data-fade-end`) don't match where there is more to
 * scroll. A table is left out, as above.
 */
export const findUnfadedScrollers = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("body *")]
      .filter((element) => {
        const { maskImage, overflowX } = getComputedStyle(element);

        if (
          (overflowX !== "auto" && overflowX !== "scroll") ||
          element.scrollWidth <= element.clientWidth + 1 ||
          element.getClientRects().length === 0 ||
          element.querySelector("table") ||
          element.closest("table")
        ) {
          return false;
        }

        const maxScroll = element.scrollWidth - element.clientWidth;
        const moreBefore = element.scrollLeft > 1;
        const moreAfter = element.scrollLeft < maxScroll - 1;

        return (
          !maskImage.includes("linear-gradient") ||
          element.hasAttribute("data-fade-start") !== moreBefore ||
          element.hasAttribute("data-fade-end") !== moreAfter
        );
      })
      .map(
        (element) =>
          `${element.tagName.toLowerCase()}[${element.getAttribute("aria-label") ?? element.className.slice(0, 60)}] ${element.scrollWidth}>${element.clientWidth}`,
      ),
  );
