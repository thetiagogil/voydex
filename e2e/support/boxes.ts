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
    middle: number;
  } | null;
  /* The number's letters themselves, not their line's box. */
  number: {
    /* From the panel's left edge to the number's. */
    fromPanelSide: number;
    left: number;
    middle: number;
  };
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
            middle: round((markBox.top + markBox.bottom) / 2 - cardBox.top),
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

export type CollectorGridBox = {
  bottom: number;
  height: number;
  left: number;
  /* The name as drawn, or null for an open slot. */
  name: string | null;
  /* The name ends in "…": it has more letters than room. */
  nameCut: boolean;
  top: number;
  width: number;
};

/*
 * Measures every card and open slot of a grid of collector cards (a
 * roster's team or reserve), in order: its box in the viewport, and whether
 * its name is drawn whole.
 */
export const measureCollectorGrid = (grid: Locator) =>
  grid.locator("li").evaluateAll((items): CollectorGridBox[] =>
    items.map((item) => {
      /* The card itself, not a line under it (a Plan's target). */
      const card =
        item.querySelector("[data-collector-card]") ??
        item.firstElementChild ??
        item;
      const box = card.getBoundingClientRect();
      const name = card.querySelector('[data-slot="collector-name"]');

      return {
        bottom: box.bottom,
        height: box.height,
        left: box.left,
        name: name?.textContent?.trim() ?? null,
        nameCut: name ? name.scrollWidth > name.clientWidth : false,
        top: box.top,
        width: box.width,
      };
    }),
  );

export type SheetTitleBox = {
  /* The middle of the corner close. */
  closeMiddle: number;
  /* The top of what the sheet's body starts with (its head's card). */
  headTop: number;
  /* The head card's left edge less the title's: 0 when they line up. */
  leftOfHead: number;
  /* The middle of the title's capital letters, not of its line's box. */
  middle: number;
  /* The bottom of the title's line. */
  titleBottom: number;
};

/*
 * Measures a bottom sheet's title against the corner close beside it and
 * the head's card under it.
 */
export const measureSheetTitle = (sheet: Locator) =>
  sheet.evaluate((root): SheetTitleBox => {
    const title = root.querySelector('[data-slot="sheet-title"]')!;
    const close = [...root.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Close",
    )!;
    const head = root.querySelector('[data-slot="overlay-body"]')!
      .firstElementChild!.firstElementChild!;
    /* The baseline: where an empty inline box sits on the title's line. */
    const probe = document.createElement("span");

    probe.style.cssText = "display:inline-block;width:0;height:0";
    title.append(probe);
    const baseline = probe.getBoundingClientRect().bottom;

    probe.remove();
    const style = getComputedStyle(title);
    const canvas = document.createElement("canvas").getContext("2d")!;

    canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const capHeight = canvas.measureText("H").actualBoundingBoxAscent;
    const titleBox = title.getBoundingClientRect();
    const closeBox = close.getBoundingClientRect();
    const headBox = head.getBoundingClientRect();

    return {
      closeMiddle: (closeBox.top + closeBox.bottom) / 2,
      headTop: headBox.top,
      leftOfHead: headBox.left - titleBox.left,
      middle: baseline - capHeight / 2,
      titleBottom: titleBox.bottom,
    };
  });

export type CollectorLevelBox = {
  /* The level ends in "…": it has more letters than room. */
  cut: boolean;
  /* From the level's right edge to the panel's. */
  fromPanelSide: number;
  /* The marks drawn at the left end of the top line, in order. */
  marks: {
    /* From the panel's left edge to the mark's. */
    fromPanelSide: number;
    /* The mark's middle less the middle of the level's letters. */
    offLine: number;
    size: number;
  }[];
  /* From the centre of the panel's round corner to the first mark's centre. */
  firstMarkFromCornerCentre: number | null;
  /* "Lv." is drawn before the number, not only read. */
  prefixDrawn: boolean;
  /* The level's box runs under a mark, or a mark stands past it. */
  underMark: boolean;
};

/*
 * Measures a team card's top line: its level against the panel's right
 * edge, and each mark at its left end (its size, its place, and how level
 * it stands with the level's own letters).
 */
export const measureCollectorLevel = (card: Locator) =>
  card.evaluate((root): CollectorLevelBox => {
    const line = root.querySelector('[data-slot="collector-top-line"]')!;
    const level = line.querySelector<HTMLElement>(":scope > span:last-child")!;
    const panelBox = line.parentElement!.getBoundingClientRect();
    const radius = parseFloat(
      getComputedStyle(line.parentElement!).borderTopLeftRadius,
    );
    const box = level.getBoundingClientRect();
    /* The letters' own middle: the baseline from an empty box, the rest from the font. */
    const probe = document.createElement("span");

    probe.style.cssText = "display:inline-block;width:0;height:0";
    level.append(probe);
    const baseline = probe.getBoundingClientRect().bottom;

    probe.remove();
    const style = getComputedStyle(level);
    const context = document.createElement("canvas").getContext("2d")!;

    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const ink = context.measureText(level.textContent ?? "");
    const middle =
      baseline -
      (ink.actualBoundingBoxAscent - ink.actualBoundingBoxDescent) / 2;
    const round = (value: number) => Math.round(value * 100) / 100;
    const marks = [
      ...root.querySelectorAll('[data-slot="collector-marks"] > *'),
    ].map((mark) => mark.getBoundingClientRect());
    const first = marks[0];

    return {
      cut: level.scrollWidth > level.clientWidth,
      firstMarkFromCornerCentre: first
        ? round(
            Math.hypot(
              (first.left + first.right) / 2 - (panelBox.left + radius),
              (first.top + first.bottom) / 2 - (panelBox.top + radius),
            ),
          )
        : null,
      fromPanelSide: round(panelBox.right - box.right),
      marks: marks.map((mark) => ({
        fromPanelSide: round(mark.left - panelBox.left),
        offLine: round((mark.top + mark.bottom) / 2 - middle),
        size: round(mark.width),
      })),
      prefixDrawn:
        (level.firstElementChild?.getBoundingClientRect().width ?? 0) > 1,
      underMark: marks.some((mark) => mark.right > box.left - 0.5),
    };
  });

export type CollectorArtBox = {
  /* The art's middle less the card's, across. */
  fromCentre: number;
  height: number;
  /* From the card's top edge to the art's. */
  top: number;
  width: number;
};

/*
 * Where a collector card draws its Pokémon: the picture's box (or its
 * stand-in's) against the card's, so two cards of one size can be held to
 * one place for their art (a Roster card and a Plan's target).
 */
export const measureCollectorArt = (card: Locator) =>
  card.evaluate((root): CollectorArtBox => {
    const art = root
      .querySelector('[data-slot="collector-art"] > *')!
      .getBoundingClientRect();
    const box = root.getBoundingClientRect();
    const round = (value: number) => Math.round(value * 100) / 100;

    return {
      fromCentre: round(
        (art.left + art.right) / 2 - (box.left + box.right) / 2,
      ),
      height: round(art.height),
      top: round(art.top - box.top),
      width: round(art.width),
    };
  });

export type ListWithPanelBox = {
  /* The bottom of the list's own title row, or null for a list without one. */
  headBottom: number | null;
  /* The top of the list's first card. */
  firstCardTop: number;
  /* The top of the panel's card. */
  panelCardTop: number;
  /* The panel is drawn beside the list (from 1024px), not hidden. */
  panelShown: boolean;
};

/*
 * Measures a list with its detail panel beside it (`ListWithPanel`): where
 * the list's title row ends, and where the list's first card and the
 * panel's card start, in the viewport.
 */
export const measureListWithPanel = (page: Page) =>
  page
    .locator('[data-slot="list-with-panel"]')
    .evaluate((layout): ListWithPanelBox => {
      const part = (slot: string) =>
        layout.querySelector(`:scope > [data-slot="${slot}"]`)!;
      const head = layout.querySelector(
        ':scope > [data-slot="list-with-panel-head"]',
      );
      const firstCard = part("list-with-panel-list").querySelector(
        '[data-collector-card], [data-slot="card"]',
      )!;
      const panel = part("list-with-panel-panel");
      const panelCard = panel.querySelector('[data-slot="card"]') ?? panel;

      return {
        firstCardTop: firstCard.getBoundingClientRect().top,
        headBottom: head ? head.getBoundingClientRect().bottom : null,
        panelCardTop: panelCard.getBoundingClientRect().top,
        panelShown: getComputedStyle(panel).display !== "none",
      };
    });

export type ControlShape = {
  /* What it is called, as a screen reader names it. */
  name: string;
  /* Its rendered corner as a share of its height: 0.5 or more is a pill. */
  roundness: number;
  /* Whether it draws its own outline (a field or a quiet button). */
  outlined: boolean;
  /* Whether its ground is the white of a field (not a tint). */
  white: boolean;
};

/*
 * Every button and field a sheet draws, as rendered: how round its corners
 * are and whether it is a white field with an outline. A text area is left
 * out (it takes the softer card corner), and so is a dashed "add" row.
 */
export const measureSheetControls = (sheet: Locator) =>
  sheet.evaluate((root): ControlShape[] => {
    const surface = getComputedStyle(document.documentElement)
      .getPropertyValue("--surface")
      .trim();
    const probe = document.createElement("span");

    probe.style.backgroundColor = surface || "#fff";
    document.body.append(probe);
    const white = getComputedStyle(probe).backgroundColor;

    probe.remove();

    return [
      ...root.querySelectorAll<HTMLElement>(
        'button, input:not([type="hidden"]), [role="combobox"]',
      ),
    ].flatMap((element) => {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);

      if (
        box.width < 2 ||
        box.height < 2 ||
        element.classList.contains("empty-slot")
      ) {
        return [];
      }

      return [
        {
          name:
            element.getAttribute("aria-label") ??
            (element instanceof HTMLInputElement
              ? element.labels?.[0]?.textContent?.trim()
              : undefined) ??
            element.textContent?.trim() ??
            element.tagName,
          outlined: Number.parseFloat(style.borderTopWidth) > 0,
          roundness:
            Math.min(Number.parseFloat(style.borderTopLeftRadius), box.height) /
            box.height,
          white: style.backgroundColor === white,
        },
      ];
    });
  });

/*
 * A switch's knob against its track: the gap on each side, in pixels, so a
 * test can hold the knob to the same gap all round, on and off (#556).
 */
export const measureSwitchKnob = (switchControl: Locator) =>
  switchControl.evaluate((track) => {
    const knob = track.querySelector('[data-slot="switch-thumb"]');

    if (!knob) {
      throw new Error("The switch has no knob");
    }

    const outer = track.getBoundingClientRect();
    const inner = knob.getBoundingClientRect();

    return {
      bottom: outer.bottom - inner.bottom,
      left: inner.left - outer.left,
      right: outer.right - inner.right,
      top: inner.top - outer.top,
    };
  });

export type PlayRowBox = {
  /* The row's height. */
  height: number;
  /* From the row's left edge to its first line of words. */
  wordsLeft: number;
  /* From the row's right edge to its arrow. */
  arrowRight: number;
};

/*
 * Measures every row of a list of Plays (`PlayRow`, and the `PlayRowMore`
 * that ends a short list): rows of one list line up when each has the same
 * height and its words and arrow sit at the same distances from its edges.
 */
export const measurePlayRows = (list: Locator) =>
  list.evaluate((element): PlayRowBox[] =>
    [...element.querySelectorAll(":scope > li > :is(a, button)")].map((row) => {
      const box = row.getBoundingClientRect();
      const words = row.querySelector(".copy-strong")!.getBoundingClientRect();
      const arrows = row.querySelectorAll(":scope > svg");
      const arrow = arrows[arrows.length - 1]!.getBoundingClientRect();

      return {
        arrowRight: box.right - arrow.right,
        height: box.height,
        wordsLeft: words.left - box.left,
      };
    }),
  );
