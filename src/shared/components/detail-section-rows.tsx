"use client";

import {
  Children,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { SectionHead } from "@/shared/components/section-head";
import { Accordion } from "@/shared/components/ui/accordion";
import { Card } from "@/shared/components/ui/card";

export type DetailSectionRowsGroup = {
  /*
   * A quiet line under the group's card, such as the sections this game
   * doesn't have yet. A group without rows keeps its title and this line.
   */
  note?: ReactNode;
  /* Its sections, each a `DetailSectionCard` with `layout="row"`. */
  rows: ReactNode;
  title: string;
};

type DetailSectionRowsProps = {
  /* The rows open the first time, by their ids. */
  defaultOpen: readonly string[];
  /*
   * The page's sections in a few groups, each a card of rows under its own
   * title on the wall, so the list reads as what it is about, not as one
   * long run of rows that all look the same.
   */
  groups: readonly DetailSectionRowsGroup[];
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
 * A page's sections as cards of rows that open in place: a long page on a
 * phone becomes its own index, each row saying its answer in a line until
 * you open it. Several can be open at once, across the groups. A link straight to a row
 * (`#learnset`) opens it and goes to it. It reads this device's memory as it mounts, so a
 * page mounts it on the device only, never in the build's markup.
 */
export const DetailSectionRows = ({
  defaultOpen,
  groups,
  storageKey,
}: DetailSectionRowsProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string[]>(
    () => readStoredRows(storageKey) ?? [...defaultOpen],
  );

  useEffect(() => {
    const openForHash = () => {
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
        requestAnimationFrame(() => row.scrollIntoView({ block: "start" }));
      }
    };

    openForHash();
    window.addEventListener("hashchange", openForHash);

    return () => window.removeEventListener("hashchange", openForHash);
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
    <div ref={rootRef} className="flex flex-col gap-6">
      {groups.map((group) => (
        <DetailSectionRowsGroupSection
          key={group.title}
          group={group}
          open={open}
          onValueChange={onValueChange}
        />
      ))}
    </div>
  );
};

const DetailSectionRowsGroupSection = ({
  group,
  onValueChange,
  open,
}: {
  group: DetailSectionRowsGroup;
  onValueChange: (next: string[]) => void;
  open: string[];
}) => {
  const titleId = useId();
  /* Keyed and without the sections a page left out. */
  const rows = Children.toArray(group.rows);

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3">
      <SectionHead title={group.title} titleId={titleId} />
      {rows.length ? (
        <Card className="gap-0 p-0">
          {/* Every group shares one list of open rows: each item's value is its own. */}
          <Accordion
            multiple
            headingLevel={3}
            value={open}
            onValueChange={onValueChange}
          >
            {rows}
          </Accordion>
        </Card>
      ) : null}
      {group.note ? <p className="copy-meta text-ink-2">{group.note}</p> : null}
    </section>
  );
};
