import type { LaunchOptions, Page } from "@playwright/test";

/*
 * Chrome drawing its scrollbars the way Windows does: always shown, beside
 * the page, taking room. Playwright's Chrome hides them (`--hide-scrollbars`)
 * and a Mac floats them over the page, so a test that wants the room a
 * Windows scrollbar takes asks for it with `test.use({ launchOptions })`.
 */
export const classicScrollbars: LaunchOptions = {
  args: ["--disable-features=OverlayScrollbar"],
  ignoreDefaultArgs: ["--hide-scrollbars"],
};

export type PageEdges = {
  /* The room the page's scrollbar takes: the window less the page. */
  scrollbarRoom: number;
  /* The page's own width, which every edge-to-edge part must end at. */
  pageWidth: number;
  /* The root's colour, which fills the scrollbar's room when no bar is drawn. */
  rootColour: string;
  /* The colour a scrollbar track has: the `track` token. */
  trackColour: string;
  /* The red of the bar's strip, which the scrollbar's room must never take. */
  barColour: string;
  /* Parts that run past the page's edges, by what they are and where. */
  overruns: string[];
};

/*
 * Where the page's edges are and what runs past them, read from the page's
 * own boxes. Every part that spans the page (`full-bleed`: a top band, a
 * Play's phone bar, and the bar's red strip) must start at 0 and end where
 * the page ends, never under the scrollbar, and nothing may scroll sideways.
 */
export const measurePageEdges = (page: Page) =>
  page.evaluate((): PageEdges => {
    const root = document.documentElement;
    const pageWidth = root.getBoundingClientRect().width;
    const overruns: string[] = [];
    const probe = document.createElement("div");
    const colourOf = (token: string) => {
      probe.style.backgroundColor = `var(${token})`;

      return getComputedStyle(probe).backgroundColor;
    };

    document.body.append(probe);
    const trackColour = colourOf("--track");
    const barColour = colourOf("--band-deep");

    probe.remove();

    for (const element of document.querySelectorAll(
      ".full-bleed, .page-band-strip",
    )) {
      const box = element.getBoundingClientRect();

      if (box.width === 0 || box.height === 0) continue;
      if (Math.abs(box.left) > 0.5 || Math.abs(box.right - pageWidth) > 0.5) {
        overruns.push(
          `${element.className.toString().split(/\s+/).slice(0, 2).join(".")} spans ${box.left.toFixed(1)} to ${box.right.toFixed(1)}, the page 0 to ${pageWidth}`,
        );
      }
    }

    if (root.scrollWidth > Math.ceil(pageWidth)) {
      overruns.push(
        `the page scrolls sideways: ${root.scrollWidth}px in ${pageWidth}px`,
      );
    }

    return {
      barColour,
      overruns,
      pageWidth,
      rootColour: getComputedStyle(root).backgroundColor,
      scrollbarRoom: window.innerWidth - pageWidth,
      trackColour,
    };
  });
