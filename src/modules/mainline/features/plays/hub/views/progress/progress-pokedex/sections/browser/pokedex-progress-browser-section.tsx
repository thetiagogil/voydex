"use client";

import { useCallback, useMemo, useState } from "react";

import type { PokedexMode } from "@/config/play-tracking";
import { ResetListButton } from "@/shared/components/reset-list-button";
import { EmptyState } from "@/shared/components/empty-state";
import { FilterResultsLine } from "@/shared/components/filter-results-line";
import { LoadMoreTrigger } from "@/shared/components/load-more-trigger";
import { SearchControl } from "@/shared/components/search-control";
import {
  SegmentedControl,
  type SegmentedControlOption,
} from "@/shared/components/segmented-control";
import { FoldPanel } from "@/shared/components/fold";
import {
  FilterSheetRow,
  FilterToolbar,
} from "@/shared/components/filter-toolbar";
import { PhoneDock } from "@/shared/components/phone-dock";
import {
  PhoneChipRow,
  PhonePinnedBar,
} from "@/shared/components/phone-pinned-bar";
import { SelectControl } from "@/shared/components/select-control";
import { cn } from "@/shared/utils/cn";

import {
  filterPokedexEntries,
  getPokedexEntriesForBrowseScope,
  getPokedexEntryState,
  getPokedexScopeCounts,
  getPokedexScopeProgress,
  groupPokedexEntriesByNumberRange,
} from "../../data/pokedex-progress-model";
import type {
  MainlinePlayPokedexScope,
  PokedexProgressFilter,
  PokedexProgressState,
  PokedexUpdateMode,
} from "../../types";
import { PokedexMarkModeControl } from "../../components/pokedex-mark-mode";
import { PokedexEntryScopeFilter } from "./pokedex-entry-scope-filter";
import { PokedexProgressEntrySection } from "./pokedex-progress-entry-section";

const INITIAL_VISIBLE_SECTION_COUNT = 1;

/*
 * The Pokédex's entries in ranges of 60, behind its search and filters. From
 * 768px those fold under the page head. On a phone they are pinned on top
 * instead (`phone`): the search always there, then one row of chips (which
 * Pokédex, what to show, an area), and what a tap marks, Caught or Seen,
 * sits in the dock by the thumb.
 */
export const PokedexProgressBrowserSection = ({
  browseScopes,
  isSpeciesPending,
  onScopeChange,
  onSpeciesBulkStateChange,
  onSpeciesStateChange,
  phone = false,
  pokedexMode,
  scope,
  scopes,
  searchOpen,
  searchPanelId,
  stateBySpeciesId,
}: {
  browseScopes: MainlinePlayPokedexScope[];
  isSpeciesPending: (speciesId: number) => boolean;
  /* Picks another Pokédex: the phone's chip row holds the choice. */
  onScopeChange: (scopeId: number) => void;
  onSpeciesBulkStateChange: (
    speciesIds: number[],
    state: PokedexProgressState,
  ) => void;
  onSpeciesStateChange: (
    speciesId: number,
    state: PokedexProgressState,
  ) => void;
  /* The phone's layout: pinned search and chips, the dock. */
  phone?: boolean;
  /* Caught only has no Seen: no marking mode, no Seen filter. */
  pokedexMode: PokedexMode;
  scope: MainlinePlayPokedexScope;
  /* Every Pokédex that counts, for the phone's Pokédex chip. */
  scopes: MainlinePlayPokedexScope[];
  /* Whether the search and filter bar is open, from the head's button. */
  searchOpen: boolean;
  searchPanelId: string;
  stateBySpeciesId: ReadonlyMap<number, PokedexProgressState>;
}) => {
  const [query, setQuery] = useState("");
  const [progressFilter, setProgressFilter] =
    useState<PokedexProgressFilter>("all");
  const [browseScopeId, setBrowseScopeId] = useState("all");
  const [markedMode, setUpdateMode] = useState<PokedexUpdateMode>("caught");
  const tracksSeen = pokedexMode === "caught_and_seen";
  const updateMode: PokedexUpdateMode = tracksSeen ? markedMode : "caught";
  const [visibleSectionCount, setVisibleSectionCount] = useState(
    INITIAL_VISIBLE_SECTION_COUNT,
  );
  const browseScope =
    browseScopes.find((candidate) => String(candidate.id) === browseScopeId) ??
    null;
  const scopedEntries = useMemo(
    () =>
      getPokedexEntriesForBrowseScope({
        browseScope,
        entries: scope.entries,
      }),
    [browseScope, scope.entries],
  );
  /* Each progress pill counts what the other filters and the search leave. */
  const progressCounts = useMemo(() => {
    const entries = filterPokedexEntries({
      entries: scopedEntries,
      progressFilter: "all",
      query,
      stateBySpeciesId,
    });
    const counts = { all: entries.length, caught: 0, missing: 0, seen: 0 };

    for (const entry of entries) {
      counts[getPokedexEntryState(entry, stateBySpeciesId)] += 1;
    }

    return counts;
  }, [query, scopedEntries, stateBySpeciesId]);
  const filteredEntries = useMemo(
    () =>
      filterPokedexEntries({
        entries: scopedEntries,
        progressFilter,
        query,
        stateBySpeciesId,
      }),
    [progressFilter, query, scopedEntries, stateBySpeciesId],
  );
  const maxPokedexNumber = useMemo(
    () =>
      scope.entries.reduce(
        (currentMaximum, entry) =>
          Math.max(currentMaximum, entry.pokedexNumber),
        0,
      ),
    [scope.entries],
  );
  const filteredSections = useMemo(
    () =>
      groupPokedexEntriesByNumberRange({
        entries: filteredEntries,
        maxPokedexNumber,
      }),
    [filteredEntries, maxPokedexNumber],
  );
  const visibleSections = filteredSections.slice(0, visibleSectionCount);
  const hasMoreSections = visibleSections.length < filteredSections.length;
  const hasFilters =
    Boolean(query.trim()) ||
    browseScopeId !== "all" ||
    progressFilter !== "all";

  const resetVisibleSections = () => {
    setVisibleSectionCount(INITIAL_VISIBLE_SECTION_COUNT);
  };

  const loadNextSection = useCallback(() => {
    setVisibleSectionCount((currentCount) =>
      Math.min(currentCount + 1, filteredSections.length),
    );
  }, [filteredSections.length]);

  const resetList = () => {
    setQuery("");
    setBrowseScopeId("all");
    setProgressFilter("all");
    resetVisibleSections();
  };

  const missingOption = {
    count: progressCounts.missing,
    label: "Missing",
    value: "missing",
  } as const;
  /* Phones put Missing first: what's left to find. */
  const progressOptions: SegmentedControlOption<PokedexProgressFilter>[] = [
    { count: progressCounts.all, label: "All", value: "all" },
    ...(phone ? [missingOption] : []),
    { count: progressCounts.caught, label: "Caught", value: "caught" },
    ...(tracksSeen
      ? [{ count: progressCounts.seen, label: "Seen", value: "seen" } as const]
      : []),
    ...(phone ? [] : [missingOption]),
  ];
  const pickProgress = (value: PokedexProgressFilter) => {
    setProgressFilter(value);
    resetVisibleSections();
  };
  const pickBrowseScope = (value: string) => {
    setBrowseScopeId(value);
    resetVisibleSections();
  };

  /*
   * Phones: the search and the chips pinned on top, Missing first (what's
   * left to find), and the Pokédex itself as the row's first chip.
   */
  const phoneToolbar = (
    <PhonePinnedBar label={`Search and filter ${scope.name}`}>
      <SearchControl
        ariaLabel={`Search ${scope.name}`}
        value={query}
        onValueChange={(value) => {
          setQuery(value);
          resetVisibleSections();
        }}
        placeholder={`Search ${scope.name}`}
      />
      <PhoneChipRow label="Filters">
        {scopes.length > 1 ? (
          <SelectControl
            ariaLabel="Pokédex"
            className="w-auto shrink-0"
            onValueChange={(value) => onScopeChange(Number(value))}
            options={scopes.map((candidate) => {
              const progress = getPokedexScopeProgress({
                counts: getPokedexScopeCounts({
                  entries: candidate.entries,
                  stateBySpeciesId,
                }),
                isCompletionRelevant: candidate.isCompletionRelevant,
              });

              return {
                description: `${progress.caughtCount} of ${progress.totalCount} caught`,
                label: candidate.name,
                value: String(candidate.id),
              };
            })}
            placeholder={scope.name}
            value={String(scope.id)}
            variant="ghost"
          />
        ) : null}
        <SegmentedControl
          ariaLabel="Filter by progress"
          className="shrink-0 flex-nowrap"
          onValueChange={pickProgress}
          options={progressOptions}
          value={progressFilter}
        />
        {browseScopes.length > 0 ? (
          <div className="shrink-0">
            <PokedexEntryScopeFilter
              completionScopeName={scope.name}
              onValueChange={pickBrowseScope}
              scopes={browseScopes}
              value={browseScopeId}
            />
          </div>
        ) : null}
      </PhoneChipRow>
    </PhonePinnedBar>
  );

  return (
    <section
      aria-label="Pokédex entries"
      className={cn("grid min-w-0 grid-cols-1", phone ? "gap-3" : "gap-4")}
    >
      {phone ? (
        <>
          {phoneToolbar}
          {hasFilters ? (
            <FilterResultsLine
              hasActiveFilters={hasFilters}
              noun="Pokémon"
              onReset={resetList}
              shownCount={filteredEntries.length}
              totalCount={scope.entries.length}
            />
          ) : null}
          {tracksSeen ? (
            <PhoneDock label="What a tap marks">
              <span className="text-ink-2 copy-label whitespace-nowrap">
                A tap marks
              </span>
              <PokedexMarkModeControl
                className="min-w-0 flex-1"
                fullWidth
                onValueChange={setUpdateMode}
                value={updateMode}
              />
            </PhoneDock>
          ) : null}
        </>
      ) : null}
      {phone ? null : (
        <FoldPanel id={searchPanelId} open={searchOpen}>
          <FilterToolbar
            ariaLabel={`Filter ${scope.name}`}
            activeCount={
              (progressFilter === "all" ? 0 : 1) +
              (browseScopeId === "all" ? 0 : 1)
            }
            resultLabel={`Show ${filteredEntries.length} Pokémon`}
            render={
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                }}
              />
            }
            search={
              <SearchControl
                ariaLabel={`Search ${scope.name}`}
                value={query}
                onValueChange={(value) => {
                  setQuery(value);
                  resetVisibleSections();
                }}
                placeholder="Search name or number"
              />
            }
            controls={(placement) => {
              const mode = (
                <PokedexMarkModeControl
                  onValueChange={setUpdateMode}
                  value={updateMode}
                />
              );

              /* v3: the marking mode at the line's end, said as "Tap marks as". */
              if (!tracksSeen) return null;

              return placement === "line" ? (
                <div className="flex items-center gap-2">
                  <span className="text-ink-2 copy-label whitespace-nowrap">
                    Tap marks as
                  </span>
                  {mode}
                </div>
              ) : (
                <FilterSheetRow label="Tap marks as">{mode}</FilterSheetRow>
              );
            }}
            filters={(placement) => {
              const progress = (
                <SegmentedControl
                  variant="segment"
                  selectedTone="soft"
                  ariaLabel="Filter by progress"
                  onValueChange={pickProgress}
                  options={progressOptions}
                  value={progressFilter}
                />
              );
              const entryScope =
                browseScopes.length > 0 ? (
                  <PokedexEntryScopeFilter
                    completionScopeName={scope.name}
                    onValueChange={pickBrowseScope}
                    scopes={browseScopes}
                    value={browseScopeId}
                  />
                ) : null;

              return placement === "line" ? (
                <>
                  {progress}
                  {entryScope}
                </>
              ) : (
                <>
                  <FilterSheetRow label="Show">{progress}</FilterSheetRow>
                  {entryScope ? (
                    <FilterSheetRow label="Pokédex">
                      {entryScope}
                    </FilterSheetRow>
                  ) : null}
                </>
              );
            }}
          />
          <FilterResultsLine
            className="mt-3"
            hasActiveFilters={hasFilters}
            noun="Pokémon"
            onReset={resetList}
            shownCount={filteredEntries.length}
            totalCount={scope.entries.length}
          />
        </FoldPanel>
      )}

      {visibleSections.length ? (
        <>
          <div className={cn("grid min-w-0", phone ? "gap-6" : "gap-8")}>
            {visibleSections.map((section) => (
              <PokedexProgressEntrySection
                key={section.id}
                bulkInMenu={phone}
                isSpeciesPending={isSpeciesPending}
                onBulkStateChange={onSpeciesBulkStateChange}
                onSpeciesStateChange={onSpeciesStateChange}
                section={section}
                stateBySpeciesId={stateBySpeciesId}
                tracksSeen={tracksSeen}
                updateMode={updateMode}
              />
            ))}
          </div>

          {hasMoreSections ? (
            <LoadMoreTrigger
              label="Show next 60 Pokémon"
              onLoadMore={loadNextSection}
            />
          ) : null}
        </>
      ) : (
        <EmptyState
          title="No matching Pokémon"
          description={`No entries in ${scope.name} match the current filters.`}
          action={
            hasFilters ? <ResetListButton onClick={resetList} /> : undefined
          }
        />
      )}
    </section>
  );
};
