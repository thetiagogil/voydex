"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { PlayCard } from "@/modules/mainline/features/plays/shared/components/play-card";
import { getContinuePlay } from "@/modules/mainline/features/plays/shared/utils/continue-play";
import { PlayGridCard } from "@/modules/mainline/features/plays/browse/components/play-grid-card";
import { PlaysToolbar } from "@/modules/mainline/features/plays/browse/components/plays-toolbar";
import {
  defaultPlayBrowseFilters,
  filterAndSortPlays,
  getInitialPlayBrowseFilters,
  getPlayBrowseOptions,
  getPlayBrowseSearch,
  hasActivePlayBrowseFilters,
  type PlayBrowseFilters,
  type PlayBrowseParams,
} from "@/modules/mainline/features/plays/browse/play-browse-model";
import type { PlayBrowseItem } from "@/modules/mainline/features/plays/shared/types";
import { ResetListButton } from "@/shared/components/reset-list-button";
import { EmptyState } from "@/shared/components/empty-state";
import { FilterResultsLine } from "@/shared/components/filter-results-line";
import {
  FoldHead,
  FoldPanel,
  FoldToggle,
  useFold,
} from "@/shared/components/fold";
import { PageBand } from "@/shared/components/page-band";
import { PhonePinnedBar } from "@/shared/components/phone-pinned-bar";

type PlaysBrowserProps = {
  /* The page's head, which opens the band above the toolbar. */
  head: ReactNode;
  params?: PlayBrowseParams;
  /* A phone's Plays tab (below 768px): Continue, then short rows. */
  phone?: boolean;
  plays: PlayBrowseItem[];
  /* The Play `?play=` asks Continue to show (a phone's Plays tab). */
  requestedPlayId?: string | null;
};

const URL_UPDATE_DELAY_MS = 250;

/*
 * On a phone a screen holds about eight Plays, so the search and Filters
 * show once there are more than that to look through.
 */
export const PHONE_TOOLS_FROM_PLAYS = 9;

/*
 * The library: the band with the page's head and the toolbar, then the
 * results line and the Plays as one list. On a phone (`phone`) it is the
 * Plays tab: the search and one Filters button pinned under the title bar
 * (once the list is longer than a screen), the Play you're on as the
 * Continue card with its team, then every other Play as a short row. While
 * you search or filter, the list is the answer: Continue steps aside and its
 * Play shows among the rest.
 */
export const PlaysBrowser = ({
  head,
  params,
  phone = false,
  plays,
  requestedPlayId = null,
}: PlaysBrowserProps) => {
  const pathname = usePathname();
  const options = useMemo(() => getPlayBrowseOptions(plays), [plays]);
  const initialFilters = useMemo(
    () => getInitialPlayBrowseFilters(params, options),
    [options, params],
  );
  const [filters, setFilters] = useState(initialFilters);
  /* Filtering happens on the device, so the list follows every pick at once. */
  const shownPlays = useMemo(
    () => filterAndSortPlays(plays, filters),
    [filters, plays],
  );
  const hasActiveFilters = hasActivePlayBrowseFilters(filters);
  const fold = useFold({ defaultOpen: hasActiveFilters });

  /*
   * The address follows a moment later, without asking the server, and only
   * when a choice changed: what else it carries stays as it is.
   */
  useEffect(() => {
    const updateTimer = window.setTimeout(() => {
      const query = getPlayBrowseSearch(window.location.search, filters);

      if (query === null) return;

      window.history.replaceState(
        null,
        "",
        query ? `${pathname}?${query}` : pathname,
      );
    }, URL_UPDATE_DELAY_MS);

    return () => {
      window.clearTimeout(updateTimer);
    };
  }, [filters, pathname]);

  const updateFilter = <FilterKey extends keyof PlayBrowseFilters>(
    key: FilterKey,
    value: PlayBrowseFilters[FilterKey],
  ) => {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [key]: value,
    }));
  };

  const isReordered = filters.sort !== defaultPlayBrowseFilters.sort;

  /* The display is how you look at the list, not a filter: it stays. */
  const resetList = () => {
    setFilters((currentFilters) => ({
      ...defaultPlayBrowseFilters,
      display: currentFilters.display,
    }));
  };

  const toolbar = (
    <PlaysToolbar
      phone={phone}
      filters={filters}
      games={options.games}
      generations={options.generations}
      statuses={options.statuses}
      tags={options.tags}
      matchingCount={shownPlays.length}
      onDisplayChange={(display) => {
        updateFilter("display", display);
      }}
      onGameChange={(game) => {
        updateFilter("game", game);
      }}
      onGenerationChange={(generation) => {
        updateFilter("generation", generation);
      }}
      onQueryChange={(query) => {
        updateFilter("query", query);
      }}
      onStatusChange={(status) => {
        updateFilter("status", status);
      }}
      onTagChange={(tag) => {
        updateFilter("tag", tag);
      }}
      onSortChange={(sort) => {
        updateFilter("sort", sort);
      }}
    />
  );

  if (phone) {
    const continuePlay = hasActiveFilters
      ? null
      : getContinuePlay(plays, requestedPlayId);
    const listedPlays = continuePlay
      ? shownPlays.filter((play) => play.play_id !== continuePlay.play_id)
      : shownPlays;

    return (
      <>
        {head}
        {plays.length >= PHONE_TOOLS_FROM_PLAYS ||
        hasActiveFilters ||
        isReordered ? (
          <PhonePinnedBar pageTop search label="Search and filter Plays">
            {toolbar}
          </PhonePinnedBar>
        ) : null}
        {hasActiveFilters || isReordered ? (
          <FilterResultsLine
            hasActiveFilters={hasActiveFilters}
            isReordered={isReordered}
            noun="Plays"
            nounOne="Play"
            onReset={resetList}
            shownCount={shownPlays.length}
            totalCount={plays.length}
          />
        ) : null}

        {continuePlay ? (
          <section aria-label="Continue">
            <PlayCard phone eyebrow="Continue" play={continuePlay} size="sm" />
          </section>
        ) : null}

        {/* With one Play, Continue is the whole list. */}
        {listedPlays.length || !shownPlays.length ? (
          <section aria-label="Play library" className="flex flex-col">
            <h2 className="sr-only">Your Plays</h2>
            {listedPlays.length ? (
              <ul className="grid gap-2">
                {listedPlays.map((play) => (
                  <PlayCard
                    key={play.play_id ?? `${play.game_id}-${play.created_at}`}
                    phone
                    play={play}
                  />
                ))}
              </ul>
            ) : (
              <EmptyState
                headingLevel="h2"
                title="No Plays found"
                description="Try another search, game, generation, status or tag."
                action={<ResetListButton onClick={resetList} />}
              />
            )}
          </section>
        ) : null}
      </>
    );
  }

  return (
    <>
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
        <FoldPanel id={fold.panelId} open={fold.open}>
          {toolbar}
          <FilterResultsLine
            className="mt-3"
            hasActiveFilters={hasActiveFilters}
            isReordered={isReordered}
            noun="Plays"
            nounOne="Play"
            onReset={resetList}
            shownCount={shownPlays.length}
            totalCount={plays.length}
          />
        </FoldPanel>
      </PageBand>

      <section aria-label="Play library" className="flex flex-col">
        <h2 className="sr-only">Your Plays</h2>
        {shownPlays.length ? (
          <ul
            className={
              filters.display === "grid"
                ? "mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))]"
                : "mt-6 grid gap-3 sm:mt-8"
            }
          >
            {shownPlays.map((play) => {
              const Item = filters.display === "grid" ? PlayGridCard : PlayCard;

              return (
                <Item
                  key={play.play_id ?? `${play.game_id}-${play.created_at}`}
                  play={play}
                />
              );
            })}
          </ul>
        ) : (
          <EmptyState
            headingLevel="h2"
            className="mt-5"
            title="No Plays found"
            description="Try another search, game, generation, status or tag."
            action={<ResetListButton onClick={resetList} />}
          />
        )}
      </section>
    </>
  );
};
