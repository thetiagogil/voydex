"use client";

import { useCallback } from "react";

import { isMotionReduced } from "@/shared/utils/motion";

/* The most cards one row waits for before it shows, each 30ms after the last. */
const MAX_STEPS = 8;
const STEP_MS = 30;

/*
 * Cards of a long list fade in as they scroll into view, once each (#35).
 * Give the ref to the list: each card below the window when it arrives
 * (the first ones, or a batch added as you scroll) waits unseen
 * (`data-reveal="waiting"`) and fades in when it comes into view
 * (`data-reveal="in"`, see `app-utilities.css`). A card already in view
 * shows at once, so opening or filtering a page never fades anything. With
 * Motion None or a device that asks for reduced motion nothing waits.
 */
export const useScrollReveal = () =>
  useCallback((list: HTMLElement | null) => {
    if (
      !list ||
      typeof IntersectionObserver === "undefined" ||
      isMotionReduced()
    ) {
      return;
    }

    const seen = new WeakSet<Element>();
    const reveal = new IntersectionObserver((entries) => {
      let step = 0;

      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const card = entry.target as HTMLElement;

        card.style.setProperty(
          "--reveal-delay",
          `${Math.min(step, MAX_STEPS) * STEP_MS}ms`,
        );
        card.dataset.reveal = "in";
        reveal.unobserve(card);
        step += 1;
      }
    });

    const watch = (node: Node) => {
      if (!(node instanceof HTMLElement) || seen.has(node)) return;
      seen.add(node);
      if (node.getBoundingClientRect().top < window.innerHeight) return;
      node.dataset.reveal = "waiting";
      reveal.observe(node);
    };

    Array.from(list.children).forEach(watch);
    const added = new MutationObserver((records) => {
      for (const record of records) record.addedNodes.forEach(watch);
    });

    added.observe(list, { childList: true });

    return () => {
      added.disconnect();
      reveal.disconnect();
    };
  }, []);
