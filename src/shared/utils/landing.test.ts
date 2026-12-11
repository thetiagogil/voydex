import { afterEach, describe, expect, it, vi } from "vitest";

import {
  landedFadeMs,
  landedHoldMs,
  landOnHash,
  landingProps,
} from "./landing";

/* A page with a few elements by id, enough for `landOnHash` to walk. */
const fakePage = (hash: string, ids: Record<string, boolean>) => {
  const elements = Object.fromEntries(
    Object.entries(ids).map(([id, landing]) => {
      const attributes = new Map<string, string>(
        landing ? [["data-landing", ""]] : [],
      );

      return [
        id,
        {
          focus: vi.fn(),
          getAttribute: (name: string) => attributes.get(name) ?? null,
          hasAttribute: (name: string) => attributes.has(name),
          removeAttribute: (name: string) => attributes.delete(name),
          scrollIntoView: vi.fn(),
          setAttribute: (name: string, value: string) =>
            attributes.set(name, value),
        },
      ];
    }),
  );
  const page = {
    getElementById: (id: string) => elements[id] ?? null,
    location: { hash },
    querySelectorAll: () =>
      Object.values(elements).filter((element) =>
        element.hasAttribute("data-landed"),
      ),
  };

  return { elements, page: page as unknown as Document };
};

describe("landOnHash", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("brings the item the link names into view, focused and marked", () => {
    const { elements, page } = fakePage("#moment-a", { "moment-a": true });

    expect(landOnHash(page)).toBe(elements["moment-a"]);
    expect(elements["moment-a"].hasAttribute("data-landed")).toBe(true);
    expect(elements["moment-a"].scrollIntoView).toHaveBeenCalledWith({
      block: "center",
    });
    expect(elements["moment-a"].focus).toHaveBeenCalledWith({
      preventScroll: true,
    });
  });

  it("holds the mark a moment, fades it, then takes it away", () => {
    vi.useFakeTimers();
    const { elements, page } = fakePage("#moment-a", { "moment-a": true });
    const mark = () => elements["moment-a"].getAttribute("data-landed");

    landOnHash(page);
    vi.advanceTimersByTime(landedHoldMs - 1);
    expect(mark()).toBe("");
    vi.advanceTimersByTime(1);
    expect(mark()).toBe("fading");
    vi.advanceTimersByTime(landedFadeMs);
    expect(mark()).toBeNull();
  });

  it("moves the mark when the link names another item", () => {
    const { elements, page } = fakePage("#moment-a", {
      "moment-a": true,
      "moment-b": true,
    });

    landOnHash(page);
    (page.location as { hash: string }).hash = "#moment-b";
    landOnHash(page);

    expect(elements["moment-a"].hasAttribute("data-landed")).toBe(false);
    expect(elements["moment-b"].hasAttribute("data-landed")).toBe(true);
  });

  it("leaves a section's anchor and a missing item alone", () => {
    const section = fakePage("#learnset", { learnset: false });
    const missing = fakePage("#moment-gone", {});

    expect(landOnHash(section.page)).toBeNull();
    expect(section.elements.learnset.scrollIntoView).not.toHaveBeenCalled();
    expect(landOnHash(missing.page)).toBeNull();
  });
});

describe("landingProps", () => {
  it("marks an item a link can land on, and nothing without an id", () => {
    expect(landingProps("moment-a")).toEqual({
      "data-landing": "",
      id: "moment-a",
      tabIndex: -1,
    });
    expect(landingProps(undefined)).toEqual({});
  });
});
