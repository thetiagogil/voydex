"use client";

import { useEffect, useEffectEvent, useSyncExternalStore } from "react";

/*
 * The quick key that opens the app's search from any page: ⌘K on a Mac,
 * Ctrl+K elsewhere. Only the computer's own one counts, because Ctrl+K on a
 * Mac already cuts the rest of a line in a field. A list's own search and
 * filters open with `/` (`useListKey`).
 */
type KeyPress = Pick<
  KeyboardEvent,
  "altKey" | "ctrlKey" | "key" | "metaKey" | "shiftKey"
>;

export const isQuickKey = (press: KeyPress, isMac: boolean) =>
  press.key.toLowerCase() === "k" &&
  !press.altKey &&
  !press.shiftKey &&
  press.metaKey === isMac &&
  press.ctrlKey === !isMac;

const readIsMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
const never = () => () => {};

const useIsMac = () => useSyncExternalStore(never, readIsMac, () => false);

/* How to name the quick key: `keys` for people, `shortcut` for `aria-keyshortcuts`. */
export const useQuickKeyName = () =>
  useIsMac()
    ? { keys: ["⌘", "K"], shortcut: "Meta+K" }
    : { keys: ["Ctrl", "K"], shortcut: "Control+K" };

/* Runs `onPress` for the quick key, wherever the cursor is. */
export const useQuickKey = (onPress: (event: KeyboardEvent) => void) => {
  const isMac = useIsMac();
  const handlePress = useEffectEvent((event: KeyboardEvent) => {
    if (!event.defaultPrevented && isQuickKey(event, isMac)) onPress(event);
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handlePress(event);

    window.addEventListener("keydown", listener);

    return () => window.removeEventListener("keydown", listener);
  }, []);
};
