"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { PlayCard } from "@/modules/mainline/features/plays/shared/components/play-card";
import { getContinuePlay } from "@/modules/mainline/features/plays/shared/utils/continue-play";
import { PlayRowActions } from "@/modules/mainline/features/plays/browse/components/play-actions-menu";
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
import { ResetListButton } from "@/shared/components/actions/reset-list-button";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import {
  FoldHead,
  FoldToggle,
  useFold,
} from "@/shared/components/surfaces/fold";
import { ListFilters } from "@/shared/components/rows/list-filters";
import { PageBand } from "@/shared/components/page/page-band";

type PlaysBrowserProps = {
  /* The page's head, which opens the band above the toolbar. */
  head: ReactNode;
  params?: PlayBrowseParams;
  /* A phone's Plays tab (below 768px): Continue, then the rest. */
  phone?: boolean;
  plays: PlayBrowseItem[];
  /* The Play `?play=` asks Continue to show (a phone's Plays tab). */
  requestedPlayId?: string | null;
};

const URL_UPDATE_DELAY_MS = 250;

/*
 * On a phone a screen holds about three Plays, so the search and Filters
 * show once there is more than a screen or so to look through.
 */
export const PHONE_TOOLS_FROM_PLAYS = 5;

/* The Plays as cards to pick from: one across on a phone, up to three. */
const playGridClassName = "grid gap-3 sm:grid-cols-2 xl:grid-cols-3";

/*
 * The library: the band with the page's head and the toolbar, then the
 * results line and the Plays as cards. On a phone (`phone`) it is the
 * Plays tab: the search and one Filters button pinned under the title bar
 * (once the list is longer than a screen), the Play you're on first, as
 * "Continue", then every other Play. While you search or filter, the list
 * is the answer: Continue steps aside and its Play shows among the rest.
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

  const resetList = () => {
    setFilters(defaultPlayBrowseFilters);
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

  const listFilters = (
    <ListFilters
      fold={fold}
      label="Search and filter Plays"
      phone={phone}
      place="page-top"
      results={{
        hasActiveFilters,
        isReordered,
        noun: "Plays",
        nounOne: "Play",
        onReset: resetList,
        shownCount: shownPlays.length,
        totalCount: plays.length,
      }}
      toolbar={toolbar}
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
        isReordered
          ? listFilters
          : null}

        {continuePlay ? (
          <section aria-label="Continue">
            <PlayCard
              actions={<PlayRowActions play={continuePlay} />}
              eyebrow="Continue"
              play={continuePlay}
            />
          </section>
        ) : null}

        {/* With one Play, Continue is the whole list. */}
        {listedPlays.length || !shownPlays.length ? (
          <section aria-label="Play library" className="flex flex-col">
            <h2 className="sr-only">Your Plays</h2>
            {listedPlays.length ? (
              <ul className={playGridClassName}>
                {listedPlays.map((play) => (
                  <li
                    key={play.play_id ?? `${play.game_id}-${play.created_at}`}
                  >
                    <PlayCard
                      actions={<PlayRowActions play={play} />}
                      play={play}
                    />
                  </li>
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
        {listFilters}
      </PageBand>

      <section aria-label="Play library" className="flex flex-col">
        <h2 className="sr-only">Your Plays</h2>
        {shownPlays.length ? (
          <ul className={playGridClassName}>
            {shownPlays.map((play) => (
              <li key={play.play_id ?? `${play.game_id}-${play.created_at}`}>
                <PlayCard
                  actions={<PlayRowActions play={play} />}
                  play={play}
                />
              </li>
            ))}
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
