"use client";

import { useEffect, useState } from "react";

import { TextLink } from "@/shared/components/actions/text-link";
import { SideNavLink } from "@/shared/components/page/side-nav-link";

export type GalleryPlace = { id: string; title: string };

/* How far down the window a family counts as the one you're at. */
const readingLine = 120;

/* The family you're reading: the last whose top has passed the line. */
const useCurrentPlace = (places: readonly GalleryPlace[]) => {
  const [current, setCurrent] = useState(places[0]?.id);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const passed = places.filter(({ id }) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;

        return top !== undefined && top <= readingLine;
      });

      setCurrent((passed.at(-1) ?? places[0])?.id);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [places]);

  return current;
};

/*
 * The jump to a family: a list that stays beside the page and marks the one
 * you're reading on a wide screen, a few lines of links at the top below it.
 */
export const GalleryNav = ({ places }: { places: readonly GalleryPlace[] }) => {
  const current = useCurrentPlace(places);

  return (
    <nav aria-label="Families" className="lg:sticky-column">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 lg:hidden">
        {places.map(({ id, title }) => (
          <li key={id}>
            <TextLink href={`#${id}`} tone="quiet" standalone>
              {title}
            </TextLink>
          </li>
        ))}
      </ul>
      <ul className="grid gap-1 max-lg:hidden">
        {places.map(({ id, title }) => (
          <li key={id}>
            <SideNavLink href={`#${id}`} current={id === current}>
              {title}
            </SideNavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
