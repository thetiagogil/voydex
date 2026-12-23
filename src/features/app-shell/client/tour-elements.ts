import type { TourStep } from "@/features/app-shell/utils/tour-parts";

/* Drawn where you can see it: not hidden, folded away or kept for later. */
const isShown = (element: Element) => {
  const { height, width, x } = element.getBoundingClientRect();

  return (
    height > 0 &&
    width > 0 &&
    x < window.innerWidth &&
    x + width > 0 &&
    !element.closest("[inert]") &&
    (element.checkVisibility?.({
      opacityProperty: true,
      visibilityProperty: true,
    }) ??
      true)
  );
};

/* The element a step points at, or null when this screen doesn't have it. */
export const findTourElement = ({ firstLink, target }: TourStep) => {
  for (const match of document.querySelectorAll(`[data-tour~="${target}"]`)) {
    const element = firstLink ? match.querySelector("a") : match;

    if (element && isShown(element)) return element;
  }

  return null;
};

/* Something else is asking for attention, so the tour waits. */
export const isPageBusy = () =>
  document.querySelector(
    "[role='dialog']:not([data-tour-card]), [role='alertdialog'], [role='menu']",
  ) !== null;
