"use client";

import { useMemo, useRef, useState } from "react";

import { ResetListButton } from "@/shared/components/actions/reset-list-button";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { ListFilters } from "@/shared/components/rows/list-filters";
import { SearchControl } from "@/shared/components/fields/search-control";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SelectControl } from "@/shared/components/fields/select-control";
import {
  FilterSheetRow,
  FilterToolbar,
} from "@/shared/components/rows/filter-toolbar";

import type {
  CollectibleProgressFilter,
  CollectibleSort,
  MainlinePlayCollectibleEntry,
  MainlinePlayCollectibleGroup,
} from "../../types";
import {
  filterCollectibleEntries,
  getCollectibleEntryState,
  groupCollectibleEntriesByArea,
  type CollectibleArea,
  type CollectibleAreaLevel,
  type CollectibleAreaSummary,
} from "../../utils/collectibles-progress-model";
import { CollectibleAreaList } from "./collectible-area-list";
import {
  CollectibleAreaSection,
  getCollectibleAreaHeadingId,
} from "./collectible-area-section";
import { CollectiblesPhoneBar } from "./collectibles-phone-bar";

/* A set this small shows a phone every area on one page: none to open first. */
const SMALL_SET_SIZE = 20;

const sortOptions = [
  { label: "Game order", value: "canonical" },
  { label: "Area A to Z", value: "location" },
] as const;

const focusAreaHeading = (areaId: string) => {
  document
    .getElementById(getCollectibleAreaHeadingId(areaId))
    ?.focus({ preventScroll: true });
};

/*
 * The checklist, as Pokédex's: a quiet toolbar (search, an area to show,
 * found or missing, the order), then the areas at full width, each with its
 * count. The area summaries and the sort come from the view, which shares
 * them with the page head.
 *
 * A phone has no search: one row on the band stands in for the toolbar
 * (`CollectiblesPhoneBar`), and a big set shows one area at a time, first
 * the areas as rows, then the one you open. A set of twenty or fewer shows
 * every area on one page, and one kept in a single area opens straight on
 * it. The area you open and Hide collected are the toolbar's own area and
 * Missing filters.
 */
export const CollectibleEntriesSection = ({
  areaLevel,
  areaSummaries,
  group,
  groups,
  isEntryPending,
  onAreaStateChange,
  onEntryToggle,
  onGroupChange,
  onSortChange,
  phone,
  searchOpen,
  searchPanelId,
  sort,
  stateByEntryId,
}: {
  areaLevel: CollectibleAreaLevel;
  /* Every area of the group, in the chosen order. */
  areaSummaries: CollectibleAreaSummary[];
  group: MainlinePlayCollectibleGroup;
  /* Every collectible the game tracks, which a phone's bar picks from. */
  groups: MainlinePlayCollectibleGroup[];
  isEntryPending: (entryId: number) => boolean;
  onAreaStateChange: (
    label: string,
    entries: MainlinePlayCollectibleEntry[],
    isCollected: boolean,
  ) => void;
  onEntryToggle: (entry: MainlinePlayCollectibleEntry) => void;
  onGroupChange: (groupId: number) => void;
  onSortChange: (sort: CollectibleSort) => void;
  phone: boolean;
  /* Whether the search and filter bar is open, from the head's button. */
  searchOpen: boolean;
  searchPanelId: string;
  sort: CollectibleSort;
  stateByEntryId: ReadonlyMap<number, boolean>;
}) => {
  const [query, setQuery] = useState("");
  const [progressFilter, setProgressFilter] =
    useState<CollectibleProgressFilter>("all");
  /* The area to show, by id, or every area. */
  const [areaId, setAreaId] = useState("all");
  const checklistRef = useRef<HTMLElement>(null);

  const areaEntries = useMemo(
    () =>
      areaSummaries.find((summary) => summary.id === areaId)?.entries ??
      group.entries,
    [areaId, areaSummaries, group.entries],
  );
  const areaOptions = [
    { label: "All areas", value: "all" },
    ...areaSummaries.map((summary) => ({
      description: `${summary.foundCount} of ${summary.entries.length} found`,
      label: summary.label,
      value: summary.id,
    })),
  ];
  /* Each progress pill counts what the area and the search leave. */
  const progressCounts = useMemo(() => {
    const entries = filterCollectibleEntries({
      entries: areaEntries,
      progressFilter: "all",
      query,
      stateByEntryId,
    });
    const foundCount = entries.filter((entry) =>
      getCollectibleEntryState(entry, stateByEntryId),
    ).length;

    return {
      all: entries.length,
      collected: foundCount,
      missing: entries.length - foundCount,
    };
  }, [areaEntries, query, stateByEntryId]);
  const filteredEntries = useMemo(
    () =>
      filterCollectibleEntries({
        entries: areaEntries,
        progressFilter,
        query,
        stateByEntryId,
      }),
    [areaEntries, progressFilter, query, stateByEntryId],
  );
  const areas = useMemo(
    () =>
      groupCollectibleEntriesByArea({
        areaLevel,
        entries: filteredEntries,
        sort,
      }),
    [areaLevel, filteredEntries, sort],
  );
  const summaryByAreaId = new Map(
    areaSummaries.map((summary) => [summary.id, summary]),
  );
  const hasAreas = areaSummaries.length > 1;
  const hasFilters =
    Boolean(query.trim()) || progressFilter !== "all" || areaId !== "all";
  /* The sort only orders; it filters nothing, but Reset puts it back too. */
  const isReordered = sort !== "canonical";

  const resetList = () => {
    setQuery("");
    setProgressFilter("all");
    setAreaId("all");
    onSortChange("canonical");
  };

  /*
   * A bulk change can remove its own button, or, under Found or Missing,
   * the whole area. Focus moves first: to the area's heading, to the next
   * area still shown, or to the checklist.
   */
  const changeAreaState = (
    shownArea: CollectibleArea,
    isCollected: boolean,
  ) => {
    const leavesFilter =
      progressFilter === (isCollected ? "missing" : "collected");
    const areaIndex = areas.indexOf(shownArea);
    const focusArea = leavesFilter
      ? (areas[areaIndex + 1] ?? areas[areaIndex - 1])
      : shownArea;

    if (focusArea) {
      focusAreaHeading(focusArea.id);
    } else {
      checklistRef.current?.focus({ preventScroll: true });
    }

    onAreaStateChange(shownArea.label, shownArea.entries, isCollected);
  };

  const isSmallSet = hasAreas && group.entries.length <= SMALL_SET_SIZE;
  /* The one area a phone shows. */
  const openArea =
    phone && !isSmallSet
      ? hasAreas
        ? (summaryByAreaId.get(areaId) ?? null)
        : (areaSummaries[0] ?? null)
      : null;
  const hidesCollected = openArea !== null && progressFilter === "missing";
  const listsAreas = phone && !isSmallSet && !openArea;
  const phoneAreas = openArea
    ? [
        {
          ...openArea,
          entries: filterCollectibleEntries({
            entries: openArea.entries,
            progressFilter: hidesCollected ? "missing" : "all",
            query: "",
            stateByEntryId,
          }),
        },
      ]
    : areaSummaries;
  const shownAreas = phone ? phoneAreas : areas;

  /* Opening an area, or leaving it, starts at the top of the page. */
  const showArea = (nextAreaId: string) => {
    setAreaId(nextAreaId);
    window.scrollTo({ top: 0 });
  };

  return (
    <section
      ref={checklistRef}
      aria-label={`${group.name} checklist`}
      tabIndex={-1}
      className="grid min-w-0 grid-cols-1 gap-3 rounded-xs md:gap-4"
    >
      {phone ? (
        <>
          <h2 className="sr-only">{group.name}</h2>
          <CollectiblesPhoneBar
            areaSummaries={areaSummaries}
            group={group}
            groups={groups}
            hidesCollected={hidesCollected}
            onAreaStateChange={(area, isCollected) =>
              onAreaStateChange(area.label, area.entries, isCollected)
            }
            onBack={() => showArea("all")}
            onGroupChange={onGroupChange}
            onHidesCollectedChange={(hides) =>
              setProgressFilter(hides ? "missing" : "all")
            }
            openArea={openArea}
            stateByEntryId={stateByEntryId}
          />
        </>
      ) : (
        <ListFilters
          fold={{ open: searchOpen, panelId: searchPanelId }}
          label={`Search and filter ${group.name}`}
          /* A phone has its own row instead (`CollectiblesPhoneBar`). */
          phone={false}
          place="joined"
          results={{
            hasActiveFilters: hasFilters,
            isReordered,
            noun: group.name,
            onReset: resetList,
            shownCount: filteredEntries.length,
            totalCount: group.entries.length,
          }}
          toolbar={
            <FilterToolbar
              ariaLabel={`Filter ${group.name}`}
              activeCount={
                (progressFilter === "all" ? 0 : 1) + (areaId === "all" ? 0 : 1)
              }
              resultLabel={`Show ${group.name}`}
              render={
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                  }}
                />
              }
              search={
                <SearchControl
                  ariaLabel={`Search ${group.name}`}
                  onValueChange={setQuery}
                  placeholder="Search number or place"
                  value={query}
                />
              }
              controls={(placement) => {
                const sortControl = (
                  <SelectControl
                    id={
                      placement === "line"
                        ? "collectibles-sort"
                        : "collectibles-sheet-sort"
                    }
                    ariaLabel="Sort collectibles"
                    resetValue={"canonical"}
                    onValueChange={(value) =>
                      onSortChange(value as CollectibleSort)
                    }
                    options={sortOptions}
                    placeholder="Game order"
                    prefix={placement === "line" ? "Sort" : undefined}
                    value={sort}
                    variant="ghost"
                  />
                );

                return placement === "line" ? (
                  sortControl
                ) : (
                  <FilterSheetRow
                    htmlFor="collectibles-sheet-sort"
                    label="Sort"
                  >
                    {sortControl}
                  </FilterSheetRow>
                );
              }}
              filters={(placement) => {
                const area = hasAreas ? (
                  <SelectControl
                    id={
                      placement === "line"
                        ? "collectibles-area"
                        : "collectibles-sheet-area"
                    }
                    ariaLabel="Show one area"
                    resetValue={"all"}
                    className="w-48 min-w-0"
                    onValueChange={setAreaId}
                    options={areaOptions}
                    placeholder="All areas"
                    value={areaId}
                    variant="ghost"
                  />
                ) : null;
                const show = (
                  <SegmentedControl
                    variant="segment"
                    selectedTone="soft"
                    ariaLabel="Show"
                    onValueChange={setProgressFilter}
                    options={[
                      { count: progressCounts.all, label: "All", value: "all" },
                      {
                        count: progressCounts.collected,
                        label: "Found",
                        value: "collected",
                      },
                      {
                        count: progressCounts.missing,
                        label: "Missing",
                        value: "missing",
                      },
                    ]}
                    value={progressFilter}
                  />
                );

                return placement === "line" ? (
                  <>
                    {show}
                    {area}
                  </>
                ) : (
                  <>
                    <FilterSheetRow label="Show">{show}</FilterSheetRow>
                    {area ? (
                      <FilterSheetRow
                        htmlFor="collectibles-sheet-area"
                        label="Area"
                      >
                        {area}
                      </FilterSheetRow>
                    ) : null}
                  </>
                );
              }}
            />
          }
        />
      )}

      <div className="min-w-0 md:mt-2">
        {listsAreas ? (
          <CollectibleAreaList areas={areaSummaries} onOpen={showArea} />
        ) : shownAreas.length ? (
          <div className="grid min-w-0 gap-6 md:gap-8">
            {shownAreas.map((shownArea) => {
              const summary = summaryByAreaId.get(shownArea.id);

              return summary ? (
                <CollectibleAreaSection
                  key={shownArea.id}
                  area={shownArea}
                  areaLevel={areaLevel}
                  emptyState={
                    <EmptyState
                      title={`Every ${group.name} here is found`}
                      description={`${summary.label} is complete.`}
                      action={
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => setProgressFilter("all")}
                        >
                          Show collected
                        </Button>
                      }
                    />
                  }
                  fillsPage={openArea !== null}
                  groupEntries={group.entries}
                  hidesCollected={hidesCollected}
                  isEntryPending={isEntryPending}
                  onEntryToggle={onEntryToggle}
                  onStateChange={(isCollected) =>
                    phone
                      ? onAreaStateChange(
                          summary.label,
                          summary.entries,
                          isCollected,
                        )
                      : changeAreaState(shownArea, isCollected)
                  }
                  phone={phone}
                  stateByEntryId={stateByEntryId}
                  summary={summary}
                />
              ) : null;
            })}
          </div>
        ) : (
          <EmptyState
            title="Nothing to show"
            description={`No ${group.name} match these filters.`}
            action={
              hasFilters ? <ResetListButton onClick={resetList} /> : undefined
            }
          />
        )}
      </div>
    </section>
  );
};
