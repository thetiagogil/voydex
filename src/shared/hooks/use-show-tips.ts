import { useSyncExternalStore } from "react";

/*
 * Whether "Show tips" is on: the page dims and everything with a tip stays
 * lit. It lasts while you move around the app, until you press Done or
 * Escape, and is never saved.
 */
let isOn = false;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const getShowTips = () => isOn;

export const setShowTips = (on: boolean) => {
  if (on === isOn) return;

  isOn = on;

  for (const listener of listeners) listener();
};

export const toggleShowTips = () => setShowTips(!isOn);

export const useShowTips = () =>
  useSyncExternalStore(subscribe, getShowTips, () => false);
