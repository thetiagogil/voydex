import type { Locator, Page } from "@playwright/test";

/*
 * Where the parts of a component really sit, read from the page's own boxes
 * in pixels, so a test can hold two versions of one component to the same
 * places (a caught card and a missing one, a toast and its button). Looking
 * can't tell 8px from 9px; these can.
 */

export type CollectorTopLine = {
  /* The card's own size. */
  card: { height: number; width: number };
  /* The Play state or shiny mark, or null on a card without one. */
  mark: {
    /* From the panel's top-right corner's centre to the mark's centre. */
    fromCornerCentre: number;
    /* From the panel's right edge to the mark's. */
    fromPanelSide: number;
    /* From the panel's top edge to the mark's. */
    fromPanelTop: number;
    middle: number;
    size: number;
  } | null;
  /* The number's letters themselves, not their line's box. */
  number: {
    /* From the panel's left edge to the number's. */
    fromPanelSide: number;
    left: number;
    middle: number;
  };
  /* The light panel's corner radius. */
  panelRadius: number;
};

/* Measures a collector card's top line: its number and the mark across from it. */
export const measureCollectorTopLine = (card: Locator) =>
  card.evaluate(async (root): Promise<CollectorTopLine> => {
    /* A card just marked is still popping: measure it once it is still. */
    await Promise.all(
      [root, ...root.querySelectorAll("*"), ...ancestorsOf(root)]
        .flatMap((element) => element.getAnimations())
        .map((animation) => animation.finished.catch(() => undefined)),
    );

    function ancestorsOf(element: Element) {
      const ancestors: Element[] = [];

      for (let up = element.parentElement; up; up = up.parentElement) {
        ancestors.push(up);
      }

      return ancestors;
    }

    const line = root.querySelector<HTMLElement>(
      "[data-slot=collector-top-line]",
    );
    const number = line?.firstElementChild as HTMLElement | null | undefined;
    const panel = line?.parentElement;

    if (!line || !number || !panel) throw new Error("no top line on the card");

    const cardBox = root.getBoundingClientRect();
    const panelBox = panel.getBoundingClientRect();
    const numberBox = number.getBoundingClientRect();
    const radius = parseFloat(getComputedStyle(panel).borderTopRightRadius);

    /* The letters' own height: the baseline from an empty box, the rest from the font. */
    const probe = document.createElement("span");

    probe.style.cssText = "display:inline-block;width:0;height:0";
    number.append(probe);
    const baseline = probe.getBoundingClientRect().bottom;

    probe.remove();
    const style = getComputedStyle(number);
    const context = document.createElement("canvas").getContext("2d")!;

    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const ink = context.measureText(number.textContent ?? "");
    const markBox = root
      .querySelector("[data-corner=inside-top-right] > *")
      ?.getBoundingClientRect();
    const round = (value: number) => Math.round(value * 100) / 100;

    return {
      card: { height: round(cardBox.height), width: round(cardBox.width) },
      mark: markBox
        ? {
            fromCornerCentre: round(
              Math.hypot(
                (markBox.left + markBox.right) / 2 - (panelBox.right - radius),
                (markBox.top + markBox.bottom) / 2 - (panelBox.top + radius),
              ),
            ),
            fromPanelSide: round(panelBox.right - markBox.right),
            fromPanelTop: round(markBox.top - panelBox.top),
            middle: round((markBox.top + markBox.bottom) / 2 - cardBox.top),
            size: round(markBox.width),
          }
        : null,
      number: {
        fromPanelSide: round(numberBox.left - panelBox.left),
        left: round(numberBox.left - cardBox.left),
        middle: round(
          baseline -
            (ink.actualBoundingBoxAscent - ink.actualBoundingBoxDescent) / 2 -
            cardBox.top,
        ),
      },
      panelRadius: radius,
    };
  });

/* How far a toast's button is from the toast's end, its top and its bottom. */
export const measureToastButton = (page: Page) =>
  page
    .locator("[data-sonner-toast]")
    .filter({ has: page.locator("[data-button]") })
    .first()
    .evaluate((toast) => {
      const toastBox = toast.getBoundingClientRect();
      const buttonBox = toast
        .querySelector("[data-button]")!
        .getBoundingClientRect();
      const round = (value: number) => Math.round(value * 100) / 100;

      return {
        fromBottom: round(toastBox.bottom - buttonBox.bottom),
        fromEnd: round(toastBox.right - buttonBox.right),
        fromTop: round(buttonBox.top - toastBox.top),
      };
    });
