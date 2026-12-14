import * as React from "react";

const MOBILE_BREAKPOINT = 768;
const MOBILE_MEDIA_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

/* Whether the window is a phone's width right now, for an event's handler. */
export const isMobileWidth = () => {
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
};

const getIsMobileServerSnapshot = () => {
  return false;
};

const subscribeToMobileChanges = (onStoreChange: () => void) => {
  const mediaQueryList = window.matchMedia(MOBILE_MEDIA_QUERY);
  mediaQueryList.addEventListener("change", onStoreChange);
  return () => {
    mediaQueryList.removeEventListener("change", onStoreChange);
  };
};

export const useIsMobile = () => {
  return React.useSyncExternalStore(
    subscribeToMobileChanges,
    isMobileWidth,
    getIsMobileServerSnapshot,
  );
};
