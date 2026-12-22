"use client";

import type { ComponentProps, ReactNode } from "react";

import { FilterResultsLine } from "@/shared/components/rows/filter-results-line";
import {
  FoldHead,
  FoldPanel,
  FoldToggle,
  useFold,
} from "@/shared/components/surfaces/fold";
import { PageBand } from "@/shared/components/page/page-band";
import { PhonePinnedBar } from "@/shared/components/page/phone-pinned-bar";
import { useIsMobile } from "@/shared/hooks/use-mobile";

type ListFiltersResults = Omit<
  ComponentProps<typeof FilterResultsLine>,
  "className"
>;

type ListFiltersProps = {
  /* The fold the panel opens and closes with, from 768px (`useFold`). */
  fold: Pick<ReturnType<typeof useFold>, "open" | "panelId">;
  /* What a phone's pinned search is called, as in "Search and filter Pokémon". */
  label: string;
  /*
   * A state the Filters sheet set that changes what a tap does, said under
   * the search on a phone until a tap ends it.
   */
  note?: ReactNode;
  phone: boolean;
  /*
   * Phones: what the pinned bar sits flush under. `band`: the page's band,
   * which ends square for it (`PageBand` `pinnedBarBelow`), on a page whose
   * column steps 16px between its parts, as every list page's does. `joined`: a
   * Play's row of views, or its title bar. `page-top`: the red title bar,
   * on a page whose band has nothing to show. `section`: the same row under
   * a section's title, further down a page, where it scrolls with its list
   * (the Team Planner, whose docked team already holds the top).
   */
  place: "band" | "joined" | "page-top" | "section";
  /* The line that counts the matches and holds Reset; a list may have none. */
  results?: ListFiltersResults;
  /* The list's `FilterToolbar`, `bare` on a phone. */
  toolbar: ReactNode;
};

/*
 * Where every list keeps its search and filters. On a phone they are one
 * pinned row under the red bar: the search and the Filters icon, whose
 * sheet holds the rest, and the count of matches only while a search, a
 * filter or another order is on, since the screen is the list. From 768px
 * they fold under the page's head, with the count always under them.
 */
export const ListFilters = ({
  fold,
  label,
  note,
  phone,
  place,
  results,
  toolbar,
}: ListFiltersProps) => {
  if (!phone) {
    return (
      <FoldPanel id={fold.panelId} open={fold.open}>
        {toolbar}
        {results ? <FilterResultsLine className="mt-3" {...results} /> : null}
      </FoldPanel>
    );
  }

  return (
    <>
      {place === "section" ? (
        <div role="search" aria-label={label} className="grid min-w-0 gap-2">
          {toolbar}
          {note}
        </div>
      ) : (
        <PhonePinnedBar
          joined={place === "joined" || place === "band"}
          pageTop={place === "page-top"}
          search
          label={label}
        >
          {toolbar}
          {note}
        </PhonePinnedBar>
      )}
      {results && (results.hasActiveFilters || results.isReordered) ? (
        <FilterResultsLine {...results} />
      ) : null}
    </>
  );
};

type ListBandProps = {
  /* On the band between the head and the filters: a view switch, the tabs. */
  children?: ReactNode;
  /* A search or a filter is on, so the fold starts open from 768px. */
  hasActiveFilters: boolean;
  /* The page's head: its title, its line and its main action. */
  head: ReactNode;
  label: string;
  note?: ReactNode;
  /*
   * Phones: the red bar already names the page and its band has nothing
   * else to show, so the band steps aside and the search pins at the page's
   * top. The name stays the page's heading for screen readers.
   */
  phoneTitle?: string;
  results: ListFiltersResults;
  /* The list's `FilterToolbar`, told whether to draw `bare` (a phone). */
  toolbar: (phone: boolean) => ReactNode;
};

/*
 * A list page's band: its head, what switches its views, then its search
 * and filters (`ListFilters`). From 768px the round search button in the
 * head folds them. On a phone the band holds the head alone and ends square,
 * so the pinned row under it reads as the same band and stays as the page
 * scrolls.
 */
export const ListBand = ({
  children,
  hasActiveFilters,
  head,
  label,
  note,
  phoneTitle,
  results,
  toolbar,
}: ListBandProps) => {
  const phone = useIsMobile();
  const fold = useFold({ defaultOpen: hasActiveFilters });
  const filters = (
    <ListFilters
      fold={fold}
      label={label}
      note={note}
      phone={phone}
      place={phoneTitle === undefined ? "band" : "page-top"}
      results={results}
      toolbar={toolbar(phone)}
    />
  );

  if (!phone) {
    return (
      <PageBand>
        <FoldHead
          toggle={
            <FoldToggle
              controls={fold.panelId}
              open={fold.open}
              onOpenChange={fold.setOpen}
            />
          }
        >
          {head}
        </FoldHead>
        {children}
        {filters}
      </PageBand>
    );
  }

  return (
    <>
      {phoneTitle === undefined ? (
        <PageBand pinnedBarBelow>
          {head}
          {children}
        </PageBand>
      ) : (
        <h1 className="sr-only">{phoneTitle}</h1>
      )}
      {filters}
    </>
  );
};
