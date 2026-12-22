"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

/* As long as a page change takes, and a little over (`app-base.css`). */
const pageChangeMs = 260;

/*
 * A new page opens at its top, so the picture of the page you left would
 * jump there too, showing a part of it you weren't looking at. This tells
 * the page change how far you had scrolled (`--page-left-at`), and the old
 * page goes from where it was. It sits after the page in `AppShell`, so its
 * effect runs once the new page has its scroll.
 */
export const PageLeftAt = () => {
  const pathname = usePathname();
  const shownPathname = useRef(pathname);
  const scrollY = useRef(0);

  useEffect(() => {
    const follow = () => {
      scrollY.current = window.scrollY;
    };

    follow();
    window.addEventListener("scroll", follow, { passive: true });

    return () => window.removeEventListener("scroll", follow);
  }, []);

  useLayoutEffect(() => {
    if (shownPathname.current === pathname) return;

    shownPathname.current = pathname;

    const leftAt = `${window.scrollY - scrollY.current}px`;

    if (leftAt === "0px") return;

    /* Held only while the page changes, then gone by itself. */
    document.documentElement.animate(
      { "--page-left-at": [leftAt, leftAt] },
      pageChangeMs,
    );
  }, [pathname]);

  return null;
};
