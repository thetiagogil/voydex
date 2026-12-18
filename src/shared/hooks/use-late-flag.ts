"use client";

import { useEffect, useState } from "react";

/*
 * True once `on` has stayed true for `delayMs` (200ms, the wait the
 * `appear-late` utility gives), false again the moment it turns off. A wait
 * shorter than that never shows, so a save on the device that takes a few
 * milliseconds never flashes a spinner.
 */
export const useLateFlag = (on: boolean, delayMs = 200) => {
  const [late, setLate] = useState(false);

  useEffect(() => {
    if (!on) return;
    const timer = setTimeout(() => setLate(true), delayMs);
    return () => {
      clearTimeout(timer);
      setLate(false);
    };
  }, [on, delayMs]);

  return on && late;
};
