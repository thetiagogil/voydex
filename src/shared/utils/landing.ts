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
 * Lands on the item a link points at (`#moment-…`), the one way for every
 * jump that sends you to one item among many. A page's items are drawn
 * from the device after the browser has looked for the anchor, so the page
 * calls this once they are drawn: it brings the item into the middle of the
 * view, at once, gives it focus (a screen reader reads it) and marks it
 * with the blue ring of every pick until your next tap or key. Only an
 * element marked with `landingProps` is landed on, so a section's anchor
 * (`#learnset`) keeps its own behaviour. Returns the element it landed on.
 */
export const landOnHash = (root: Document = document): HTMLElement | null => {
  const id = decodeURIComponent(root.location?.hash.slice(1) ?? "");
  const target = id ? root.getElementById(id) : null;

  if (!target?.hasAttribute(landingAttribute)) {
    return null;
  }

  root
    .querySelectorAll(`[${landedAttribute}]`)
    .forEach((element) => element.removeAttribute(landedAttribute));
  target.setAttribute(landedAttribute, "");
  target.scrollIntoView({ block: "center" });
  target.focus({ preventScroll: true });

  const view = root.defaultView;
  const clear = () => {
    target.removeAttribute(landedAttribute);
    view?.removeEventListener("pointerdown", clear, true);
    view?.removeEventListener("keydown", clear, true);
  };

  view?.addEventListener("pointerdown", clear, true);
  view?.addEventListener("keydown", clear, true);

  return target;
};
