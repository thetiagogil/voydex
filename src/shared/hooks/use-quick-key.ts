"use client";

import { useEffect, useEffectEvent, useSyncExternalStore } from "react";

/*
 * The quick key that opens a list's search and filters from anywhere on its
 * page: ⌘K on a Mac, Ctrl+K elsewhere. Only the computer's own one counts,
 * because Ctrl+K on a Mac already cuts the rest of a line in a field.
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

/*
 * Runs `onPress` for the quick key and returns how to name it: `keys` for
 * people, `shortcut` for `aria-keyshortcuts`.
 */
export const useQuickKey = (onPress: (event: KeyboardEvent) => void) => {
  const isMac = useSyncExternalStore(never, readIsMac, () => false);
  const handlePress = useEffectEvent((event: KeyboardEvent) => {
    if (!event.defaultPrevented && isQuickKey(event, isMac)) onPress(event);
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handlePress(event);

    window.addEventListener("keydown", listener);

    return () => window.removeEventListener("keydown", listener);
  }, []);

  return isMac
    ? { keys: ["⌘", "K"], shortcut: "Meta+K" }
    : { keys: ["Ctrl", "K"], shortcut: "Control+K" };
};
