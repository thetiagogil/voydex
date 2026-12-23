/* The hole cut in the dim round something with a tip, in window pixels. */
export type TipMark = {
  height: number;
  radius: number;
  width: number;
  x: number;
  y: number;
};

/* The room between a lit thing and its ring. */
const markPadding = 4;
/* Words have hardly a corner of their own; their hole still reads round. */
const markMinRadius = 8;

type Box = { height: number; left: number; top: number; width: number };

/*
 * The hole for one box of a lit thing: a little bigger than it, with its own
 * corner carried outwards, never rounder than a pill.
 */
export const getTipMark = (box: Box, radius: number): TipMark => {
  const height = box.height + markPadding * 2;
  const width = box.width + markPadding * 2;

  return {
    height,
    radius: Math.min(
      Math.max(radius + markPadding, markMinRadius),
      height / 2,
      width / 2,
    ),
    width,
    x: box.left - markPadding,
    y: box.top - markPadding,
  };
};

const getCornerRadius = (element: Element) =>
  Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;

/*
 * What gets lit. With a mouse, everything that says more under the pointer.
 * With no hover (a phone), only what a tap opens: the rest would be a
 * promise the screen can't keep.
 */
export const getTipSelector = (canHover: boolean) =>
  canHover ? "[data-tip]" : '[data-tip="press"]';

/* Whether a point of the window shows this element, with nothing over it. */
const isOnTop = (element: Element, x: number, y: number) => {
  const hit = document.elementFromPoint(x, y);

  return hit !== null && element.contains(hit);
};

/*
 * Toasts, the mode's own among them, stay bright: they sit under the dim
 * with the rest of the app, so each gets a hole of its own size, no ring.
 * One behind a sheet gets none.
 */
export const findToastHoles = () => {
  const holes: TipMark[] = [];

  for (const toast of document.querySelectorAll("[data-sonner-toast]")) {
    const { height, left, top, width } = toast.getBoundingClientRect();

    if (!isOnTop(toast, left + width / 2, top + height / 2)) continue;

    holes.push({
      height,
      radius: Math.min(getCornerRadius(toast), height / 2),
      width,
      x: left,
      y: top,
    });
  }

  return holes;
};

/*
 * The marks of everything with a tip that is really on screen: something
 * covered (under the bottom bar, behind a sheet) can't be opened, so it
 * isn't lit.
 */
export const findTipMarks = (selector: string) => {
  const marks: TipMark[] = [];

  for (const element of document.querySelectorAll<HTMLElement>(selector)) {
    if (element.checkVisibility?.({ opacityProperty: true }) === false) {
      continue;
    }

    const radius = getCornerRadius(element);

    /* Words that wrap have a box for each line. */
    for (const box of element.getClientRects()) {
      const left = Math.max(box.left, 0);
      const right = Math.min(box.right, window.innerWidth);
      const top = Math.max(box.top, 0);
      const bottom = Math.min(box.bottom, window.innerHeight);

      if (right - left < 4 || bottom - top < 4) continue;

      if (isOnTop(element, (left + right) / 2, (top + bottom) / 2)) {
        marks.push(getTipMark(box, radius));
      }
    }
  }

  return marks;
};
