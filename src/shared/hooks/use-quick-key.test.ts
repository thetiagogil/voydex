import { describe, expect, it } from "vitest";

import { isQuickKey } from "./use-quick-key";

const press = (held: Partial<Parameters<typeof isQuickKey>[0]> = {}) => ({
  altKey: false,
  ctrlKey: false,
  key: "k",
  metaKey: false,
  shiftKey: false,
  ...held,
});

describe("isQuickKey", () => {
  it("is ⌘K on a Mac and Ctrl+K elsewhere", () => {
    expect(isQuickKey(press({ metaKey: true }), true)).toBe(true);
    expect(isQuickKey(press({ ctrlKey: true }), false)).toBe(true);
    expect(isQuickKey(press({ ctrlKey: true, key: "K" }), false)).toBe(true);
  });

  it("leaves the other computer's key alone", () => {
    expect(isQuickKey(press({ ctrlKey: true }), true)).toBe(false);
    expect(isQuickKey(press({ metaKey: true }), false)).toBe(false);
  });

  it("leaves typing and other shortcuts alone", () => {
    expect(isQuickKey(press(), true)).toBe(false);
    expect(isQuickKey(press({ key: "j", metaKey: true }), true)).toBe(false);
    expect(isQuickKey(press({ metaKey: true, shiftKey: true }), true)).toBe(
      false,
    );
  });
});
