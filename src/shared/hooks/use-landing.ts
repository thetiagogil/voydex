"use client";

import { useEffect } from "react";

import { landOnHash } from "@/shared/utils/landing";

/*
 * `landOnHash` once the page's items are drawn (`ready`), and again when
 * the link changes while the page is open.
 */
export const useLanding = (ready = true) => {
  useEffect(() => {
    if (!ready) {
      return;
    }

    const land = () => {
      landOnHash();
    };

    land();
    window.addEventListener("hashchange", land);

    return () => window.removeEventListener("hashchange", land);
  }, [ready]);
};
