"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { Accordion } from "@/shared/components/ui/accordion";
import { glideTo } from "@/shared/utils/glide";

type DetailSectionRowsProps = {
  /* The page's sections, each a `DetailSectionCard` with `layout="row"`. */
  children: ReactNode;
  /* The rows open the first time, by their ids. */
  defaultOpen: readonly string[];
  /*
   * A quiet line after the last card, such as the sections this game
   * doesn't have yet.
   */
  note?: ReactNode;
  /*
   * Where the open rows are remembered on this device, so the next page of
   * the same kind opens on what you were reading (the moves of one Pokémon,
   * then the next one's). Left out, every page starts from `defaultOpen`.
   */
  storageKey?: string;
};

const readStoredRows = (storageKey: string | undefined) => {
  if (!storageKey || typeof window === "undefined") {
    return null;
  }

  try {
    const stored: unknown = JSON.parse(
      window.localStorage.getItem(storageKey) ?? "null",
    );

    return Array.isArray(stored) &&
      stored.every((id): id is string => typeof id === "string")
      ? stored
      : null;
  } catch {
    return null;
  }
};

/*
 * A page's sections as a list of cards that open in place, one card each:
 * a long page on a phone becomes its own index, each card saying its answer
 * in a line until you open it. Several can be open at once. A link straight to a row
 * (`#learnset`) opens it and goes to it, at once as the page arrives and with
 * a glide from the page itself. It reads this device's memory as it mounts,
 * so a page mounts it on the device only, never in the build's markup.
 */
export const DetailSectionRows = ({
  children,
  defaultOpen,
  note,
  storageKey,
}: DetailSectionRowsProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string[]>(
    () => readStoredRows(storageKey) ?? [...defaultOpen],
  );

  useEffect(() => {
    const openForHash = (goTo: (row: HTMLElement) => void) => {
      const id = window.location.hash.slice(1);
      const row = id ? document.getElementById(id) : null;

      if (
        row?.dataset.slot === "accordion-item" &&
        rootRef.current?.contains(row)
      ) {
        setOpen((current) =>
          current.includes(id) ? current : [...current, id],
        );
        /*
         * The page was drawn after the browser looked for the row, so go to
         * it once it is open (clear of the bar: the page's scroll padding).
         */
        requestAnimationFrame(() => goTo(row));
      }
    };

    const onHashChange = () => openForHash(glideTo);

    openForHash((row) => row.scrollIntoView({ block: "start" }));
    window.addEventListener("hashchange", onHashChange);

    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const onValueChange = (next: string[]) => {
    setOpen(next);

    if (storageKey) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* A full or blocked store only means nothing is remembered. */
      }
    }
  };

  return (
    <div ref={rootRef} className="flex flex-col gap-3">
      <Accordion
        multiple
        headingLevel={2}
        className="gap-3"
        value={open}
        onValueChange={onValueChange}
      >
        {children}
      </Accordion>
      {note ? <p className="copy-meta text-ink-2">{note}</p> : null}
    </div>
  );
};
