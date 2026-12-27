import { describe, expect, it } from "vitest";

import { isListKey, isTypingTarget } from "./use-list-key";

const press = (held: Partial<Parameters<typeof isListKey>[0]> = {}) => ({
  altKey: false,
  ctrlKey: false,
  key: "/",
  metaKey: false,
  ...held,
});

describe("isListKey", () => {
  it("is the slash, however the keyboard reaches it", () => {
    expect(isListKey(press())).toBe(true);
    /* Shift+7 on a Portuguese keyboard arrives as "/". */
    expect(isListKey({ ...press(), shiftKey: true } as KeyboardEvent)).toBe(
      true,
    );
  });

  it("leaves other keys and shortcuts alone", () => {
    expect(isListKey(press({ key: "7" }))).toBe(false);
    expect(isListKey(press({ metaKey: true }))).toBe(false);
    expect(isListKey(press({ ctrlKey: true }))).toBe(false);
    expect(isListKey(press({ altKey: true }))).toBe(false);
  });
});

describe("isTypingTarget", () => {
  it("is a field, a select or editable text", () => {
    expect(isTypingTarget({ tagName: "INPUT", type: "text" })).toBe(true);
    expect(isTypingTarget({ tagName: "INPUT", type: "search" })).toBe(true);
    expect(isTypingTarget({ tagName: "TEXTAREA" })).toBe(true);
    expect(isTypingTarget({ tagName: "SELECT" })).toBe(true);
    expect(isTypingTarget({ isContentEditable: true, tagName: "DIV" })).toBe(
      true,
    );
  });

  it("is not a button, a checkbox or the page", () => {
    expect(isTypingTarget({ tagName: "BUTTON" })).toBe(false);
    expect(isTypingTarget({ tagName: "INPUT", type: "checkbox" })).toBe(false);
    expect(isTypingTarget({ tagName: "BODY" })).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});
