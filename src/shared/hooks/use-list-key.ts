"use client";

import { useEffect, useEffectEvent } from "react";

import { useStoredChoice } from "@/shared/hooks/use-stored-choice";

/*
 * The key that opens a list's search and filters from anywhere on its page:
 * `/`. It is one plain key, so it never fires while you type in a field, and
 * Settings can turn it off for anyone who presses keys by voice or by
 * accident (kept on this device).
 */
type KeyPress = Pick<KeyboardEvent, "altKey" | "ctrlKey" | "key" | "metaKey">;

/* Shift is left alone: some keyboards only reach `/` with it. */
export const isListKey = (press: KeyPress) =>
  press.key === "/" && !press.altKey && !press.ctrlKey && !press.metaKey;

/* What a key press landed on, as far as the list key needs to know it. */
type KeyTarget = {
  isContentEditable?: boolean;
  tagName?: string;
  type?: string;
};

/* Inputs you press, not type into. */
const pressedInputs = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

/* Whether a key pressed there is typing: a field, a select, editable text. */
export const isTypingTarget = (target: KeyTarget | null) =>
  Boolean(target) &&
  (target?.isContentEditable === true ||
    target?.tagName === "TEXTAREA" ||
    target?.tagName === "SELECT" ||
    (target?.tagName === "INPUT" && !pressedInputs.has(target.type ?? "text")));

const listKeyChoices = ["on", "off"] as const;

/* Your choice to keep the list key or turn it off, on this device. */
export const useListKeySetting = () =>
  useStoredChoice("voydex-list-key", listKeyChoices);

/*
 * Runs `onPress` for the list key and returns how to name it (`keys` for
 * people, `shortcut` for `aria-keyshortcuts`), or null while it is off.
 */
export const useListKey = (onPress: (event: KeyboardEvent) => void) => {
  const [setting] = useListKeySetting();
  const isOn = setting === "on";
  const handlePress = useEffectEvent((event: KeyboardEvent) => {
    if (
      isOn &&
      !event.defaultPrevented &&
      isListKey(event) &&
      !isTypingTarget(event.target as KeyTarget | null)
    ) {
      onPress(event);
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handlePress(event);

    window.addEventListener("keydown", listener);

    return () => window.removeEventListener("keydown", listener);
  }, []);

  return isOn ? { keys: ["/"], shortcut: "/" } : null;
};
