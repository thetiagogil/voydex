/* The attribute a page puts on what a link may land on (`landingProps`). */
const landingAttribute = "data-landing";
/* Set on it while it is the one you were sent to (`landed-ring` draws it). */
const landedAttribute = "data-landed";

/*
 * What a link can land on: its anchor, and the marks that let `useLanding`
 * find it and hand it focus. Spread on the item's outer element.
 */
export const landingProps = (id: string | undefined) =>
  id ? ({ id, [landingAttribute]: "", tabIndex: -1 } as const) : ({} as const);

/*
 * How long the ring holds, then how long until it is gone: a little longer
 * than its fade (700ms in `landed-ring`), so it is never cut short.
 */
export const landedHoldMs = 1600;
export const landedFadeMs = 900;

/* The timers of the latest landing, so a new one starts clean. */
let landedTimers: ReturnType<typeof setTimeout>[] = [];

/*
 * Lands on the item a link points at (`#moment-…`), the one way for every
 * jump that sends you to one item among many. A page's items are drawn
 * from the device after the browser has looked for the anchor, so the page
 * calls this once they are drawn: it brings the item into the middle of the
 * view, at once, gives it focus (a screen reader reads it) and marks it
 * with the blue ring of every pick, which holds a moment and fades away,
 * as a phone does when it takes you to one message. On Motion None it holds
 * as long, then goes at once. Only an element marked with `landingProps` is
 * landed on, so a section's anchor (`#learnset`) keeps its own behaviour.
 * Returns the element it landed on.
 */
export const landOnHash = (root: Document = document): HTMLElement | null => {
  const id = decodeURIComponent(root.location?.hash.slice(1) ?? "");
  const target = id ? root.getElementById(id) : null;

  if (!target?.hasAttribute(landingAttribute)) {
    return null;
  }

  landedTimers.forEach(clearTimeout);
  root
    .querySelectorAll(`[${landedAttribute}]`)
    .forEach((element) => element.removeAttribute(landedAttribute));
  target.setAttribute(landedAttribute, "");
  target.scrollIntoView({ block: "center" });
  target.focus({ preventScroll: true });
  landedTimers = [
    /* `landed-ring` fades the ring out while it says "fading". */
    setTimeout(
      () => target.setAttribute(landedAttribute, "fading"),
      landedHoldMs,
    ),
    setTimeout(
      () => target.removeAttribute(landedAttribute),
      landedHoldMs + landedFadeMs,
    ),
  ];

  return target;
};
