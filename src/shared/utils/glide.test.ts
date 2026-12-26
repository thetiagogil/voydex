import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { glideMs, glideOnLinkClick, glideTo } from "./glide";

/*
 * A page 5000px tall scrolled to `scrollTop`, with one place on it at
 * `placeTop`: enough of a browser for a glide to run frame by frame.
 */
const stubPage = ({ placeTop = 3000, reduced = false, scrollTop = 0 } = {}) => {
  const frames: FrameRequestCallback[] = [];
  const listeners = new Map<string, (event: unknown) => void>();
  const page = {
    scrollLeft: 0,
    scrollTo: ({ top }: { top: number }) => {
      page.scrollTop = top;
    },
    scrollTop,
  };
  const place = {
    addEventListener: vi.fn(),
    focus: vi.fn(() => {
      document_.activeElement = place;
    }),
    id: "moves",
    isConnected: true,
    parentElement: null,
    scrollIntoView: vi.fn(() => {
      page.scrollTop = place.top;
    }),
    style: { outline: "" },
    top: placeTop,
  };
  const document_ = {
    activeElement: null as unknown,
    documentElement: { dataset: { motion: reduced ? "none" : undefined } },
    getElementById: (id: string) => (id === "moves" ? place : null),
    scrollingElement: page,
  };
  const history = { pushState: vi.fn(), replaceState: vi.fn() };
  const dispatchEvent = vi.fn();

  vi.stubGlobal("document", document_);
  vi.stubGlobal("window", {
    addEventListener: (type: string, listener: (event: unknown) => void) =>
      listeners.set(type, listener),
    dispatchEvent,
    history,
    location: new URL("https://voydex.test/app/codex?game=rb"),
    matchMedia: () => ({ matches: false }),
    removeEventListener: (type: string) => listeners.delete(type),
  });
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) =>
    frames.push(frame),
  );
  vi.stubGlobal("cancelAnimationFrame", () => {
    frames.length = 0;
  });

  return {
    dispatchEvent,
    frameAt: (now: number) => frames.shift()?.(now),
    frames,
    history,
    listeners,
    page,
    place,
    target: place as unknown as HTMLElement,
  };
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("glideTo", () => {
  it("covers any distance in the same time, and ends on the place", () => {
    for (const placeTop of [200, 4000]) {
      const { frameAt, frames, listeners, page, target } = stubPage({
        placeTop,
      });

      glideTo(target);
      expect(page.scrollTop).toBe(0);

      frameAt(1000);
      expect(page.scrollTop).toBe(0);
      frameAt(1000 + glideMs / 2);
      expect(page.scrollTop).toBeCloseTo(placeTop / 2);
      frameAt(1000 + glideMs);
      expect(page.scrollTop).toBe(placeTop);
      expect(frames).toHaveLength(0);
      expect(listeners.size).toBe(0);
    }
  });

  it("follows a place that moves on the way", () => {
    const { frameAt, page, place, target } = stubPage({ placeTop: 1000 });

    glideTo(target);
    frameAt(0);
    place.top = 1400;
    frameAt(glideMs / 2);
    expect(page.scrollTop).toBeCloseTo(700);
    frameAt(glideMs);
    expect(page.scrollTop).toBe(1400);
  });

  it("goes on to the place the click drew in its stead", () => {
    const { frameAt, page, place } = stubPage({ placeTop: 1000 });
    const old = { ...place, isConnected: false, scrollIntoView: vi.fn() };

    glideTo(old as unknown as HTMLElement);
    frameAt(0);
    frameAt(glideMs);
    expect(page.scrollTop).toBe(1000);
  });

  it("goes at once when motion is reduced", () => {
    const { frames, page, target } = stubPage({ reduced: true });

    glideTo(target);
    expect(page.scrollTop).toBe(3000);
    expect(frames).toHaveLength(0);
  });

  it("arrives at once when you type, so it never fights the field", () => {
    const { frameAt, frames, listeners, page, target } = stubPage();

    glideTo(target);
    frameAt(0);
    frameAt(glideMs / 2);
    listeners.get("keydown")?.({ key: "c" });
    expect(frames).toHaveLength(1);

    listeners.get("input")?.({});
    expect(frames).toHaveLength(0);
    expect(page.scrollTop).toBe(3000);
  });

  it("stops where it is when you scroll", () => {
    const { frameAt, frames, listeners, page, target } = stubPage();

    glideTo(target);
    frameAt(0);
    frameAt(glideMs / 2);

    listeners.get("wheel")?.({});
    expect(frames).toHaveLength(0);
    expect(page.scrollTop).toBeCloseTo(1500);
  });
});

describe("glideOnLinkClick", () => {
  class FakeElement {
    href: string;
    target = "";

    constructor(href: string) {
      this.href = new URL(href, "https://voydex.test/app/codex?game=rb").href;
    }

    get hash() {
      return new URL(this.href).hash;
    }
    get origin() {
      return new URL(this.href).origin;
    }
    get pathname() {
      return new URL(this.href).pathname;
    }
    get search() {
      return new URL(this.href).search;
    }
    closest() {
      return this;
    }
  }

  const click = (href: string, init: Partial<MouseEvent> = {}) => {
    const event = {
      button: 0,
      preventDefault: vi.fn(),
      target: new FakeElement(href),
      ...init,
    };

    glideOnLinkClick(event as unknown as MouseEvent);

    return event;
  };

  beforeEach(() => {
    vi.stubGlobal("Element", FakeElement);
    vi.stubGlobal("HashChangeEvent", class {});
  });

  it("glides to a place on this page, as the browser's jump would", () => {
    const { dispatchEvent, frames, history, place } = stubPage();
    const event = click("#moves");

    expect(event.preventDefault).toHaveBeenCalled();
    expect(history.pushState).toHaveBeenCalledWith(
      null,
      "",
      "https://voydex.test/app/codex?game=rb#moves",
    );
    expect(place.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(frames).toHaveLength(1);
    expect(dispatchEvent).toHaveBeenCalledOnce();
  });

  it("leaves other pages, missing places and new tabs to the browser", () => {
    const { frames, history } = stubPage();

    for (const event of [
      click("/app/plays#moves"),
      click("/app/codex?game=gs#moves"),
      click("#gone"),
      click("#moves", { metaKey: true }),
      click("#moves", { button: 1 }),
    ]) {
      expect(event.preventDefault).not.toHaveBeenCalled();
    }

    expect(history.pushState).not.toHaveBeenCalled();
    expect(frames).toHaveLength(0);
  });
});
