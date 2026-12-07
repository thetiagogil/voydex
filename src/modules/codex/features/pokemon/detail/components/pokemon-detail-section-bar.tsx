"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import {
  getPokemonDetailSectionLinks,
  pokemonDetailSections,
  type PokemonDetailSectionId,
  type PokemonDetailSectionLink,
} from "@/modules/codex/features/pokemon/detail/components/pokemon-detail-sections";
import { PokemonPortrait } from "@/modules/reference/features/pokemon/components/pokemon-portrait";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { getBarLinkClassName } from "@/shared/components/bar-link";
import { DockedBar } from "@/shared/components/docked-bar";
import { useIsMobile } from "@/shared/hooks/use-mobile";

type PokemonDetailSectionBarProps = {
  /* The entry's band: once it scrolls away, the bar docks. */
  children: ReactNode;
  imageUrl: string | null;
  name: string;
  type: PokemonTypeSlug | null;
};

/* The room a jumped-to section keeps under the docked bar. */
const scrollPadding = "88px";

/* On a phone a jumped-to row lands 12px under the red title bar. */
const phoneScrollPadding =
  "calc(var(--bar-h) + env(safe-area-inset-top) + 0.75rem)";

/*
 * The entry's docked bar (`DockedBar`, as a Play's): once the band scrolls
 * away it docks with the Pokémon and an index of its sections, the one in
 * view marked; cards that sit side by side share one link. Each link jumps to its section; a section the page left out
 * has no anchor and no link. A phone has no bar: its sections are rows
 * that open, one under the other, so the list is its own index and nothing
 * scrolls sideways. It only keeps a jumped-to row clear of the title bar.
 */
export const PokemonDetailSectionBar = ({
  children,
  imageUrl,
  name,
  type,
}: PokemonDetailSectionBarProps) => {
  const isPhone = useIsMobile();
  const linksRef = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<PokemonDetailSectionLink[]>([]);
  const [current, setCurrent] = useState<PokemonDetailSectionId | null>(null);

  /*
   * The sections this entry has, as links (cards side by side share one,
   * read again when the window resizes), and which one you're reading: the
   * last whose top has passed under the bar (the first until then).
   */
  useEffect(() => {
    if (isPhone) {
      return;
    }

    const getTop = (id: PokemonDetailSectionId) =>
      document.getElementById(id)?.getBoundingClientRect().top ?? 0;
    /* In the order the page draws them. */
    const present = pokemonDetailSections
      .filter((section) => document.getElementById(section.id) !== null)
      .sort((first, second) => getTop(first.id) - getTop(second.id));
    let frame = requestAnimationFrame(() => {
      readLinks();
      update();
    });

    function readLinks() {
      const next = getPokemonDetailSectionLinks(
        present.map((section) => ({ ...section, top: getTop(section.id) })),
      );

      setLinks((previous) =>
        previous.map((link) => link.label).join() ===
        next.map((link) => link.label).join()
          ? previous
          : next,
      );
    }

    function update() {
      /* Under the docked bar. */
      const line = parseFloat(scrollPadding) + 24;
      let reading: PokemonDetailSectionId | null = present[0]?.id ?? null;

      for (const section of present) {
        /* A section the page has since left out is never the one in view. */
        const top = document
          .getElementById(section.id)
          ?.getBoundingClientRect().top;

        if (top !== undefined && top <= line) {
          reading = section.id;
        }
      }

      /* At the page's end the last sections can't reach the line: mark the last. */
      const atEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;

      setCurrent(atEnd ? (present.at(-1)?.id ?? reading) : reading);
    }

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        readLinks();
        update();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [isPhone]);

  /* A phone's jumped-to row stays clear of the title bar. */
  useEffect(() => {
    if (!isPhone) {
      return;
    }

    const root = document.documentElement.style;

    root.setProperty("scroll-padding-top", phoneScrollPadding);

    return () => {
      root.removeProperty("scroll-padding-top");
    };
  }, [isPhone]);

  /* Keep the marked link in view when the row scrolls sideways. */
  useEffect(() => {
    const row = linksRef.current;
    const link = row?.querySelector<HTMLElement>('[aria-current="true"]');

    if (!row || !link || row.scrollWidth <= row.clientWidth) {
      return;
    }

    const rowBox = row.getBoundingClientRect();
    const linkBox = link.getBoundingClientRect();

    if (linkBox.left < rowBox.left || linkBox.right > rowBox.right) {
      row.scrollLeft += linkBox.left - rowBox.left - 16;
    }
  }, [current]);

  const sectionLinks = links.map((link) => {
    const isCurrent = current !== null && link.ids.includes(current);

    return (
      <a
        key={link.ids[0]}
        href={`#${link.ids[0]}`}
        aria-current={isCurrent ? "true" : undefined}
        className={getBarLinkClassName(isCurrent)}
      >
        {link.label}
      </a>
    );
  });

  if (isPhone) {
    return children;
  }

  return (
    <DockedBar
      picture={
        <PokemonPortrait
          alt=""
          imageUrl={imageUrl}
          name={name}
          type={type}
          className="size-10 border-2 border-white"
          imageClassName="p-1"
        />
      }
      scrollPadding={scrollPadding}
      title={name}
      trailing={
        <nav aria-label={`${name}: sections`} className="min-w-0 flex-1">
          {/* Room inside the scroller for focus rings. */}
          <div
            ref={linksRef}
            className="no-scrollbar -mx-1.5 -my-2 flex min-w-0 items-center gap-2 overflow-x-auto px-1.5 py-2 sm:justify-end"
          >
            {sectionLinks}
          </div>
        </nav>
      }
    >
      {children}
    </DockedBar>
  );
};
