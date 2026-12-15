/*
 * What shows past the page's ends when it is pulled further than it goes
 * (the rubber band on a Mac trackpad and on phones). Browsers paint that
 * with the root's colour, one colour for every edge, so the root takes the
 * red of the bar's strip while you are in the page's top half and the wall's
 * colour past it: pulling down at the top shows red above the bar, pulling
 * up at the bottom shows the wall.
 *
 * Where a scrollbar takes room (Windows, a Mac with a mouse), the root's
 * colour also fills the scrollbar's room whenever no scrollbar is drawn in
 * it (a page too short to scroll, a dialog or menu holding the page still).
 * There the root keeps the scrollbar track's colour instead
 * (`scrollbarRoomAttribute`), so that strip never turns red.
 */

/* Set on <html> while the bottom half is in view. */
export const pageEndAttribute = "data-page-end";

type PagePosition = {
  scrollHeight: number;
  scrollY: number;
  viewportHeight: number;
};

/*
 * Whether the bottom of the page is the nearer end. Safari reports the pull
 * itself (above 0 at the top, past the end at the bottom). Chrome doesn't,
 * so on a page too short to scroll the direction of the pull decides
 * (`pullY`, a wheel's `deltaY`: down is past the bottom), and with no pull
 * the colour stays as it was (`wasNearEnd`).
 */
export const isNearPageEnd = ({
  pullY = 0,
  scrollHeight,
  scrollY,
  viewportHeight,
  wasNearEnd = false,
}: PagePosition & { pullY?: number; wasNearEnd?: boolean }) => {
  const maxScroll = Math.max(0, scrollHeight - viewportHeight);

  if (maxScroll < 1 && scrollY === 0) {
    return pullY === 0 ? wasNearEnd : pullY > 0;
  }

  return scrollY > maxScroll / 2;
};

/*
 * Runs inline in <head>, before the page paints, and follows the scroll from
 * then on. It is serialised into the HTML, so it uses nothing from outside
 * itself: `nearEnd` is `isNearPageEnd`, passed in as source.
 */
export const followPageEnd = (
  attribute: string,
  nearEnd: typeof isNearPageEnd,
) => {
  const root = document.documentElement;
  const update = (pullY = 0) => {
    root.toggleAttribute(
      attribute,
      nearEnd({
        pullY,
        scrollHeight: root.scrollHeight,
        scrollY: window.scrollY,
        viewportHeight: window.innerHeight,
        wasNearEnd: root.hasAttribute(attribute),
      }),
    );
  };

  window.addEventListener("scroll", () => update(), { passive: true });
  window.addEventListener("resize", () => update(), { passive: true });
  window.addEventListener("wheel", (event) => update(event.deltaY), {
    passive: true,
  });
  update();
};

/* Set on <html> where a scrollbar takes room beside the page. */
export const scrollbarRoomAttribute = "data-scrollbar-room";

/*
 * Whether this device's scrollbars take room (a classic bar) or float over
 * the page (phones, a Mac's trackpad), measured on a box that always
 * scrolls, before paint and again on resize (a mouse plugged into a Mac
 * changes it). Serialised into the HTML like `followPageEnd`.
 */
export const markScrollbarRoom = (attribute: string) => {
  const root = document.documentElement;
  const measure = () => {
    const probe = document.createElement("div");

    probe.style.cssText =
      "position:absolute;top:0;left:0;width:64px;height:64px;overflow:scroll;visibility:hidden;pointer-events:none";
    root.append(probe);
    root.toggleAttribute(attribute, probe.offsetWidth > probe.clientWidth);
    probe.remove();
  };

  window.addEventListener("resize", measure, { passive: true });
  measure();
};

export const pageOverscrollScript = `(${followPageEnd.toString()})(${JSON.stringify(
  pageEndAttribute,
)}, ${isNearPageEnd.toString()});(${markScrollbarRoom.toString()})(${JSON.stringify(
  scrollbarRoomAttribute,
)})`;
