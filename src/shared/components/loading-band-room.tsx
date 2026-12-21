"use client";

import { useLayoutEffect, useRef, useState } from "react";

/* The band of the page on screen, read before a loading state replaces it. */
const readShownBandHeight = () => {
  if (typeof document === "undefined") return null;

  const band = document.querySelector<HTMLElement>(
    "[data-page-content] .page-band",
  );
  const height = band?.getBoundingClientRect().height ?? 0;

  /* A band that isn't drawn (a Play's folded head on a phone) holds nothing. */
  return height > 0 ? height : null;
};

/*
 * The room in a loading state's band. It holds the band at the height of
 * the page being left, so a page change carries the band once, from that
 * page to the next, instead of to the loading state and on again. With no
 * page before it (the app opening), it has a list page's head height (a
 * title and its line, as on Plays, the Codex and Collection), drawn unseen
 * in the same type.
 */
export const LoadingBandRoom = () => {
  /* Read while the page being left is still on screen. */
  const [held] = useState(readShownBandHeight);
  const room = useRef<HTMLDivElement>(null);

  /* Set on the element rather than drawn, so a first open hydrates as built. */
  useLayoutEffect(() => {
    const box = room.current;
    const band = box?.closest<HTMLElement>(".page-band");

    if (!box || !band || held === null) return;

    const rest = band.getBoundingClientRect().height - box.offsetHeight;

    box.style.height = `${Math.max(0, held - rest)}px`;
  }, [held]);

  return (
    <div
      ref={room}
      aria-hidden
      className="invisible overflow-hidden pt-4 sm:pt-6"
    >
      <p className="title-page">{"\u00a0"}</p>
      <p className="copy-body mt-1.5">{"\u00a0"}</p>
    </div>
  );
};
