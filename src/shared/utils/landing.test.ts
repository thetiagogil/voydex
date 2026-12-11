import { describe, expect, it, vi } from "vitest";

import { landOnHash, landingProps } from "./landing";

type Listener = () => void;

/* A page with a few elements by id, enough for `landOnHash` to walk. */
const fakePage = (hash: string, ids: Record<string, boolean>) => {
  const listeners = new Map<string, Listener>();
  const elements = Object.fromEntries(
    Object.entries(ids).map(([id, landing]) => {
      const attributes = new Set(landing ? ["data-landing"] : []);

      return [
        id,
        {
          focus: vi.fn(),
          hasAttribute: (name: string) => attributes.has(name),
          removeAttribute: (name: string) => attributes.delete(name),
          scrollIntoView: vi.fn(),
          setAttribute: (name: string) => attributes.add(name),
        },
      ];
    }),
  );
  const page = {
    defaultView: {
      addEventListener: (type: string, listener: Listener) =>
        listeners.set(type, listener),
      removeEventListener: (type: string) => listeners.delete(type),
    },
    getElementById: (id: string) => elements[id] ?? null,
    location: { hash },
    querySelectorAll: () =>
      Object.values(elements).filter((element) =>
        element.hasAttribute("data-landed"),
      ),
  };

  return { elements, listeners, page: page as unknown as Document };
};

describe("landOnHash", () => {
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

  it("keeps the mark until the next tap or key", () => {
    const { elements, listeners, page } = fakePage("#moment-a", {
      "moment-a": true,
    });

    landOnHash(page);
    listeners.get("pointerdown")?.();

    expect(elements["moment-a"].hasAttribute("data-landed")).toBe(false);
    expect(listeners.size).toBe(0);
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
