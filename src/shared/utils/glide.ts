import { isMotionReduced } from "@/shared/utils/motion";

/* How long a glide takes, however far it goes. */
export const glideMs = 300;

/* What takes over from a glide: your own scroll, press or scrolling key. */
const takeOverKeys = new Set([
  "ArrowDown",
  "ArrowUp",
  "End",
  "Home",
  "PageDown",
  "PageUp",
  "Tab",
]);

/* Ends the glide that is running, so there is only ever one. */
let stopGlide: (() => void) | undefined;

/* The element's boxes that scroll, the page last. */
const getScrollers = (target: Element): Element[] => {
  const page = document.scrollingElement;
  const scrollers: Element[] = [];

  for (let box = target.parentElement; box; box = box.parentElement) {
    if (
      box !== page &&
      (box.scrollHeight > box.clientHeight || box.scrollWidth > box.clientWidth)
    ) {
      scrollers.push(box);
    }
  }

  return page ? [...scrollers, page] : scrollers;
};

/*
 * Moves the view to a place on the page you are on, the one way for every
 * button and link that does. It glides there in `glideMs`, so you see where
 * you went, and goes at once when motion is reduced. It ends where
 * `scrollIntoView` ends, clear of the bars (the page's scroll padding), and
 * asks for that place again on every frame, so a row that opens on the way
 * doesn't throw it off. Your own scroll stops it, and typing (⌘K, then a name)
 * ends it there at once. Arriving on a page is not a
 * glide: that uses `scrollIntoView`.
 */
export const glideTo = (
  target: Element,
  options: Pick<ScrollIntoViewOptions, "block"> = { block: "start" },
) => {
  /* The click can redraw the place: its id then names the new one. */
  const land = () => {
    const place = target.isConnected
      ? target
      : document.getElementById(target.id);

    place?.scrollIntoView({ ...options, behavior: "instant" });
  };

  stopGlide?.();

  if (isMotionReduced()) {
    land();
    return;
  }

  const scrollers = getScrollers(target).map((box) => ({
    box,
    left: box.scrollLeft,
    top: box.scrollTop,
  }));
  let frame = 0;
  let startedAt: number | undefined;

  const stop = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("pointerdown", stop, true);
    window.removeEventListener("keydown", stopOnKey, true);
    window.removeEventListener("input", arrive, true);
    stopGlide = undefined;
  };
  const stopOnKey = (event: KeyboardEvent) => {
    if (takeOverKeys.has(event.key)) stop();
  };
  /* The browser shows the field you type in, so there is no way left to show. */
  const arrive = () => {
    stop();
    land();
  };
  const step = (now: number) => {
    startedAt ??= now;

    const time = Math.min((now - startedAt) / glideMs, 1);

    if (time === 1) {
      arrive();
      return;
    }

    land();

    /* Slow, fast, slow: the share of the way covered so far. */
    const share = (1 - Math.cos(Math.PI * time)) / 2;

    for (const { box, left, top } of scrollers) {
      box.scrollTo({
        behavior: "instant",
        left: left + (box.scrollLeft - left) * share,
        top: top + (box.scrollTop - top) * share,
      });
    }

    frame = requestAnimationFrame(step);
  };

  stopGlide = stop;
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("pointerdown", stop, true);
  window.addEventListener("keydown", stopOnKey, true);
  window.addEventListener("input", arrive, true);
  frame = requestAnimationFrame(step);
};

/*
 * Keyboard focus goes to the place, as it does with a browser's own jump, so
 * Tab carries on from there. A place that can't hold focus holds it, unseen,
 * until it moves on.
 */
const moveFocusTo = (place: HTMLElement) => {
  place.focus({ preventScroll: true });

  if (document.activeElement === place) return;

  const { outline } = place.style;

  place.tabIndex = -1;
  place.style.outline = "none";
  place.focus({ preventScroll: true });
  place.addEventListener(
    "blur",
    () => {
      place.removeAttribute("tabindex");
      place.style.outline = outline;
    },
    { once: true },
  );
};

/* The place a link names (`#moves`, `/#install`) when it is on this page. */
const getPlaceOnPage = (link: HTMLAnchorElement): HTMLElement | null => {
  const { hash, origin, pathname, search } = link;
  const here = window.location;

  return hash.length > 1 &&
    origin === here.origin &&
    pathname === here.pathname &&
    search === here.search
    ? document.getElementById(decodeURIComponent(hash.slice(1)))
    : null;
};

/*
 * A click on any link to a place on this page glides there instead of
 * jumping. The rest is as the browser does it: the address takes the place's
 * name (Back returns), focus moves there, and the page hears `hashchange`. A
 * click that opens a new tab or window is left alone.
 */
export const glideOnLinkClick = (event: MouseEvent) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    !(event.target instanceof Element)
  ) {
    return;
  }

  const link = event.target.closest<HTMLAnchorElement>('a[href*="#"]');
  const place =
    link && (!link.target || link.target === "_self")
      ? getPlaceOnPage(link)
      : null;

  if (!link || !place) return;

  const oldURL = window.location.href;

  event.preventDefault();

  /* The same place twice is one step back, not two. */
  if (link.href === oldURL) {
    window.history.replaceState(null, "", link.href);
  } else {
    window.history.pushState(null, "", link.href);
  }

  moveFocusTo(place);
  glideTo(place);
  window.dispatchEvent(
    new HashChangeEvent("hashchange", { newURL: link.href, oldURL }),
  );
};
